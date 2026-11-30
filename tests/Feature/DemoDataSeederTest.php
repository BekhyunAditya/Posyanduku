<?php

use App\Enums\UserRole;
use App\Models\Child;
use App\Models\ChildImmunization;
use App\Models\GrowthMeasurement;
use App\Models\Posyandu;
use App\Models\PosyanduSchedule;
use App\Models\PosyanduVisit;
use App\Models\SystemSetting;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Database\Seeders\DemoDataSeeder;

it('keeps demo data out of the master database seeder', function () {
    $this->seed(DatabaseSeeder::class);

    expect(User::query()->where('email', 'demo.admin@posyanduku.test')->exists())->toBeFalse()
        ->and(Posyandu::query()->where('code', 'DEMO-POS-MLT-01')->exists())->toBeFalse();
});

it('creates complete demo data across roles, posyandus, and child health features', function () {
    $this->seed(DemoDataSeeder::class);

    $demoChildren = Child::query()->where('name', 'like', 'Demo Balita %')->get();
    $demoChildIds = $demoChildren->modelKeys();
    $demoEmails = [
        'demo.admin@posyanduku.test',
        'demo.kader.melati@posyanduku.test',
        'demo.kader.mawar@posyanduku.test',
        'demo.ortu.melati@posyanduku.test',
        'demo.ortu.mawar@posyanduku.test',
    ];

    expect(Posyandu::query()->whereIn('code', ['DEMO-POS-MLT-01', 'DEMO-POS-MWR-02'])->count())->toBe(2)
        ->and($demoChildren)->toHaveCount(4)
        ->and($demoChildren->pluck('birth_date')->unique())->toHaveCount(4)
        ->and(User::query()->whereIn('email', $demoEmails)->count())->toBe(5)
        ->and(User::query()->whereIn('email', $demoEmails)->where('role', UserRole::Admin)->count())->toBe(1)
        ->and(User::query()->whereIn('email', $demoEmails)->where('role', UserRole::Kader)->whereNotNull('kader_verified_at')->count())->toBe(2)
        ->and(GrowthMeasurement::query()->whereIn('child_id', $demoChildIds)->count())->toBe(20)
        ->and(GrowthMeasurement::query()->whereIn('child_id', $demoChildIds)->whereNull('measurement_position')->count())->toBe(0)
        ->and(ChildImmunization::query()->whereIn('child_id', $demoChildIds)->count())->toBe(20)
        ->and(PosyanduSchedule::query()->where('title', 'like', 'Demo Kegiatan %')->count())->toBe(4)
        ->and(PosyanduVisit::query()->whereIn('child_id', $demoChildIds)->count())->toBe(4)
        ->and(PosyanduVisit::query()->whereIn('child_id', $demoChildIds)->openFollowUp()->count())->toBe(2)
        ->and(User::query()->whereIn('email', ['demo.ortu.melati@posyanduku.test', 'demo.ortu.mawar@posyanduku.test'])
            ->withCount('notifications')->get()->sum('notifications_count'))->toBe(4)
        ->and(SystemSetting::getValue('notifications_in_app_enabled'))->toBeTrue();

    foreach ($demoChildren as $child) {
        expect($child->nik)->toBeNull()
            ->and($child->growthMeasurements()->count())->toBe(5)
            ->and($child->immunizations()->count())->toBe(5);
    }
});

it('can run repeatedly without creating duplicate demo accounts or records', function () {
    $this->seed(DemoDataSeeder::class);
    $before = [
        'posyandus' => Posyandu::query()->whereIn('code', ['DEMO-POS-MLT-01', 'DEMO-POS-MWR-02'])->count(),
        'users' => User::query()->where('email', 'like', 'demo.%@posyanduku.test')->count(),
        'children' => Child::query()->where('name', 'like', 'Demo Balita %')->count(),
        'measurements' => GrowthMeasurement::query()->count(),
        'immunizations' => ChildImmunization::query()->count(),
        'schedules' => PosyanduSchedule::query()->where('title', 'like', 'Demo Kegiatan %')->count(),
        'visits' => PosyanduVisit::query()->count(),
    ];

    $this->seed(DemoDataSeeder::class);
    $after = [
        'posyandus' => Posyandu::query()->whereIn('code', ['DEMO-POS-MLT-01', 'DEMO-POS-MWR-02'])->count(),
        'users' => User::query()->where('email', 'like', 'demo.%@posyanduku.test')->count(),
        'children' => Child::query()->where('name', 'like', 'Demo Balita %')->count(),
        'measurements' => GrowthMeasurement::query()->count(),
        'immunizations' => ChildImmunization::query()->count(),
        'schedules' => PosyanduSchedule::query()->where('title', 'like', 'Demo Kegiatan %')->count(),
        'visits' => PosyanduVisit::query()->count(),
    ];

    expect($after)->toBe($before);
});

it('refuses to create demo data outside local and testing environments', function () {
    $this->app->detectEnvironment(fn (): string => 'production');

    app(DemoDataSeeder::class)->run();
})->throws(RuntimeException::class, 'DemoDataSeeder hanya dapat dijalankan');
