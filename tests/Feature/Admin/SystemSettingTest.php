<?php

use App\Models\Child;
use App\Models\ImmunizationSchedule;
use App\Models\SystemSetting;
use App\Models\User;
use App\Models\WhoGrowthStandard;
use Database\Seeders\SystemSettingSeeder;
use Inertia\Testing\AssertableInertia as Assert;

it('shows available health references and the number of recorded audit events', function () {
    WhoGrowthStandard::factory()->count(3)->create();
    ImmunizationSchedule::factory()->count(2)->create();
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin);
    Child::factory()->create();

    $this->get(route('admin.settings.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Admin/PengaturanSistem')
            ->has('referenceRows', 3)
            ->where('referenceRows.0.key', 'who')
            ->where('referenceRows.0.status', 'Tersedia (3 data referensi)')
            ->where('referenceRows.1.key', 'kemenkes')
            ->where('referenceRows.1.status', 'Tersedia (2 jadwal)')
            ->where('referenceRows.2.key', 'audit_log')
            ->where('referenceRows.2.status', 'Aktif (1 catatan)')
        );
});

it('shows missing health reference data while audit logging is active with no records', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)
        ->get(route('admin.settings.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Admin/PengaturanSistem')
            ->has('referenceRows', 3)
            ->where('referenceRows.0.status', 'Belum ada data referensi')
            ->where('referenceRows.1.status', 'Belum ada jadwal imunisasi')
            ->where('referenceRows.2.status', 'Aktif (0 catatan)')
        );
});

it('allows admin to view and update system settings', function () {
    $this->seed(SystemSettingSeeder::class);
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)
        ->get(route('admin.settings.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Admin/PengaturanSistem')
            ->has('settings', 6)
        );

    $this->actingAs($admin)
        ->patch(route('admin.settings.update'), [
            'settings' => [
                ['key' => 'site_name', 'value' => 'PosyanduKu Nusantara'],
                ['key' => 'notifications_in_app_enabled', 'value' => false],
            ],
        ])
        ->assertRedirect(route('admin.settings.index'));

    expect(SystemSetting::getValue('site_name'))->toBe('PosyanduKu Nusantara')
        ->and(SystemSetting::getValue('notifications_in_app_enabled'))->toBeFalse();

    $updatedSetting = SystemSetting::query()->where('key', 'site_name')->firstOrFail();
    expect($updatedSetting->updated_by)->toBe($admin->id);
});

it('rejects unknown setting keys and blocks non-admin updates', function () {
    $admin = User::factory()->admin()->create();
    $kader = User::factory()->kader()->create();

    $this->actingAs($admin)
        ->patch(route('admin.settings.update'), [
            'settings' => [
                ['key' => 'unknown_setting_key', 'value' => 'abc'],
            ],
        ])
        ->assertSessionHasErrors('settings.0.key');

    $this->actingAs($kader)
        ->patch(route('admin.settings.update'), [
            'settings' => [
                ['key' => 'site_name', 'value' => 'Hacked'],
            ],
        ])
        ->assertForbidden();
});

it('validates setting values according to their configured types and returns Indonesian errors', function () {
    $this->seed(SystemSettingSeeder::class);
    $admin = User::factory()->admin()->create();
    $integerSetting = SystemSetting::query()->create([
        'key' => 'max_items',
        'value' => '10',
        'type' => 'integer',
        'group' => 'general',
        'label' => 'Maksimum item',
    ]);
    $jsonSetting = SystemSetting::query()->create([
        'key' => 'homepage_cards',
        'value' => '[]',
        'type' => 'json',
        'group' => 'general',
        'label' => 'Kartu halaman utama',
    ]);

    $this->actingAs($admin)
        ->patch(route('admin.settings.update'), [
            'settings' => [
                ['key' => 'notifications_in_app_enabled', 'value' => 'bukan boolean'],
                ['key' => $integerSetting->key, 'value' => 'sepuluh'],
                ['key' => $jsonSetting->key, 'value' => '{tidak valid'],
            ],
        ])
        ->assertSessionHasErrors([
            'settings.0.value',
            'settings.1.value',
            'settings.2.value',
        ]);

    $error = session('errors')->getBag('default')->get('settings.0.value')[0];
    expect($error)->toContain('Nilai pengaturan harus berupa ya atau tidak.')
        ->and($integerSetting->fresh()->value)->toBe('10')
        ->and($jsonSetting->fresh()->value)->toBe('[]');
});

it('requires a non-empty settings array when updating system settings', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)
        ->patch(route('admin.settings.update'), [])
        ->assertSessionHasErrors('settings');

    $this->actingAs($admin)
        ->patch(route('admin.settings.update'), ['settings' => []])
        ->assertSessionHasErrors('settings');
});
