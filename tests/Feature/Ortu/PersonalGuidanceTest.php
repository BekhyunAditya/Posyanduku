<?php

use App\Enums\Gender;
use App\Models\AturanPanduan;
use App\Models\Child;
use App\Models\GrowthMeasurement;
use App\Models\Posyandu;
use App\Models\User;
use App\Services\PersonalGuidanceService;
use Database\Seeders\AturanPanduanSeeder;
use Inertia\Testing\AssertableInertia as Assert;

it('returns a non-diagnostic guide when the latest weight has not increased', function () {
    $this->seed(AturanPanduanSeeder::class);

    $guidance = app(PersonalGuidanceService::class)->forComparison([
        'latest' => ['weight_kg' => 8.5],
        'previous' => ['weight_kg' => 8.5],
        'needs_attention_note' => true,
    ]);

    expect($guidance)->not->toBeNull()
        ->and($guidance['code'])->toBe('weight_not_increased')
        ->and($guidance['steps'])->toHaveCount(4)
        ->and($guidance['display_message'])->toContain('bukan diagnosis');
});

it('does not trigger guidance for an increasing weight, first measurement, or inactive rule', function () {
    $this->seed(AturanPanduanSeeder::class);
    $service = app(PersonalGuidanceService::class);

    expect($service->forComparison([
        'latest' => ['weight_kg' => 8.7],
        'previous' => ['weight_kg' => 8.5],
        'needs_attention_note' => false,
    ]))->toBeNull()
        ->and($service->forComparison([
            'latest' => ['weight_kg' => 8.5],
            'previous' => null,
            'needs_attention_note' => false,
        ]))->toBeNull();

    AturanPanduan::query()->update(['is_active' => false]);

    expect($service->forComparison([
        'latest' => ['weight_kg' => 8.5],
        'previous' => ['weight_kg' => 8.5],
        'needs_attention_note' => true,
    ]))->toBeNull();
});

it('passes the matching guidance to the existing parent dashboard card', function () {
    $this->seed(AturanPanduanSeeder::class);

    $posyandu = Posyandu::factory()->create();
    $parent = User::factory()->orangTua()->create(['posyandu_id' => $posyandu->id]);
    $child = Child::factory()->create([
        'parent_id' => $parent->id,
        'posyandu_id' => $posyandu->id,
        'gender' => Gender::Female,
    ]);

    GrowthMeasurement::factory()->create([
        'child_id' => $child->id,
        'measured_at' => today()->subMonth()->toDateString(),
        'weight_kg' => 8.50,
        'height_cm' => 70,
    ]);
    GrowthMeasurement::factory()->create([
        'child_id' => $child->id,
        'measured_at' => today()->toDateString(),
        'weight_kg' => 8.50,
        'height_cm' => 70.5,
    ]);

    $this->actingAs($parent)
        ->get(route('ortu.dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('personalGuidance.code', 'weight_not_increased')
            ->has('personalGuidance.steps', 4)
            ->where('personalGuidance.title', 'Berat badan belum meningkat')
        );
});
