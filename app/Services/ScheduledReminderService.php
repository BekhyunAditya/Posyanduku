<?php

namespace App\Services;

use App\Enums\ImmunizationStatus;
use App\Models\Child;
use App\Models\ImmunizationSchedule;
use App\Models\PosyanduSchedule;
use App\Models\SystemSetting;
use App\Models\User;
use App\Notifications\ReminderNotification;
use Carbon\Carbon;

class ScheduledReminderService
{
    private const TIMEZONE = 'Asia/Jakarta';

    /**
     * @return array{posyandu: int, immunization: int, measurement: int}|null Null means notifications are disabled.
     */
    public function sendDueReminders(): ?array
    {
        if (! SystemSetting::getValue('notifications_in_app_enabled', true)) {
            return null;
        }

        return [
            'posyandu' => $this->sendPosyanduReminders(),
            'immunization' => $this->sendImmunizationReminders(),
            'measurement' => $this->sendMeasurementReminders(),
        ];
    }

    private function sendPosyanduReminders(): int
    {
        $tomorrow = Carbon::today(self::TIMEZONE)->addDay()->toDateString();
        $sent = 0;

        $schedules = PosyanduSchedule::query()
            ->published()
            ->whereDate('scheduled_date', $tomorrow)
            ->get();

        foreach ($schedules as $schedule) {
            $children = Child::query()
                ->active()
                ->where('posyandu_id', $schedule->posyandu_id)
                ->with('parent')
                ->get();

            foreach ($children as $child) {
                $parent = $this->activeParentFor($child);

                if ($parent === null) {
                    continue;
                }

                $date = $schedule->scheduled_date->format('d-m-Y');
                $time = substr((string) $schedule->start_time, 0, 5);
                $key = "posyandu-schedule:{$schedule->id}:{$parent->id}:{$schedule->scheduled_date->toDateString()}";

                if ($this->notifyOnce(
                    $parent,
                    'Pengingat kegiatan posyandu',
                    "Kegiatan {$schedule->title} dijadwalkan besok, {$date} pukul {$time} di {$schedule->location}.",
                    '/ortu/jadwal-posyandu',
                    'posyandu',
                    $key,
                )) {
                    $sent++;
                }
            }
        }

        return $sent;
    }

    private function sendImmunizationReminders(): int
    {
        $today = Carbon::today(self::TIMEZONE);
        $schedules = ImmunizationSchedule::query()->ordered()->get();

        if ($schedules->isEmpty()) {
            return 0;
        }

        $maxTargetAgeMonths = (int) $schedules->max('target_age_months');
        $children = Child::query()
            ->active()
            ->whereDate('birth_date', '>=', $today->copy()->subMonths($maxTargetAgeMonths)->subDays(3)->toDateString())
            ->whereDate('birth_date', '<=', $today->toDateString())
            ->with(['parent', 'immunizations'])
            ->get();

        $sent = 0;

        foreach ($children as $child) {
            $parent = $this->activeParentFor($child);

            if ($parent === null) {
                continue;
            }

            $recordsBySchedule = $child->immunizations->keyBy('immunization_schedule_id');
            $birthDate = Carbon::parse($child->birth_date->toDateString(), self::TIMEZONE);

            foreach ($schedules as $schedule) {
                $record = $recordsBySchedule->get($schedule->id);

                if ($record?->status === ImmunizationStatus::Recorded) {
                    continue;
                }

                $dueDate = $birthDate->copy()->addMonthsNoOverflow($schedule->target_age_months);
                $daysUntilDue = (int) $today->diffInDays($dueDate, false);

                if (! in_array($daysUntilDue, [3, 1, 0], true)) {
                    continue;
                }

                $dueDateLabel = $dueDate->format('d-m-Y');
                $when = match ($daysUntilDue) {
                    3 => '3 hari lagi',
                    1 => 'besok',
                    default => 'hari ini',
                };
                $key = "immunization:{$child->id}:{$schedule->id}:{$dueDate->toDateString()}:{$daysUntilDue}";

                if ($this->notifyOnce(
                    $parent,
                    'Pengingat jadwal imunisasi',
                    "Jadwal {$schedule->name} untuk {$child->name} diperkirakan {$when} ({$dueDateLabel}). Silakan periksa catatan dan konfirmasi jadwal dengan kader atau tenaga kesehatan.",
                    '/ortu/imunisasi',
                    'imunisasi',
                    $key,
                )) {
                    $sent++;
                }
            }
        }

        return $sent;
    }

    private function sendMeasurementReminders(): int
    {
        $today = Carbon::today(self::TIMEZONE);
        $children = Child::query()
            ->active()
            ->whereHas('growthMeasurements')
            ->with(['parent', 'latestMeasurement'])
            ->get();

        $sent = 0;

        foreach ($children as $child) {
            $parent = $this->activeParentFor($child);
            $latestMeasurement = $child->latestMeasurement;

            if ($parent === null || $latestMeasurement === null) {
                continue;
            }

            $lastMeasuredAt = Carbon::parse($latestMeasurement->measured_at->toDateString(), self::TIMEZONE);
            $monthsDue = 0;

            while ($lastMeasuredAt->copy()->addMonthsNoOverflow($monthsDue + 1)->lessThanOrEqualTo($today)) {
                $monthsDue++;
            }

            if ($monthsDue === 0) {
                continue;
            }

            $reminderDate = $lastMeasuredAt->copy()->addMonthsNoOverflow($monthsDue);
            $lastMeasuredLabel = $lastMeasuredAt->format('d-m-Y');
            $key = "measurement:{$child->id}:{$latestMeasurement->id}:month-{$monthsDue}";

            if ($this->notifyOnce(
                $parent,
                'Pengingat pengukuran bulanan',
                "Sudah waktunya menjadwalkan pengukuran bulanan {$child->name}. Pengukuran terakhir tercatat pada {$lastMeasuredLabel}.",
                '/ortu/pertumbuhan',
                'pengukuran',
                $key,
            )) {
                $sent++;
            }
        }

        return $sent;
    }

    private function activeParentFor(Child $child): ?User
    {
        $parent = $child->parent;

        if ($parent === null || ! $parent->is_active || ! $parent->isOrangTua()) {
            return null;
        }

        return $parent;
    }

    private function notifyOnce(
        User $parent,
        string $title,
        string $message,
        ?string $url,
        string $category,
        string $reminderKey,
    ): bool {
        $alreadySent = $parent->notifications()
            ->where('type', ReminderNotification::class)
            ->where('data->reminder_key', $reminderKey)
            ->exists();

        if ($alreadySent) {
            return false;
        }

        $parent->notify(new ReminderNotification(
            title: $title,
            message: $message,
            url: $url,
            category: $category,
            reminderKey: $reminderKey,
        ));

        return true;
    }
}
