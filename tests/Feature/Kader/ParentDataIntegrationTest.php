<?php

use App\Enums\ImmunizationStatus;
use App\Enums\PosyanduActivityType;
use App\Models\Child;
use App\Models\ImmunizationSchedule;
use App\Models\Posyandu;
use App\Models\PosyanduSchedule;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

it('makes kader measurements, immunizations, visits, schedules, and follow-ups visible to the related parent', function () {
    $posyandu = Posyandu::factory()->create();
    $parent = User::factory()->orangTua()->create(['posyandu_id' => $posyandu->id]);
    $kader = User::factory()->kader($posyandu)->create();
    $child = Child::factory()->create([
        'parent_id' => $parent->id,
        'posyandu_id' => $posyandu->id,
        'birth_date' => today()->subMonths(12)->toDateString(),
    ]);
    $this->actingAs($kader)
        ->post(route('kader.schedules.store'), [
            'title' => 'Kunjungan terpadu uji',
            'activity_type' => PosyanduActivityType::Combined->value,
            'scheduled_date' => today()->addDays(5)->toDateString(),
            'start_time' => '08:00',
            'end_time' => '11:00',
            'location' => 'Balai Posyandu',
            'is_published' => true,
        ])
        ->assertRedirect(route('kader.schedules.index'));
    $posyanduSchedule = PosyanduSchedule::query()
        ->where('posyandu_id', $posyandu->id)
        ->where('title', 'Kunjungan terpadu uji')
        ->firstOrFail();
    $immunizationSchedule = ImmunizationSchedule::factory()->create([
        'code' => 'TEST-DOSE-1',
        'name' => 'Imunisasi uji',
        'target_age_months' => 12,
    ]);

    $this->actingAs($kader)
        ->post(route('kader.measurements.store', $child), [
            'measured_at' => today()->toDateString(),
            'weight_kg' => 9.4,
            'height_cm' => 75.5,
        ])
        ->assertRedirect(route('kader.measurements.index', ['child_id' => $child->id]));

    $this->actingAs($kader)
        ->post(route('kader.immunizations.store', $child), [
            'immunization_schedule_id' => $immunizationSchedule->id,
            'status' => ImmunizationStatus::Recorded->value,
            'administered_at' => today()->toDateString(),
        ])
        ->assertRedirect(route('kader.children.show', $child));

    $this->actingAs($kader)
        ->post(route('kader.visits.store', $child), [
            'posyandu_schedule_id' => $posyanduSchedule->id,
            'visited_at' => today()->toDateString(),
            'attendance_status' => 'hadir',
            'services_provided' => ['penimbangan'],
            'service_notes' => 'Pengukuran selesai.',
            'needs_follow_up' => true,
            'follow_up_notes' => 'Pantau kembali bulan depan.',
        ])
        ->assertRedirect(route('kader.follow-ups.index'));

    $this->actingAs($parent)
        ->get(route('ortu.growth.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('OrangTua/PantauPertumbuhan')
            ->where('growth.points.0.weight_kg', 9.4)
            ->where('growth.points.0.height_cm', 75.5)
        );

    $this->actingAs($parent)
        ->get(route('ortu.immunizations.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('OrangTua/JadwalImunisasi')
            ->where('immunization.history.0.code', 'TEST-DOSE-1')
            ->where('immunization.history.0.verification_status', 'pending_nakes')
        );

    $this->actingAs($parent)
        ->get(route('ortu.buku-kia.show'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('OrangTua/BukuKiaDigital')
            ->has('timeline', 3)
            ->where('summary.latest_measurement.weight_kg', 9.4)
            ->where('summary.visits_count', 1)
        );

    $this->actingAs($parent)
        ->get(route('ortu.dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('latestMeasurement.weight_kg', 9.4)
            ->has('openFollowUps', 1)
        );

    $this->actingAs($parent)
        ->get(route('ortu.schedules.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('OrangTua/KalenderPosyandu')
            ->where('nextSchedule.id', $posyanduSchedule->id)
            ->has('openFollowUps', 1)
            ->where('openFollowUps.0.follow_up_notes', 'Pantau kembali bulan depan.')
        );
});
