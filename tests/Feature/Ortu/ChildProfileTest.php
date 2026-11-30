<?php

use App\Enums\Gender;
use App\Models\Child;
use App\Models\ChildChecklistProgress;
use App\Models\ChildImmunization;
use App\Models\ConsultationNote;
use App\Models\GrowthMeasurement;
use App\Models\Posyandu;
use App\Models\PosyanduVisit;
use App\Models\User;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;

dataset('required child profile fields', [
    'name' => ['name'],
    'birth date' => ['birth_date'],
    'gender' => ['gender'],
]);

dataset('invalid child birth measurements', [
    'negative birth weight' => ['birth_weight_kg', -0.1],
    'birth weight above range' => ['birth_weight_kg', 8.1],
    'birth height above range' => ['birth_height_cm', 71],
    'unknown blood type' => ['blood_type', 'X'],
]);

it('allows parent to create, view, update, and delete their own child profile', function () {
    $posyandu = Posyandu::factory()->create(['code' => 'POS-MLT-01']);
    $parent = User::factory()->orangTua()->create(['posyandu_id' => null]);

    $this->actingAs($parent)
        ->get(route('ortu.children.create'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('OrangTua/TambahProfilAnak')
            ->has('posyandus', 1)
        );

    // Create child using posyandu_code and Indonesian gender label
    $this->actingAs($parent)
        ->post(route('ortu.children.store'), [
            'name' => 'Aruna Putri',
            'nickname' => 'Aruna',
            'birth_date' => now()->subMonths(18)->toDateString(),
            'gender' => 'Perempuan',
            'posyandu_code' => 'pos-mlt-01',
            'nik' => '3201012345678901',
            'birth_weight_kg' => 3.20,
            'birth_height_cm' => 49.5,
            'blood_type' => 'O',
        ])
        ->assertRedirect(route('ortu.children.confirm'));

    $child = Child::query()->where('name', 'Aruna Putri')->firstOrFail();

    expect($child->parent_id)->toBe($parent->id)
        ->and($child->posyandu_id)->toBe($posyandu->id)
        ->and($child->nik)->toBe('3201012345678901')
        ->and($child->gender)->toBe(Gender::Female)
        ->and($parent->fresh()->posyandu_id)->toBe($posyandu->id);

    $encryptedNik = DB::table('children')->where('id', $child->id)->value('nik');
    expect($encryptedNik)
        ->not->toBe('3201012345678901')
        ->and(Crypt::decryptString($encryptedNik))->toBe('3201012345678901');

    // Confirm page displays savedChild
    $this->actingAs($parent)
        ->get(route('ortu.children.confirm'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('OrangTua/KonfirmasiPenyimpanan')
            ->where('savedChild.id', $child->id)
            ->where('savedChild.age_months', 18)
        );

    // Index lists only parent's children
    $this->actingAs($parent)
        ->get(route('ortu.children.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('OrangTua/ProfilAnak')
            ->has('children', 1)
            ->where('selectedChild.id', $child->id)
        );

    // Update child
    $this->actingAs($parent)
        ->put(route('ortu.children.update', $child), [
            'name' => 'Aruna Putri Wijaya',
            'nickname' => 'Aruna',
            'birth_date' => now()->subMonths(18)->toDateString(),
            'gender' => 'P',
            'posyandu_id' => $posyandu->id,
            'notes' => 'Alergi kacang ringan',
        ])
        ->assertRedirect(route('ortu.children.confirm'));

    expect($child->fresh()->name)->toBe('Aruna Putri Wijaya')
        ->and($child->fresh()->notes)->toBe('Alergi kacang ringan')
        ->and($child->fresh()->nik)->toBe('3201012345678901')
        ->and((float) $child->fresh()->birth_weight_kg)->toBe(3.2)
        ->and((float) $child->fresh()->birth_height_cm)->toBe(49.5)
        ->and($child->fresh()->blood_type)->toBe('O');

    // Delete child
    $measurement = GrowthMeasurement::factory()->create(['child_id' => $child->id]);
    $immunization = ChildImmunization::factory()->create(['child_id' => $child->id]);
    $visit = PosyanduVisit::factory()->create(['child_id' => $child->id]);
    $checklistProgress = ChildChecklistProgress::factory()->create(['child_id' => $child->id]);
    $consultationNote = ConsultationNote::factory()->create([
        'child_id' => $child->id,
        'user_id' => $parent->id,
    ]);

    $this->actingAs($parent)
        ->delete(route('ortu.children.destroy', $child))
        ->assertRedirect(route('ortu.children.index'));

    $this->assertDatabaseMissing('children', ['id' => $child->id]);
    $this->assertDatabaseMissing('growth_measurements', ['id' => $measurement->id]);
    $this->assertDatabaseMissing('child_immunizations', ['id' => $immunization->id]);
    $this->assertDatabaseMissing('posyandu_visits', ['id' => $visit->id]);
    $this->assertDatabaseMissing('child_checklist_progress', ['id' => $checklistProgress->id]);
    $this->assertDatabaseMissing('consultation_notes', ['id' => $consultationNote->id]);
});

it('prevents a parent from updating or deleting another parents child profile', function () {
    $parentA = User::factory()->orangTua()->create();
    $parentB = User::factory()->orangTua()->create();
    $childA = Child::factory()->create(['parent_id' => $parentA->id]);

    $this->actingAs($parentB)
        ->put(route('ortu.children.update', $childA), [
            'name' => 'Diubah Orang Lain',
            'birth_date' => now()->subMonths(12)->toDateString(),
            'gender' => 'L',
        ])
        ->assertForbidden();

    $this->actingAs($parentB)
        ->delete(route('ortu.children.destroy', $childA))
        ->assertForbidden();

    $this->assertDatabaseHas('children', ['id' => $childA->id, 'name' => $childA->name]);
});

it('validates future birth dates and invalid posyandu codes on child store', function () {
    $parent = User::factory()->orangTua()->create();

    $this->actingAs($parent)
        ->post(route('ortu.children.store'), [
            'name' => 'Bayi Masa Depan',
            'birth_date' => now()->addDay()->toDateString(),
            'gender' => 'L',
            'posyandu_code' => 'TIDAK-ADA',
        ])
        ->assertSessionHasErrors(['birth_date', 'posyandu_code']);
});

it('rejects conflicting posyandu id and code on child store and update', function () {
    $posyanduA = Posyandu::factory()->create(['code' => 'POS-A']);
    $posyanduB = Posyandu::factory()->create(['code' => 'POS-B']);
    $parent = User::factory()->orangTua()->create();

    $this->actingAs($parent)
        ->post(route('ortu.children.store'), [
            'name' => 'Aruna',
            'birth_date' => now()->subMonths(12)->toDateString(),
            'gender' => 'P',
            'posyandu_id' => $posyanduA->id,
            'posyandu_code' => $posyanduB->code,
        ])
        ->assertSessionHasErrors(['posyandu_code']);

    $child = Child::factory()->create([
        'parent_id' => $parent->id,
        'posyandu_id' => $posyanduA->id,
    ]);

    $this->actingAs($parent)
        ->put(route('ortu.children.update', $child), [
            'name' => $child->name,
            'birth_date' => $child->birth_date->toDateString(),
            'gender' => $child->gender->value,
            'posyandu_id' => $posyanduA->id,
            'posyandu_code' => $posyanduB->code,
        ])
        ->assertSessionHasErrors(['posyandu_code']);

    expect($child->fresh()->posyandu_id)->toBe($posyanduA->id);
});

it('requires core fields when storing a child profile', function (string $field) {
    $parent = User::factory()->orangTua()->create();
    $payload = [
        'name' => 'Anak Contoh',
        'birth_date' => today()->subYear()->toDateString(),
        'gender' => 'L',
    ];
    unset($payload[$field]);

    $this->actingAs($parent)
        ->post(route('ortu.children.store'), $payload)
        ->assertSessionHasErrors($field);
})->with('required child profile fields');

it('requires core fields when updating a child profile', function (string $field) {
    $parent = User::factory()->orangTua()->create();
    $child = Child::factory()->create(['parent_id' => $parent->id]);
    $payload = [
        'name' => $child->name,
        'birth_date' => $child->birth_date->toDateString(),
        'gender' => $child->gender->value,
    ];
    unset($payload[$field]);

    $this->actingAs($parent)
        ->put(route('ortu.children.update', $child), $payload)
        ->assertSessionHasErrors($field);
})->with('required child profile fields');

it('rejects invalid child birth measurements on store and update', function (string $field, mixed $value) {
    $parent = User::factory()->orangTua()->create();
    $child = Child::factory()->create(['parent_id' => $parent->id]);
    $storePayload = [
        'name' => 'Anak Contoh',
        'birth_date' => today()->subYear()->toDateString(),
        'gender' => 'L',
        $field => $value,
    ];
    $updatePayload = [
        'name' => $child->name,
        'birth_date' => $child->birth_date->toDateString(),
        'gender' => $child->gender->value,
        $field => $value,
    ];

    $this->actingAs($parent)
        ->post(route('ortu.children.store'), $storePayload)
        ->assertSessionHasErrors($field);

    $this->actingAs($parent)
        ->put(route('ortu.children.update', $child), $updatePayload)
        ->assertSessionHasErrors($field);
})->with('invalid child birth measurements');

it('defaults nickname to first name when nickname key is omitted on store and update', function () {
    $parent = User::factory()->orangTua()->create();

    $this->actingAs($parent)
        ->post(route('ortu.children.store'), [
            'name' => 'Kirana Lestari',
            'birth_date' => today()->subMonths(10)->toDateString(),
            'gender' => 'P',
        ])
        ->assertRedirect(route('ortu.children.confirm'));

    $child = Child::query()->where('parent_id', $parent->id)->firstOrFail();
    expect($child->nickname)->toBe('Kirana');

    $this->actingAs($parent)
        ->put(route('ortu.children.update', $child), [
            'name' => 'Nayla Lestari',
            'birth_date' => today()->subMonths(10)->toDateString(),
            'gender' => 'P',
        ])
        ->assertRedirect(route('ortu.children.confirm'));

    expect($child->fresh()->nickname)->toBe('Nayla');
});
