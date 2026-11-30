<?php

use App\Models\Child;
use App\Models\EducationArticle;
use App\Models\EducationCategory;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

it('recommends only published articles within the selected childs age range', function () {
    $parent = User::factory()->orangTua()->create();
    $toddler = Child::factory()->create([
        'parent_id' => $parent->id,
        'birth_date' => now()->subMonths(12)->toDateString(),
    ]);
    Child::factory()->create([
        'parent_id' => $parent->id,
        'birth_date' => now()->subMonths(30)->toDateString(),
    ]);

    $category = EducationCategory::factory()->create();
    $matchingArticle = EducationArticle::factory()->create([
        'education_category_id' => $category->id,
        'slug' => 'panduan-usia-12-bulan',
        'min_age_months' => 6,
        'max_age_months' => 12,
        'is_published' => true,
    ]);
    EducationArticle::factory()->create([
        'education_category_id' => $category->id,
        'slug' => 'panduan-usia-13-bulan',
        'min_age_months' => 13,
        'max_age_months' => 24,
        'is_published' => true,
    ]);
    EducationArticle::factory()->create([
        'education_category_id' => $category->id,
        'slug' => 'panduan-usia-25-bulan',
        'min_age_months' => 25,
        'max_age_months' => 36,
        'is_published' => true,
    ]);
    EducationArticle::factory()->create([
        'education_category_id' => $category->id,
        'slug' => 'draft-usia-12-bulan',
        'min_age_months' => 0,
        'max_age_months' => 24,
        'is_published' => false,
    ]);

    $this->actingAs($parent)
        ->get(route('ortu.dashboard', ['child_id' => $toddler->id]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('OrangTua/DashboardOrtu')
            ->where('selectedChildId', $toddler->id)
            ->has('recommendedArticles', 1)
            ->where('recommendedArticles.0.id', $matchingArticle->id)
            ->where('recommendedArticles.0.category.id', $category->id)
        );
});

it('returns no recommended articles when the parent has no active children', function () {
    $parent = User::factory()->orangTua()->create();
    EducationArticle::factory()->create([
        'min_age_months' => 0,
        'max_age_months' => 60,
        'is_published' => true,
    ]);

    $this->actingAs($parent)
        ->get(route('ortu.dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('OrangTua/DashboardOrtu')
            ->where('selectedChildId', null)
            ->has('recommendedArticles', 0)
        );
});
