<?php

use App\Enums\ImmunizationStatus;
use App\Enums\PosyanduActivityType;
use App\Enums\Gender;
use App\Enums\VerificationStatus;
use App\Models\Child;
use App\Models\ImmunizationSchedule;
use App\Models\Posyandu;
use App\Models\PosyanduSchedule;
use App\Models\User;
use Database\Seeders\ImmunizationScheduleSeeder;
use Database\Seeders\WhoGrowthStandardSeeder;
use Inertia\Testing\AssertableInertia as Assert;

it('connects parent registration child profile kader services and parent health pages', function () {
    $this->seed([
        ImmunizationScheduleSeeder::class,
        WhoGrowthStandardSeeder::class,
    ]);

    $posyandu = Posyandu::factory()->create();
    $kader = User::factory()->kader($posyandu)->create();

    $this->post(route('register'), [
        'name' => 'Robin Orang Tua',
        'email' => 'robin.parent@example.test',
        'password' => 'password',
        'password_confirmation' => 'password',
        'privacy_accepted' => true,
    ])->assertRedirect(route('dashboard', absolute: false));

    $parent = User::query()->where('email', 'robin.parent@example.test')->firstOrFail();
    $this->assertAuthenticatedAs($parent);

    $this->post(route('ortu.children.store'), [
        'name' => 'Anak Robin',
        'nickname' => 'Ari',
        'birth_date' => now()->subMonths(12)->toDateString(),
        'gender' => Gender::Female->value,
        'posyandu_id' => $posyandu->id,
    ])->assertRedirect(route('ortu.children.confirm'));

    $child = Child::query()->where('parent_id', $parent->id)->firstOrFail();
    expect($child->posyandu_id)->toBe($posyandu->id);

    $this->actingAs($kader)
        ->post(route('kader.measurements.store', $child), [
            'measured_at' => today()->toDateString(),
            'weight_kg' => 8.7,
            'height_cm' => 72.5,
            'head_circumference_cm' => 45.0,
        ])
        ->assertRedirect(route('kader.measurements.index', ['child_id' => $child->id]));

    $immunizationSchedule = ImmunizationSchedule::query()->where('code', 'HB-0')->firstOrFail();
    $this->actingAs($kader)
        ->post(route('kader.immunizations.store', $child), [
            'immunization_schedule_id' => $immunizationSchedule->id,
            'status' => ImmunizationStatus::Recorded->value,
            'administered_at' => today()->toDateString(),
            'verification_status' => VerificationStatus::PendingNakes->value,
        ])
        ->assertRedirect(route('kader.children.show', $child));

    $this->actingAs($kader)
        ->post(route('kader.schedules.store'), [
            'title' => 'Penimbangan Bulanan',
            'activity_type' => PosyanduActivityType::Weighing->value,
            'scheduled_date' => today()->addDays(4)->toDateString(),
            'start_time' => '08:00',
            'location' => 'Balai Posyandu',
            'is_published' => true,
        ])
        ->assertRedirect(route('kader.schedules.index'));

    $schedule = PosyanduSchedule::query()->where('title', 'Penimbangan Bulanan')->firstOrFail();

    $this->actingAs($parent)
        ->get(route('ortu.growth.index', ['child_id' => $child->id]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('OrangTua/PantauPertumbuhan')
            ->where('selectedChildId', $child->id)
            ->has('growth.points', 1)
            ->where('growth.points.0.weight_kg', 8.7)
        );

    $this->actingAs($parent)
        ->get(route('ortu.immunizations.index', ['child_id' => $child->id]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('OrangTua/JadwalImunisasi')
            ->has('immunization.history', 1)
            ->where('immunization.history.0.code', 'HB-0')
            ->where('immunization.history.0.verification_status', VerificationStatus::PendingNakes->value)
        );

    $this->actingAs($parent)
        ->get(route('ortu.schedules.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('OrangTua/KalenderPosyandu')
            ->has('schedules', 1)
            ->where('schedules.0.id', $schedule->id)
        );
});
