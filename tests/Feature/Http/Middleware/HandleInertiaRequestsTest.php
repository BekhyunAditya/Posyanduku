<?php

use App\Models\Posyandu;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

it('shares the logged in kaders own posyandu on every sidebar page', function (string $routeName) {
    Posyandu::factory()->create(['name' => 'Melati 01']);
    $posyandu = Posyandu::factory()->create(['name' => 'Mawar 02']);
    $kader = User::factory()->kader($posyandu)->create();

    $this->actingAs($kader)
        ->get(route($routeName))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('auth.user.id', $kader->id)
            ->where('auth.user.posyandu.id', $posyandu->id)
            ->where('auth.user.posyandu.name', 'Mawar 02')
        );
})->with([
    'dashboard' => 'kader.dashboard',
    'children' => 'kader.children.index',
    'measurements' => 'kader.measurements.index',
    'services' => 'kader.visits.index',
    'schedules' => 'kader.schedules.index',
    'follow ups' => 'kader.follow-ups.index',
]);

it('shares a null posyandu for a kader without an assignment', function () {
    $kader = User::factory()->kader()->create(['posyandu_id' => null]);

    $this->actingAs($kader)
        ->get(route('kader.children.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('auth.user.id', $kader->id)
            ->where('auth.user.posyandu', null)
        );
});

it('keeps shared authentication available for non kader users', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)
        ->get(route('profile.edit'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('auth.user.id', $admin->id)
            ->where('auth.user.name', $admin->name)
        );
});

it('shares a null user for guests', function () {
    $this->get(route('login'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('auth.user', null)
        );
});
