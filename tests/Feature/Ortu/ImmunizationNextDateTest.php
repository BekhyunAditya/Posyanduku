<?php

use App\Models\Child;
use App\Models\Posyandu;
use App\Models\PosyanduSchedule;
use App\Models\User;
use Database\Seeders\ImmunizationScheduleSeeder;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->freezeTime();
    $this->seed(ImmunizationScheduleSeeder::class);

    $this->posyandu = Posyandu::factory()->create();
    $this->parent = User::factory()->orangTua()->create(['posyandu_id' => $this->posyandu->id]);
});

it('uses the next posyandu schedule as the date of an overdue immunization', function () {
    $schedule = PosyanduSchedule::factory()->create([
        'posyandu_id' => $this->posyandu->id,
        'scheduled_date' => now()->addDays(7)->toDateString(),
        'is_published' => true,
    ]);

    foreach ([14, 8] as $ageMonths) {
        $child = Child::factory()->create([
            'parent_id' => $this->parent->id,
            'posyandu_id' => $this->posyandu->id,
            'birth_date' => now()->subMonths($ageMonths)->toDateString(),
        ]);

        $this->actingAs($this->parent)
            ->get(route('ortu.immunizations.index', ['child_id' => $child->id]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('immunization.next_immunization.status', 'overdue')
                ->where('immunization.next_immunization.scheduled_date', $schedule->scheduled_date->toDateString())
            );
    }
});

it('falls back to the estimated due date when no upcoming posyandu schedule exists', function () {
    $child = Child::factory()->create([
        'parent_id' => $this->parent->id,
        'posyandu_id' => $this->posyandu->id,
        'birth_date' => now()->subMonths(8)->toDateString(),
    ]);

    $this->actingAs($this->parent)
        ->get(route('ortu.immunizations.index', ['child_id' => $child->id]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('immunization.next_immunization.scheduled_date', $child->birth_date->toDateString())
        );
});
