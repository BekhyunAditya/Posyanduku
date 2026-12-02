<?php

use App\Models\Child;
use App\Models\ConsultationNote;
use App\Models\Posyandu;
use App\Models\PosyanduSchedule;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

dataset('required consultation note fields', [
    'child id' => ['child_id'],
    'questions' => ['questions'],
]);

it('allows parent to create, view saved, update, and delete consultation notes for their child', function () {
    $parent = User::factory()->orangTua()->create();
    $child = Child::factory()->create(['parent_id' => $parent->id]);

    $this->actingAs($parent)
        ->get(route('ortu.consultation-notes.create'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('OrangTua/CatatanKonsultasi')
            ->has('children', 1)
        );

    $this->actingAs($parent)
        ->post(route('ortu.consultation-notes.store'), [
            'child_id' => $child->id,
            'title' => 'Persiapan Posyandu Bulan Ini',
            'eating_pattern_notes' => 'Makan 3x sehari, agak pilih-pilih sayur.',
            'questions' => 'Apakah porsi protein hewani sudah cukup untuk usia anak?',
            'noted_at' => today()->toDateString(),
        ])
        ->assertRedirect(route('ortu.consultation-notes.saved'));

    $note = ConsultationNote::query()->where('child_id', $child->id)->firstOrFail();
    expect($note->user_id)->toBe($parent->id);

    $this->actingAs($parent)
        ->get(route('ortu.consultation-notes.saved'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('OrangTua/CatatanTersimpan')
            ->where('savedNote.id', $note->id)
        );

    $this->actingAs($parent)
        ->put(route('ortu.consultation-notes.update', $note), [
            'title' => 'Catatan Diperbarui',
            'questions' => 'Tanya jadwal vitamin A berikutnya.',
        ])
        ->assertRedirect(route('ortu.consultation-notes.create'));

    expect($note->fresh()->title)->toBe('Catatan Diperbarui');

    $this->actingAs($parent)
        ->delete(route('ortu.consultation-notes.destroy', $note))
        ->assertRedirect(route('ortu.consultation-notes.create'));

    $this->assertDatabaseMissing('consultation_notes', ['id' => $note->id]);
});

it('forbids parent from creating or modifying consultation notes for another parents child', function () {
    $parentA = User::factory()->orangTua()->create();
    $parentB = User::factory()->orangTua()->create();
    $childA = Child::factory()->create(['parent_id' => $parentA->id]);
    $noteA = ConsultationNote::factory()->create([
        'child_id' => $childA->id,
        'user_id' => $parentA->id,
    ]);

    $this->actingAs($parentB)
        ->post(route('ortu.consultation-notes.store'), [
            'child_id' => $childA->id,
            'questions' => 'Akses ilegal',
        ])
        ->assertForbidden();

    $this->actingAs($parentB)
        ->put(route('ortu.consultation-notes.update', $noteA), [
            'questions' => 'Diubah orang lain',
        ])
        ->assertForbidden();

    $this->actingAs($parentB)
        ->delete(route('ortu.consultation-notes.destroy', $noteA))
        ->assertForbidden();
});

it('rejects consultation notes linked to schedules outside the childs posyandu', function () {
    $posyanduA = Posyandu::factory()->create();
    $posyanduB = Posyandu::factory()->create();
    $parent = User::factory()->orangTua()->create();
    $child = Child::factory()->create([
        'parent_id' => $parent->id,
        'posyandu_id' => $posyanduA->id,
    ]);
    $otherChild = Child::factory()->create([
        'parent_id' => $parent->id,
        'posyandu_id' => $posyanduB->id,
    ]);
    $otherSchedule = PosyanduSchedule::factory()->create([
        'posyandu_id' => $posyanduB->id,
        'scheduled_date' => now()->addDays(3)->toDateString(),
        'is_published' => true,
    ]);
    $note = ConsultationNote::factory()->create([
        'child_id' => $child->id,
        'user_id' => $parent->id,
        'posyandu_schedule_id' => null,
    ]);

    $this->actingAs($parent)
        ->post(route('ortu.consultation-notes.store'), [
            'child_id' => $child->id,
            'posyandu_schedule_id' => $otherSchedule->id,
            'questions' => 'Pertanyaan untuk konsultasi.',
        ])
        ->assertSessionHasErrors(['posyandu_schedule_id']);

    $this->actingAs($parent)
        ->put(route('ortu.consultation-notes.update', $note), [
            'posyandu_schedule_id' => $otherSchedule->id,
            'questions' => 'Pertanyaan yang diperbarui.',
        ])
        ->assertSessionHasErrors(['posyandu_schedule_id']);

    expect(ConsultationNote::query()->where('child_id', $child->id)->count())->toBe(1)
        ->and($note->fresh()->posyandu_schedule_id)->toBeNull()
        ->and($otherChild->parent_id)->toBe($parent->id);
});

it('rejects future consultation note dates on store and update', function () {
    $parent = User::factory()->orangTua()->create();
    $child = Child::factory()->create(['parent_id' => $parent->id]);
    $note = ConsultationNote::factory()->create([
        'child_id' => $child->id,
        'user_id' => $parent->id,
    ]);

    $this->actingAs($parent)
        ->post(route('ortu.consultation-notes.store'), [
            'child_id' => $child->id,
            'questions' => 'Pertanyaan konsultasi.',
            'noted_at' => today()->addDay()->toDateString(),
        ])
        ->assertSessionHasErrors(['noted_at']);

    $this->actingAs($parent)
        ->put(route('ortu.consultation-notes.update', $note), [
            'questions' => 'Pertanyaan yang diperbarui.',
            'noted_at' => today()->addDay()->toDateString(),
        ])
        ->assertSessionHasErrors(['noted_at']);
});

it('requires the child and questions when storing a consultation note', function (string $field) {
    $parent = User::factory()->orangTua()->create();
    $child = Child::factory()->create(['parent_id' => $parent->id]);
    $payload = [
        'child_id' => $child->id,
        'questions' => 'Pertanyaan konsultasi.',
    ];
    unset($payload[$field]);

    $this->actingAs($parent)
        ->post(route('ortu.consultation-notes.store'), $payload)
        ->assertSessionHasErrors($field);
})->with('required consultation note fields');

it('requires questions when updating a consultation note', function () {
    $parent = User::factory()->orangTua()->create();
    $child = Child::factory()->create(['parent_id' => $parent->id]);
    $note = ConsultationNote::factory()->create([
        'child_id' => $child->id,
        'user_id' => $parent->id,
    ]);

    $this->actingAs($parent)
        ->put(route('ortu.consultation-notes.update', $note), [])
        ->assertSessionHasErrors('questions');
});

it('rejects non-text consultation questions on store and update', function (mixed $value) {
    $parent = User::factory()->orangTua()->create();
    $child = Child::factory()->create(['parent_id' => $parent->id]);
    $note = ConsultationNote::factory()->create([
        'child_id' => $child->id,
        'user_id' => $parent->id,
    ]);

    $this->actingAs($parent)
        ->post(route('ortu.consultation-notes.store'), [
            'child_id' => $child->id,
            'questions' => $value,
        ])
        ->assertSessionHasErrors('questions');

    $this->actingAs($parent)
        ->put(route('ortu.consultation-notes.update', $note), [
            'questions' => $value,
        ])
        ->assertSessionHasErrors('questions');
})->with([
    'integer' => [42],
    'array' => [['question']],
]);
