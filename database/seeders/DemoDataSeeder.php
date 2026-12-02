<?php

namespace Database\Seeders;

use App\Enums\Gender;
use App\Enums\ImmunizationStatus;
use App\Enums\UserRole;
use App\Enums\VerificationStatus;
use App\Models\ChecklistTemplate;
use App\Models\Child;
use App\Models\ChildChecklistProgress;
use App\Models\ChildImmunization;
use App\Models\GrowthMeasurement;
use App\Models\ImmunizationSchedule;
use App\Models\Posyandu;
use App\Models\PosyanduSchedule;
use App\Models\PosyanduVisit;
use App\Models\User;
use App\Notifications\ReminderNotification;
use App\Services\GrowthChartService;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use RuntimeException;

class DemoDataSeeder extends Seeder
{
    private const DEMO_PASSWORD = 'PosyanduKuDemo!2026';

    /**
     * Seed repeatable demo data for local walkthroughs.
     */
    public function run(): void
    {
        if (! app()->environment(['local', 'testing'])) {
            throw new RuntimeException('DemoDataSeeder hanya dapat dijalankan pada environment local atau testing.');
        }

        // Load master records without registering demo data in DatabaseSeeder.
        $this->call(DatabaseSeeder::class);

        $posyanduMelati = $this->firstOrCreatePosyandu('DEMO-POS-MLT-01', 'Posyandu Demo Melati');
        $posyanduMawar = $this->firstOrCreatePosyandu('DEMO-POS-MWR-02', 'Posyandu Demo Mawar');

        $admin = $this->upsertDemoUser(
            'demo.admin@posyanduku.test',
            'Admin Demo PosyanduKu',
            UserRole::Admin,
        );
        $kaderMelati = $this->upsertDemoUser(
            'demo.kader.melati@posyanduku.test',
            'Kader Demo Melati',
            UserRole::Kader,
            $posyanduMelati,
        );
        $kaderMawar = $this->upsertDemoUser(
            'demo.kader.mawar@posyanduku.test',
            'Kader Demo Mawar',
            UserRole::Kader,
            $posyanduMawar,
        );
        $parentMelati = $this->upsertDemoUser(
            'demo.ortu.melati@posyanduku.test',
            'Orang Tua Demo Melati',
            UserRole::OrangTua,
            $posyanduMelati,
        );
        $parentMawar = $this->upsertDemoUser(
            'demo.ortu.mawar@posyanduku.test',
            'Orang Tua Demo Mawar',
            UserRole::OrangTua,
            $posyanduMawar,
        );

        $childDefinitions = [
            ['name' => 'Demo Balita Aisyah', 'age_months' => 6, 'parent' => $parentMelati, 'posyandu' => $posyanduMelati, 'kader' => $kaderMelati, 'gender' => Gender::Female],
            ['name' => 'Demo Balita Bima', 'age_months' => 14, 'parent' => $parentMelati, 'posyandu' => $posyanduMelati, 'kader' => $kaderMelati, 'gender' => Gender::Male],
            ['name' => 'Demo Balita Citra', 'age_months' => 30, 'parent' => $parentMawar, 'posyandu' => $posyanduMawar, 'kader' => $kaderMawar, 'gender' => Gender::Female],
            ['name' => 'Demo Balita Damar', 'age_months' => 48, 'parent' => $parentMawar, 'posyandu' => $posyanduMawar, 'kader' => $kaderMawar, 'gender' => Gender::Male],
        ];

        $children = collect($childDefinitions)->map(function (array $definition): Child {
            $birthDate = Carbon::today()->subMonths($definition['age_months'])->toDateString();
            $attributes = Child::factory()->raw([
                'parent_id' => $definition['parent']->id,
                'posyandu_id' => $definition['posyandu']->id,
                'name' => $definition['name'],
                'nickname' => str_replace('Demo Balita ', '', $definition['name']),
                'nik' => null,
                'birth_date' => $birthDate,
                'gender' => $definition['gender'],
                'notes' => null,
                'is_active' => true,
            ]);

            return Child::query()->updateOrCreate([
                'parent_id' => $definition['parent']->id,
                'name' => $definition['name'],
            ], $attributes);
        });

        $growthChartService = app(GrowthChartService::class);

        foreach ($children as $index => $child) {
            $definition = $childDefinitions[$index];
            $this->seedGrowthMeasurements($child, $definition['kader']);
            $this->seedImmunizations($child, $definition['kader']);
            $growthChartService->recalculateSeries($child);
        }

        $checklistTemplate = ChecklistTemplate::query()->activeOrdered()->first();

        foreach ([[$posyanduMelati, $kaderMelati], [$posyanduMawar, $kaderMawar]] as [$posyandu, $kader]) {
            $pastSchedule = $this->upsertSchedule(
                $posyandu,
                $kader,
                "Demo Kegiatan Selesai - {$posyandu->code}",
                Carbon::today()->subMonthNoOverflow()->toDateString(),
            );
            $upcomingSchedule = $this->upsertSchedule(
                $posyandu,
                $kader,
                "Demo Kegiatan Mendatang - {$posyandu->code}",
                Carbon::today()->addDays(7)->toDateString(),
            );

            $posyanduChildren = $children->where('posyandu_id', $posyandu->id)->values();

            foreach ($posyanduChildren as $index => $child) {
                $needsFollowUp = $index === 0;
                $visitAttributes = PosyanduVisit::factory()->raw([
                    'child_id' => $child->id,
                    'posyandu_schedule_id' => $pastSchedule->id,
                    'kader_id' => $kader->id,
                    'visited_at' => $pastSchedule->scheduled_date->toDateString(),
                    'attendance_status' => 'hadir',
                    'services_provided' => ['penimbangan', 'pengukuran_tinggi', 'penyuluhan'],
                    'service_notes' => 'Layanan rutin pada data demo.',
                    'needs_follow_up' => $needsFollowUp,
                    'follow_up_notes' => $needsFollowUp ? 'Catat hasil pengukuran pada kunjungan berikutnya.' : null,
                    'follow_up_resolved_at' => $needsFollowUp ? null : now()->subDays(2),
                ]);

                PosyanduVisit::query()->updateOrCreate([
                    'child_id' => $child->id,
                    'posyandu_schedule_id' => $pastSchedule->id,
                ], $visitAttributes);

                if ($checklistTemplate !== null) {
                    $checklistAttributes = ChildChecklistProgress::factory()->raw([
                        'child_id' => $child->id,
                        'posyandu_schedule_id' => $upcomingSchedule->id,
                        'checklist_template_id' => $checklistTemplate->id,
                        'user_id' => $child->parent_id,
                        'is_completed' => true,
                        'completed_at' => now(),
                    ]);

                    ChildChecklistProgress::query()->updateOrCreate([
                        'child_id' => $child->id,
                        'posyandu_schedule_id' => $upcomingSchedule->id,
                        'checklist_template_id' => $checklistTemplate->id,
                        'user_id' => $child->parent_id,
                    ], $checklistAttributes);
                }
            }
        }

        $this->seedDemoNotifications($parentMelati, $children->where('parent_id', $parentMelati->id)->first());
        $this->seedDemoNotifications($parentMawar, $children->where('parent_id', $parentMawar->id)->first());

        $this->command?->info('Data demo PosyanduKu berhasil disiapkan untuk dua posyandu.');
        $this->command?->line('Akun demo: demo.admin, demo.kader.melati, demo.kader.mawar, demo.ortu.melati, demo.ortu.mawar.');
    }

