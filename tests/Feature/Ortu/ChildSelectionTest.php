<?php

use App\Models\Child;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

it('lets a parent with two children switch the displayed child with child_id', function () {
    $parent = User::factory()->orangTua()->create();
    $firstChild = Child::factory()->create(['parent_id' => $parent->id, 'name' => 'Anak Pertama']);
    $secondChild = Child::factory()->create(['parent_id' => $parent->id, 'name' => 'Anak Kedua']);

    foreach (['ortu.growth.index', 'ortu.immunizations.index', 'ortu.buku-kia.show'] as $routeName) {
        $this->actingAs($parent)
            ->get(route($routeName))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('navChildren', 2)
                ->where('selectedChildId', $firstChild->id)
            );

        $this->actingAs($parent)
            ->get(route($routeName, ['child_id' => $secondChild->id]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('selectedChildId', $secondChild->id)
            );
    }

    $this->actingAs($parent)
        ->get(route('ortu.dashboard', ['child_id' => $secondChild->id]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('selectedChild.id', $secondChild->id));

    $this->actingAs($parent)
        ->get(route('ortu.children.index', ['child_id' => $secondChild->id]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('selectedChild.id', $secondChild->id));
});

it('does not expose another parent child through child_id', function () {
    $parent = User::factory()->orangTua()->create();
    $ownChild = Child::factory()->create(['parent_id' => $parent->id]);
    $otherChild = Child::factory()->create();

    $this->actingAs($parent)
        ->get(route('ortu.growth.index', ['child_id' => $otherChild->id]))
        ->assertInertia(fn (Assert $page) => $page->where('selectedChildId', $ownChild->id));
});
