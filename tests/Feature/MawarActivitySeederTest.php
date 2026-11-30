<?php

use App\Models\Child;
use App\Models\Posyandu;
use App\Models\PosyanduSchedule;
use App\Models\PosyanduVisit;
use App\Models\User;
use Database\Seeders\MawarActivitySeeder;
use Inertia\Testing\AssertableInertia as Assert;

it('shows two active kaders, three children, and three monthly visits for Mawar without duplicating sample data', function () {
    $this->freezeTime();
    $mawar = Posyandu::factory()->create(['code' => 'POS-MWR-02', 'name' => 'Posyandu Mawar 02']);
    Posyandu::factory()->create(['code' => 'POS-MLT-01', 'name' => 'Posyandu Melati 01']);
    $admin = User::factory()->admin()->create();

    $this->seed(MawarActivitySeeder::class);
    $this->seed(MawarActivitySeeder::class);

    $this->actingAs($admin)
        ->get(route('admin.dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Admin/DashboardAdmin')
            ->has('posyanduActivity', 2)
            ->where('posyanduActivity.0.id', $mawar->id)
            ->where('posyanduActivity.0.kaderAktif', 2)
            ->where('posyanduActivity.0.balitaTerdaftar', 3)
            ->where('posyanduActivity.0.kunjunganBulanIni', 3)
            ->where('posyanduActivity.1.kaderAktif', 0)
            ->where('posyanduActivity.1.balitaTerdaftar', 0)
            ->where('posyanduActivity.1.kunjunganBulanIni', 0)
        );

    expect(User::query()->count())->toBe(4);
    expect(Child::query()->count())->toBe(3);
    expect(PosyanduSchedule::query()->count())->toBe(1);
    expect(PosyanduVisit::query()->count())->toBe(3);
    expect($mawar->fresh()->address)->toBe($mawar->address);
});

it('adds visits for a new month while preserving previous visits and existing sample profiles', function () {
    $this->travelTo(now()->setDate(2026, 11, 30)->startOfDay());
    Posyandu::factory()->create(['code' => 'POS-MWR-02']);
    $admin = User::factory()->admin()->create();
    $this->seed(MawarActivitySeeder::class);

    $this->travelTo(now()->setDate(2026, 12, 1));
    $this->seed(MawarActivitySeeder::class);

    $this->actingAs($admin)
        ->get(route('admin.dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('posyanduActivity.0.kaderAktif', 2)
            ->where('posyanduActivity.0.balitaTerdaftar', 3)
            ->where('posyanduActivity.0.kunjunganBulanIni', 3)
        );

    expect(PosyanduVisit::query()->count())->toBe(6);
    expect(PosyanduVisit::query()->whereDate('visited_at', '2026-11-30')->count())->toBe(3);
});

it('refuses to add sample Mawar activity outside local and testing environments', function () {
    $this->app->detectEnvironment(fn (): string => 'production');

    expect(fn () => app(MawarActivitySeeder::class)->run())
        ->toThrow(RuntimeException::class, 'MawarActivitySeeder hanya dapat dijalankan');

    $this->assertDatabaseCount('users', 0);
    $this->assertDatabaseCount('children', 0);
    $this->assertDatabaseCount('posyandu_visits', 0);
});
