<?php

use App\Enums\UserRole;
use App\Models\Posyandu;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

dataset('required user creation fields', [
    'name' => ['name'],
    'email' => ['email'],
    'password' => ['password'],
    'role' => ['role'],
]);

dataset('required user update fields', [
    'name' => ['name'],
    'email' => ['email'],
    'role' => ['role'],
]);

it('allows admin to list, filter, create, update, verify kader, and delete users', function () {
    $admin = User::factory()->admin()->create();
    $posyandu = Posyandu::factory()->create();
    $pendingKader = User::factory()->unverifiedKader($posyandu)->create(['name' => 'Kader Pending']);

    $this->actingAs($admin)
        ->get(route('admin.users.index', ['kader_status' => 'pending']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Admin/KelolaPengguna')
            ->where('pendingKaderCount', 1)
            ->has('users.data', 1)
            ->where('users.data.0.id', $pendingKader->id)
        );

    // Create new kader
    $this->actingAs($admin)
        ->post(route('admin.users.store'), [
            'name' => 'Budi Kader',
            'email' => 'budi.kader@posyanduku.test',
            'password' => 'password123',
            'role' => UserRole::Kader->value,
            'phone' => '081234567890',
            'posyandu_id' => $posyandu->id,
            'verify_kader' => true,
        ])
        ->assertRedirect(route('admin.users.index'));

    $createdKader = User::query()->where('email', 'budi.kader@posyanduku.test')->firstOrFail();
    expect($createdKader->isVerifiedKader())->toBeTrue();

    // Verify pending kader
    $this->actingAs($admin)
        ->patch(route('admin.users.verify-kader', $pendingKader))
        ->assertRedirect(route('admin.users.index'));

    expect($pendingKader->fresh()->isVerifiedKader())->toBeTrue();

    // Update user role from kader to orang_tua resets kader_verified_at
    $this->actingAs($admin)
        ->patch(route('admin.users.update', $createdKader), [
            'name' => 'Budi Orang Tua',
            'email' => $createdKader->email,
            'role' => UserRole::OrangTua->value,
            'posyandu_id' => $posyandu->id,
            'is_active' => true,
        ])
        ->assertRedirect(route('admin.users.index'));

    expect($createdKader->fresh()->role)->toBe(UserRole::OrangTua)
        ->and($createdKader->fresh()->kader_verified_at)->toBeNull();

    // Delete user
    $this->actingAs($admin)
        ->delete(route('admin.users.destroy', $createdKader))
        ->assertRedirect(route('admin.users.index'));

    $this->assertDatabaseMissing('users', ['id' => $createdKader->id]);
});

it('prevents admin from self-demotion, self-deactivation, self-deletion, or verifying non-kader', function () {
    $admin = User::factory()->admin()->create();
    $parent = User::factory()->orangTua()->create();

    $this->actingAs($admin)
        ->patch(route('admin.users.update', $admin), [
            'name' => $admin->name,
            'email' => $admin->email,
            'role' => UserRole::OrangTua->value,
            'is_active' => false,
        ])
        ->assertSessionHasErrors('role');

    $this->actingAs($admin)
        ->delete(route('admin.users.destroy', $admin))
        ->assertSessionHasErrors('user');

    $this->actingAs($admin)
        ->patch(route('admin.users.verify-kader', $parent))
        ->assertSessionHasErrors('user');

    $this->assertDatabaseHas('users', ['id' => $admin->id, 'role' => UserRole::Admin->value, 'is_active' => true]);
});

it('validates required posyandu_id when creating a kader and forbids non-admin access', function () {
    $admin = User::factory()->admin()->create();
    $kader = User::factory()->kader()->create();

    $this->actingAs($admin)
        ->post(route('admin.users.store'), [
            'name' => 'Kader Tanpa Posyandu',
            'email' => 'tanpa.posyandu@posyanduku.test',
            'password' => 'password123',
            'role' => UserRole::Kader->value,
        ])
        ->assertSessionHasErrors('posyandu_id');

    $this->actingAs($kader)
        ->post(route('admin.users.store'), [])
        ->assertForbidden();
});

it('prevents new assignments to inactive posyandus while preserving existing assignments', function () {
    $admin = User::factory()->admin()->create();
    $activePosyandu = Posyandu::factory()->create(['is_active' => true]);
    $inactivePosyandu = Posyandu::factory()->create(['is_active' => false]);
    $existingKader = User::factory()->kader($inactivePosyandu)->create();

    $this->actingAs($admin)
        ->post(route('admin.users.store'), [
            'name' => 'Kader Baru',
            'email' => 'kader.nonaktif@posyanduku.test',
            'password' => 'password123',
            'role' => UserRole::Kader->value,
            'posyandu_id' => $inactivePosyandu->id,
        ])
        ->assertSessionHasErrors('posyandu_id');

    $this->actingAs($admin)
        ->patch(route('admin.users.update', $existingKader), [
            'name' => $existingKader->name,
            'email' => $existingKader->email,
            'role' => UserRole::Kader->value,
            'posyandu_id' => $inactivePosyandu->id,
        ])
        ->assertRedirect(route('admin.users.index'));

    $activeKader = User::factory()->kader($activePosyandu)->create();
    $this->actingAs($admin)
        ->patch(route('admin.users.update', $activeKader), [
            'name' => $activeKader->name,
            'email' => $activeKader->email,
            'role' => UserRole::Kader->value,
            'posyandu_id' => $inactivePosyandu->id,
        ])
        ->assertSessionHasErrors('posyandu_id');
});

it('requires core fields when creating an admin-managed user', function (string $field) {
    $admin = User::factory()->admin()->create();
    $posyandu = Posyandu::factory()->create();
    $payload = [
        'name' => 'Pengguna Contoh',
        'email' => 'contoh@posyanduku.test',
        'password' => 'password123',
        'role' => UserRole::OrangTua->value,
        'posyandu_id' => $posyandu->id,
    ];
    unset($payload[$field]);

    $this->actingAs($admin)
        ->post(route('admin.users.store'), $payload)
        ->assertSessionHasErrors($field);
})->with('required user creation fields');

it('requires core fields when updating an admin-managed user', function (string $field) {
    $admin = User::factory()->admin()->create();
    $target = User::factory()->orangTua()->create();
    $payload = [
        'name' => $target->name,
        'email' => $target->email,
        'role' => UserRole::OrangTua->value,
    ];
    unset($payload[$field]);

    $this->actingAs($admin)
        ->patch(route('admin.users.update', $target), $payload)
        ->assertSessionHasErrors($field);
})->with('required user update fields');

it('rejects invalid role, email, and posyandu values on user creation and update', function (string $field, mixed $value) {
    $admin = User::factory()->admin()->create();
    $posyandu = Posyandu::factory()->create();
    $target = User::factory()->orangTua()->create();
    $storePayload = [
        'name' => 'Pengguna Contoh',
        'email' => 'contoh@posyanduku.test',
        'password' => 'password123',
        'role' => UserRole::Kader->value,
        'posyandu_id' => $posyandu->id,
        $field => $value,
    ];
    $updatePayload = [
        'name' => $target->name,
        'email' => $target->email,
        'role' => UserRole::Kader->value,
        'posyandu_id' => $posyandu->id,
        $field => $value,
    ];

    $this->actingAs($admin)
        ->post(route('admin.users.store'), $storePayload)
        ->assertSessionHasErrors($field);

    $this->actingAs($admin)
        ->patch(route('admin.users.update', $target), $updatePayload)
        ->assertSessionHasErrors($field);
})->with([
    'invalid role' => ['role', 'unknown'],
    'invalid email' => ['email', 'not-an-email'],
    'unknown posyandu' => ['posyandu_id', 999999],
]);

it('rejects non-boolean active flags on user create and update', function (mixed $value) {
    $admin = User::factory()->admin()->create();
    $target = User::factory()->orangTua()->create();
    $storePayload = [
        'name' => 'Pengguna Contoh',
        'email' => 'contoh@posyanduku.test',
        'password' => 'password123',
        'role' => UserRole::OrangTua->value,
        'is_active' => $value,
    ];
    $updatePayload = [
        'name' => $target->name,
        'email' => $target->email,
        'role' => UserRole::OrangTua->value,
        'is_active' => $value,
    ];

    $this->actingAs($admin)
        ->post(route('admin.users.store'), $storePayload)
        ->assertSessionHasErrors('is_active');

    $this->actingAs($admin)
        ->patch(route('admin.users.update', $target), $updatePayload)
        ->assertSessionHasErrors('is_active');
})->with([
    'text value' => ['aktif'],
    'out-of-range integer' => [2],
]);
