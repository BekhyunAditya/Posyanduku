<?php

use App\Enums\ImmunizationStatus;
use App\Models\Child;
use App\Models\ChildImmunization;
use App\Models\GrowthMeasurement;
use App\Models\ImmunizationSchedule;
use App\Models\Posyandu;
use App\Models\PosyanduSchedule;
use App\Models\SystemSetting;
use App\Models\User;
use App\Notifications\ReminderNotification;
use Carbon\Carbon;
use Illuminate\Console\Scheduling\Schedule;

afterEach(fn () => Carbon::setTestNow());

it('sends one H-1 reminder to each active parent at the scheduled posyandu and does not duplicate it', function () {
    $posyandu = Posyandu::factory()->create();
    $otherPosyandu = Posyandu::factory()->create();
    $parent = User::factory()->orangTua()->create();
    $otherParent = User::factory()->orangTua()->create();
    $child = Child::factory()->create([
        'parent_id' => $parent->id,
        'posyandu_id' => $posyandu->id,
    ]);
    Child::factory()->create([
        'parent_id' => $otherParent->id,
        'posyandu_id' => $otherPosyandu->id,
    ]);
    $schedule = PosyanduSchedule::factory()->create([
        'posyandu_id' => $posyandu->id,
        'scheduled_date' => Carbon::today('Asia/Jakarta')->addDay()->toDateString(),
        'is_published' => true,
    ]);
    PosyanduSchedule::factory()->create([
        'posyandu_id' => $posyandu->id,
        'scheduled_date' => Carbon::today('Asia/Jakarta')->addDay()->toDateString(),
        'is_published' => false,
    ]);

    $this->artisan('reminders:send')->assertSuccessful();
    $this->artisan('reminders:send')->assertSuccessful();

    expect($parent->notifications()->count())->toBe(1)
        ->and($otherParent->notifications()->count())->toBe(0)
        ->and($child->parent->is($parent))->toBeTrue();

    $notification = $parent->notifications()->firstOrFail();
    expect($notification->type)->toBe(ReminderNotification::class)
        ->and($notification->data['category'])->toBe('posyandu')
        ->and($notification->data['url'])->toBe('/ortu/jadwal-posyandu')
        ->and($notification->data['reminder_key'])->toBe("posyandu-schedule:{$schedule->id}:{$parent->id}:{$schedule->scheduled_date->toDateString()}");
});

it('sends immunization reminders at H-3 H-1 and the due date, skips recorded items, and does not backfill overdue dates', function () {
    $posyandu = Posyandu::factory()->create();
    $schedule = ImmunizationSchedule::factory()->create([
        'code' => 'IMM-REMINDER',
        'target_age_months' => 6,
    ]);
    $dueDate = Carbon::parse('2026-06-13', 'Asia/Jakarta');
    $parent = User::factory()->orangTua()->create();
    $child = Child::factory()->create([
        'parent_id' => $parent->id,
        'posyandu_id' => $posyandu->id,
        'birth_date' => $dueDate->copy()->subMonthsNoOverflow(6)->toDateString(),
    ]);
    $recordedParent = User::factory()->orangTua()->create();
    $recordedChild = Child::factory()->create([
        'parent_id' => $recordedParent->id,
        'posyandu_id' => $posyandu->id,
        'birth_date' => $dueDate->copy()->subMonthsNoOverflow(6)->toDateString(),
    ]);
    ChildImmunization::factory()->create([
        'child_id' => $recordedChild->id,
        'immunization_schedule_id' => $schedule->id,
        'status' => ImmunizationStatus::Recorded,
    ]);

    foreach (['2026-06-10', '2026-06-12', '2026-06-13'] as $reminderDate) {
        Carbon::setTestNow(Carbon::parse($reminderDate.' 00:00:00', 'Asia/Jakarta'));
        $this->artisan('reminders:send')->assertSuccessful();
    }

    Carbon::setTestNow(Carbon::parse('2026-06-18 00:00:00', 'Asia/Jakarta'));
    $this->artisan('reminders:send')->assertSuccessful();

    expect($parent->notifications()->count())->toBe(3)
        ->and($recordedParent->notifications()->count())->toBe(0)
        ->and($parent->notifications()->where('data->category', 'imunisasi')->count())->toBe(3);
});

it('sends monthly measurement reminders after the latest measurement and once per monthly milestone', function () {
    $posyandu = Posyandu::factory()->create();
    $parent = User::factory()->orangTua()->create();
    $child = Child::factory()->create([
        'parent_id' => $parent->id,
        'posyandu_id' => $posyandu->id,
        'birth_date' => today()->subYears(2)->toDateString(),
    ]);
    $kader = User::factory()->kader($posyandu)->create();
    $lastMeasurementDate = Carbon::today('Asia/Jakarta')->subMonthsNoOverflow(1);
    $measurement = GrowthMeasurement::factory()->create([
        'child_id' => $child->id,
        'kader_id' => $kader->id,
        'measured_at' => $lastMeasurementDate->toDateString(),
    ]);
    $withoutMeasurements = Child::factory()->create([
        'parent_id' => $parent->id,
        'posyandu_id' => $posyandu->id,
    ]);

    $this->artisan('reminders:send')->assertSuccessful();
    $this->artisan('reminders:send')->assertSuccessful();

    expect($parent->notifications()->count())->toBe(1)
        ->and($withoutMeasurements->growthMeasurements()->count())->toBe(0);

    $notification = $parent->notifications()->firstOrFail();
    expect($notification->data['category'])->toBe('pengukuran')
        ->and($notification->data['reminder_key'])->toBe("measurement:{$child->id}:{$measurement->id}:month-1");

    Carbon::setTestNow(Carbon::today('Asia/Jakarta')->addMonthNoOverflow());
    $this->artisan('reminders:send')->assertSuccessful();

    expect($parent->notifications()->count())->toBe(2);
});

it('does not send any scheduled reminders when in-app notifications are disabled', function () {
    $posyandu = Posyandu::factory()->create();
    $parent = User::factory()->orangTua()->create(['posyandu_id' => $posyandu->id]);
    SystemSetting::factory()->create([
        'key' => 'notifications_in_app_enabled',
        'value' => 'false',
        'type' => 'boolean',
    ]);
    PosyanduSchedule::factory()->create([
        'posyandu_id' => $posyandu->id,
        'scheduled_date' => Carbon::today('Asia/Jakarta')->addDay()->toDateString(),
        'is_published' => true,
    ]);

    $this->artisan('reminders:send')
        ->expectsOutput('Notifikasi in-app sedang nonaktif; tidak ada pengingat yang dikirim.')
        ->assertSuccessful();

    expect($parent->notifications()->count())->toBe(0);
});

it('registers the scheduler at seven WIB without changing the global application timezone', function () {
    $event = collect(app(Schedule::class)->events())
        ->first(fn ($event): bool => str_contains((string) $event->command, 'reminders:send'));

    expect($event)->not->toBeNull();
    expect($event->expression)->toBe('0 7 * * *')
        ->and($event->timezone)->toBe('Asia/Jakarta')
        ->and($event->withoutOverlapping)->toBeTrue()
        ->and(config('app.timezone'))->toBe('UTC');
});
