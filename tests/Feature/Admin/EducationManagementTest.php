<?php

use App\Models\EducationArticle;
use App\Models\EducationCategory;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

dataset('required article fields', [
    'category id' => ['education_category_id'],
    'title' => ['title'],
    'content' => ['content'],
    'minimum age' => ['min_age_months'],
    'maximum age' => ['max_age_months'],
]);

it('allows admin to manage education categories and articles', function () {
    $admin = User::factory()->admin()->create();

    // Create category
    $this->actingAs($admin)
        ->post(route('admin.education.categories.store'), [
            'name' => 'Gizi Seimbang Balita',
            'description' => 'Panduan gizi seimbang harian.',
            'sort_order' => 1,
        ])
        ->assertRedirect(route('admin.education.index'));

    $category = EducationCategory::query()->where('slug', 'gizi-seimbang-balita')->firstOrFail();

    // Create article
    $this->actingAs($admin)
        ->post(route('admin.education.articles.store'), [
            'education_category_id' => $category->id,
            'title' => 'Tips Menyusun Menu Harian Balita',
            'excerpt' => 'Ringkasan menyusun menu padat gizi.',
            'content' => 'Konten lengkap tentang menu harian balita.',
            'min_age_months' => 12,
            'max_age_months' => 36,
            'reading_time_minutes' => 4,
            'is_featured' => true,
            'is_published' => true,
        ])
        ->assertRedirect(route('admin.education.index'));

    $article = EducationArticle::query()->where('slug', 'tips-menyusun-menu-harian-balita')->firstOrFail();
    expect($article->author_id)->toBe($admin->id)
        ->and($article->published_at)->not->toBeNull();

    // Admin index renders articles and categories
    $this->actingAs($admin)
        ->get(route('admin.education.index', ['category_id' => $category->id]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Admin/KelolaEdukasi')
            ->has('articles.data', 1)
            ->has('categories', 1)
        );

    // Cannot delete category while it still has articles
    $this->actingAs($admin)
        ->delete(route('admin.education.categories.destroy', $category))
        ->assertSessionHasErrors('category');

    // Update article to draft
    $this->actingAs($admin)
        ->put(route('admin.education.articles.update', $article), [
            'education_category_id' => $category->id,
            'title' => 'Tips Menyusun Menu Harian Balita Revisi',
            'content' => 'Konten revisi.',
            'min_age_months' => 12,
            'max_age_months' => 48,
            'is_published' => false,
        ])
        ->assertRedirect(route('admin.education.index'));

    expect($article->fresh()->is_published)->toBeFalse()
        ->and($article->fresh()->published_at)->toBeNull();

    // Delete article then delete empty category
    $this->actingAs($admin)
        ->delete(route('admin.education.articles.destroy', $article))
        ->assertRedirect(route('admin.education.index'));

    $this->actingAs($admin)
        ->delete(route('admin.education.categories.destroy', $category))
        ->assertRedirect(route('admin.education.index'));

    $this->assertDatabaseMissing('education_articles', ['id' => $article->id]);
    $this->assertDatabaseMissing('education_categories', ['id' => $category->id]);
});

it('validates age range on education articles and blocks non-admin access', function () {
    $admin = User::factory()->admin()->create();
    $parent = User::factory()->orangTua()->create();
    $category = EducationCategory::factory()->create();

    $this->actingAs($admin)
        ->post(route('admin.education.articles.store'), [
            'education_category_id' => $category->id,
            'title' => 'Artikel Rentang Usia Salah',
            'content' => 'Isi artikel.',
            'min_age_months' => 24,
            'max_age_months' => 12,
        ])
        ->assertSessionHasErrors('max_age_months');

    $this->actingAs($parent)
        ->post(route('admin.education.articles.store'), [])
        ->assertForbidden();
});

it('normalizes slugs before uniqueness checks and rejects thumbnails exceeding the database limit', function () {
    $admin = User::factory()->admin()->create();
    $category = EducationCategory::factory()->create(['slug' => 'gizi-balita']);
    $otherCategory = EducationCategory::factory()->create(['slug' => 'kesehatan-balita']);
    $article = EducationArticle::factory()->create([
        'education_category_id' => $category->id,
        'slug' => 'menu-sehat',
    ]);
    $otherArticle = EducationArticle::factory()->create([
        'education_category_id' => $otherCategory->id,
        'slug' => 'menu-lain',
    ]);

    $this->actingAs($admin)
        ->post(route('admin.education.categories.store'), [
            'name' => 'Kategori Duplikat',
            'slug' => 'Gizi Balita',
        ])
        ->assertSessionHasErrors('slug');

    $this->actingAs($admin)
        ->put(route('admin.education.categories.update', $otherCategory), [
            'name' => $otherCategory->name,
            'slug' => 'Gizi Balita',
        ])
        ->assertSessionHasErrors('slug');

    $this->actingAs($admin)
        ->post(route('admin.education.articles.store'), [
            'education_category_id' => $otherCategory->id,
            'title' => 'Artikel Duplikat',
            'slug' => 'Menu Sehat',
            'content' => 'Konten artikel.',
            'min_age_months' => 0,
            'max_age_months' => 60,
        ])
        ->assertSessionHasErrors('slug');

    $this->actingAs($admin)
        ->put(route('admin.education.articles.update', $article), [
            'education_category_id' => $category->id,
            'title' => 'Artikel Menu Sehat',
            'slug' => 'Menu Lain',
            'content' => 'Konten artikel.',
            'min_age_months' => 0,
            'max_age_months' => 60,
        ])
        ->assertSessionHasErrors('slug');

    $this->actingAs($admin)
        ->put(route('admin.education.articles.update', $article), [
            'education_category_id' => $category->id,
            'title' => 'Artikel dengan Thumbnail Panjang',
            'content' => 'Konten artikel.',
            'min_age_months' => 0,
            'max_age_months' => 60,
            'thumbnail_url' => str_repeat('a', 256),
        ])
        ->assertSessionHasErrors('thumbnail_url');

    expect($otherArticle->fresh()->slug)->toBe('menu-lain');
});

it('requires core fields when creating an education article', function (string $field) {
    $admin = User::factory()->admin()->create();
    $category = EducationCategory::factory()->create();
    $payload = [
        'education_category_id' => $category->id,
        'title' => 'Artikel Contoh',
        'content' => 'Konten artikel.',
        'min_age_months' => 0,
        'max_age_months' => 60,
    ];
    unset($payload[$field]);

    $this->actingAs($admin)
        ->post(route('admin.education.articles.store'), $payload)
        ->assertSessionHasErrors($field);
})->with('required article fields');

it('requires core fields when updating an education article', function (string $field) {
    $admin = User::factory()->admin()->create();
    $category = EducationCategory::factory()->create();
    $article = EducationArticle::factory()->create(['education_category_id' => $category->id]);
    $payload = [
        'education_category_id' => $category->id,
        'title' => 'Artikel Contoh',
        'content' => 'Konten artikel.',
        'min_age_months' => 0,
        'max_age_months' => 60,
    ];
    unset($payload[$field]);

    $this->actingAs($admin)
        ->put(route('admin.education.articles.update', $article), $payload)
        ->assertSessionHasErrors($field);
})->with('required article fields');

it('rejects invalid category ids and article age ranges on store and update', function () {
    $admin = User::factory()->admin()->create();
    $category = EducationCategory::factory()->create();
    $article = EducationArticle::factory()->create(['education_category_id' => $category->id]);
    $payload = [
        'education_category_id' => 999999,
        'title' => 'Artikel Contoh',
        'content' => 'Konten artikel.',
        'min_age_months' => 24,
        'max_age_months' => 12,
    ];

    $this->actingAs($admin)
        ->post(route('admin.education.articles.store'), $payload)
        ->assertSessionHasErrors(['education_category_id', 'max_age_months']);

    $this->actingAs($admin)
        ->put(route('admin.education.articles.update', $article), $payload)
        ->assertSessionHasErrors(['education_category_id', 'max_age_months']);
});

it('requires category names on create and update and allows valid category updates', function () {
    $admin = User::factory()->admin()->create();
    $category = EducationCategory::factory()->create(['name' => 'Kategori Lama']);

    $this->actingAs($admin)
        ->post(route('admin.education.categories.store'), [])
        ->assertSessionHasErrors('name');

    $this->actingAs($admin)
        ->put(route('admin.education.categories.update', $category), [])
        ->assertSessionHasErrors('name');

    $this->actingAs($admin)
        ->put(route('admin.education.categories.update', $category), [
            'name' => 'Kategori Baru',
            'sort_order' => 2,
            'is_active' => true,
        ])
        ->assertRedirect(route('admin.education.index'));

    expect($category->fresh()->name)->toBe('Kategori Baru')
        ->and($category->fresh()->slug)->toBe('kategori-baru');
});

it('rejects invalid category sort orders and active flags on store and update', function (string $field, mixed $value) {
    $admin = User::factory()->admin()->create();
    $category = EducationCategory::factory()->create();
    $payload = [
        'name' => 'Kategori Contoh',
        $field => $value,
    ];

    $this->actingAs($admin)
        ->post(route('admin.education.categories.store'), $payload)
        ->assertSessionHasErrors($field);

    $this->actingAs($admin)
        ->put(route('admin.education.categories.update', $category), $payload)
        ->assertSessionHasErrors($field);
})->with([
    'negative sort order' => ['sort_order', -1],
    'non-boolean active flag' => ['is_active', 'aktif'],
]);
