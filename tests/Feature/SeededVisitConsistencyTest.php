<?php

use App\Models\PosyanduVisit;
use App\Models\User;
use Database\Seeders\PosyanduSeeder;
use Database\Seeders\UserSeeder;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->freezeTime();
    $this->seed(PosyanduSeeder::class);
    $this->seed(UserSeeder::class);
});

it('seeds six visits for the sample child without duplicating them on re-seed', function () {
    $this->seed(UserSeeder::class);

    expect(PosyanduVisit::query()->count())->toBe(6)
        ->and(PosyanduVisit::query()->where('attendance_status', 'hadir')->count())->toBe(6);
});

it('shows the same six visits on the parent, kader, and admin dashboards', function () {
    $parent = User::query()->where('email', 'ortu@posyanduku.test')->firstOrFail();
    $kader = User::query()->where('email', 'kader@posyanduku.test')->firstOrFail();
    $admin = User::query()->where('email', 'admin@posyanduku.test')->firstOrFail();

    $this->actingAs($parent)
        ->get(route('ortu.dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('OrangTua/DashboardOrtu')
            ->where('selectedChild.visits_count', 6)
        );

    $this->actingAs($kader)
        ->get(route('kader.dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Kader/DashboardKader')
            ->where('summary.visits_this_month', 6)
        );

    $this->actingAs($admin)
        ->get(route('admin.dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Admin/DashboardAdmin')
            ->where('summary.total_visits', 6)
            ->where('posyanduActivity', fn ($rows) => collect($rows)
                ->firstWhere('nama', 'Posyandu Melati 01')['kunjunganBulanIni'] === 6)
        );
});

it('sends the same village, district, and city of the posyandu to the parent next visit card', function () {
    $parent = User::query()->where('email', 'ortu@posyanduku.test')->firstOrFail();

    $this->actingAs($parent)
        ->get(route('ortu.dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('nextSchedule.posyandu.village', 'Sukamaju')
            ->where('nextSchedule.posyandu.district', 'Cibeunying')
            ->where('nextSchedule.posyandu.city', 'Bandung')
        );
});