    private function firstOrCreatePosyandu(string $code, string $name): Posyandu
    {
        return Posyandu::query()->firstOrCreate(
            ['code' => $code],
            Posyandu::factory()->raw([
                'code' => $code,
                'name' => $name,
                'description' => 'Posyandu contoh untuk demonstrasi fitur PosyanduKu.',
                'is_active' => true,
            ])
        );
    }

    private function upsertDemoUser(
        string $email,
        string $name,
        UserRole $role,
        ?Posyandu $posyandu = null,
    ): User {
        $factory = match ($role) {
            UserRole::Admin => User::factory()->admin(),
            UserRole::Kader => User::factory()->kader($posyandu),
            UserRole::OrangTua => User::factory()->orangTua(),
        };

        $attributes = $factory->raw([
            'name' => $name,
            'email' => $email,
            'password' => self::DEMO_PASSWORD,
            'email_verified_at' => now(),
            'posyandu_id' => $posyandu?->id,
            'kader_verified_at' => $role === UserRole::Kader ? now() : null,
            'is_active' => true,
        ]);

        return User::query()->updateOrCreate(['email' => $email], $attributes);
    }

    private function seedGrowthMeasurements(Child $child, User $kader): void
    {
        foreach ([4, 3, 2, 1, 0] as $monthsAgo) {
            $measuredAt = Carbon::today()->subMonths($monthsAgo);
            $ageMonths = $child->ageInMonths($measuredAt);
            $attributes = GrowthMeasurement::factory()->raw([
                'child_id' => $child->id,
                'kader_id' => $kader->id,
                'measured_at' => $measuredAt->toDateString(),
                'age_months' => $ageMonths,
                'weight_kg' => round(4 + ($ageMonths * 0.24), 2),
                'height_cm' => round(52 + ($ageMonths * 1.08), 1),
                'measurement_position' => $ageMonths < 24 ? 'berbaring' : 'berdiri',
                'head_circumference_cm' => null,
                'notes' => null,
            ]);

            $measurement = GrowthMeasurement::query()
                ->where('child_id', $child->id)
                ->whereDate('measured_at', $measuredAt->toDateString())
                ->first();

            if ($measurement === null) {
                GrowthMeasurement::query()->create($attributes);
            } else {
                $measurement->fill($attributes)->save();
            }
        }
    }

