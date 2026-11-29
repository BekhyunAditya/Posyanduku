<?php

use App\Enums\ImmunizationStatus;
use App\Enums\VerificationStatus;
use App\Models\Child;
use App\Models\ChildImmunization;
use App\Models\GrowthMeasurement;
use App\Models\ImmunizationSchedule;
use App\Models\Posyandu;
use App\Models\PosyanduVisit;
use App\Models\User;
use Database\Seeders\ImmunizationScheduleSeeder;
use Inertia\Testing\AssertableInertia as Assert;

it('shows a child’s measurements, immunization records, and Posyandu visits in the KIA timeline', function () {
    $this->seed(ImmunizationScheduleSeeder::class);

    $posyandu = Posyandu::factory()->create();
    $parent = User::factory()->orangTua()->create(['posyandu_id' => $posyandu->id]);
    $kader = User::factory()->kader($posyandu)->create();
    $child = Child::factory()->create([
        'parent_id' => $parent->id,
        'posyandu_id' => $posyandu->id,
        'name' => 'Nadia Putri',
        'nickname' => 'Nadia',
    ]);

    GrowthMeasurement::factory()->create([
        'child_id' => $child->id,
        'kader_id' => $kader->id,
        'measured_at' => '2026-09-10',
        'weight_kg' => 10.2,
        'height_cm' => 80.5,
    ]);

    $immunizationSchedule = ImmunizationSchedule::query()->where('code', 'HB-0')->firstOrFail();
    ChildImmunization::factory()->create([
        'child_id' => $child->id,
        'immunization_schedule_id' => $immunizationSchedule->id,
        'administered_at' => '2026-10-10',
        'status' => ImmunizationStatus::Recorded,
        'verification_status' => VerificationStatus::VerifiedNakes,
        'verified_by_name' => 'Bidan Melati',
        'recorded_by' => $kader->id,
        'location' => 'Posyandu Melati',
    ]);

    PosyanduVisit::factory()->create([
        'child_id' => $child->id,
        'posyandu_schedule_id' => null,
        'kader_id' => $kader->id,
        'visited_at' => '2026-11-10',
        'service_notes' => 'Konsultasi gizi',
    ]);

    $this->actingAs($parent)
        ->get(route('ortu.buku-kia.show'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('OrangTua/BukuKiaDigital')
            ->where('selectedChildId', $child->id)
            ->where('selectedChild.nickname', 'Nadia')
            ->has('timeline', 3)
            ->where('timeline.0.aktivitas', 'Kunjungan Posyandu')
            ->where('timeline.0.catatan', 'Konsultasi gizi')
            ->where('timeline.1.aktivitas', 'Hepatitis B (HB-0)')
            ->where('timeline.1.status', 'Terverifikasi Tenaga Kesehatan')
            ->where('timeline.2.catatan', 'Berat 10,2 kg · panjang 80,5 cm')
            ->where('summary.latest_measurement.weight_kg', 10.2)
            ->where('summary.visits_count', 1)
            ->where('summary.visit_period_label', 'November 2026')
        );
});

it('keeps Buku KIA records scoped to the signed-in parent and handles an empty child list', function () {
    $parentA = User::factory()->orangTua()->create();
    $parentB = User::factory()->orangTua()->create();
    $childA = Child::factory()->create(['parent_id' => $parentA->id, 'name' => 'Anak A']);
    $childB = Child::factory()->create(['parent_id' => $parentB->id, 'name' => 'Anak B']);

    GrowthMeasurement::factory()->create([
        'child_id' => $childB->id,
        'measured_at' => '2026-11-01',
        'weight_kg' => 12.4,
    ]);

    $this->actingAs($parentA)
        ->get(route('ortu.buku-kia.show', ['child_id' => $childB->id]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('selectedChildId', $childA->id)
            ->where('selectedChild.name', 'Anak A')
            ->has('timeline', 0)
            ->where('summary.latest_measurement', null)
        );

    $parentWithoutChild = User::factory()->orangTua()->create();
    $this->actingAs($parentWithoutChild)
        ->get(route('ortu.buku-kia.show'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('selectedChildId', null)
            ->where('selectedChild', null)
            ->has('timeline', 0)
            ->where('summary.visits_count', 0)
        );
});