    private function seedImmunizations(Child $child, User $kader): void
    {
        $schedules = ImmunizationSchedule::query()->ordered()->limit(5)->get();

        foreach ($schedules as $index => $schedule) {
            $isRecorded = $index < 3;
            $administeredAt = $isRecorded
                ? $child->birth_date->copy()->addMonthsNoOverflow($schedule->target_age_months)->toDateString()
                : null;
            $attributes = ChildImmunization::factory()->raw([
                'child_id' => $child->id,
                'immunization_schedule_id' => $schedule->id,
                'administered_at' => $administeredAt,
                'status' => $isRecorded ? ImmunizationStatus::Recorded : ImmunizationStatus::Scheduled,
                'verification_status' => $isRecorded ? VerificationStatus::PendingNakes : VerificationStatus::Unverified,
                'recorded_by' => $isRecorded ? $kader->id : null,
                'verified_by_name' => null,
                'verified_at' => null,
                'location' => $isRecorded ? 'Posyandu Demo' : null,
                'notes' => null,
            ]);

            ChildImmunization::query()->updateOrCreate([
                'child_id' => $child->id,
                'immunization_schedule_id' => $schedule->id,
            ], $attributes);
        }
    }

    private function upsertSchedule(Posyandu $posyandu, User $kader, string $title, string $date): PosyanduSchedule
    {
        $attributes = PosyanduSchedule::factory()->raw([
            'posyandu_id' => $posyandu->id,
            'created_by' => $kader->id,
            'title' => $title,
            'scheduled_date' => $date,
            'start_time' => '08:00:00',
            'end_time' => '11:00:00',
            'location' => $posyandu->address,
            'description' => 'Kegiatan contoh untuk demonstrasi; bukan jadwal layanan nyata.',
            'is_published' => true,
        ]);

        return PosyanduSchedule::query()->updateOrCreate([
            'posyandu_id' => $posyandu->id,
            'title' => $title,
        ], $attributes);
    }

    private function seedDemoNotifications(User $parent, ?Child $child): void
    {
        if ($child === null) {
            return;
        }

        $notifications = [
            [
                'title' => 'Pengingat kegiatan posyandu',
                'message' => 'Kegiatan contoh posyandu dijadwalkan minggu depan.',
                'url' => '/ortu/jadwal-posyandu',
                'category' => 'posyandu',
                'key' => "demo:posyandu:{$child->id}",
            ],
            [
                'title' => 'Pengingat pengukuran bulanan',
                'message' => "Riwayat pengukuran {$child->name} tersedia untuk dilihat.",
                'url' => '/ortu/pertumbuhan',
                'category' => 'pengukuran',
                'key' => "demo:measurement:{$child->id}",
            ],
        ];

        foreach ($notifications as $data) {
            $exists = $parent->notifications()
                ->where('type', ReminderNotification::class)
                ->where('data->reminder_key', $data['key'])
                ->exists();

            if ($exists) {
                continue;
            }

            $parent->notify(new ReminderNotification(
                title: $data['title'],
                message: $data['message'],
                url: $data['url'],
                category: $data['category'],
                reminderKey: $data['key'],
            ));
        }
    }
}
