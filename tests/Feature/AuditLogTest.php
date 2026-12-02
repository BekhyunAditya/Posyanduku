<?php

use App\Models\AuditLog;
use App\Models\Child;
use App\Models\ChildChecklistProgress;
use App\Models\ChildImmunization;
use App\Models\ConsultationNote;
use App\Models\GrowthMeasurement;
use App\Models\Posyandu;
use App\Models\PosyanduVisit;
use App\Models\User;

it('records child create update and delete without copying sensitive values', function () {
    $parent = User::factory()->orangTua()->create();
    $this->actingAs($parent);

    $child = Child::factory()->create([
        'parent_id' => $parent->id,
        'nik' => '3201012345678901',
        'notes' => 'Catatan privat anak',
    ]);

    $created = AuditLog::query()->where('event', 'created')->where('child_id', $child->id)->firstOrFail();
    expect($created->actor_user_id)->toBe($parent->id)
        ->and($created->subject_type)->toBe(Child::class)
        ->and($created->changed_fields)->toContain('nik', 'notes')
        ->and($created->new_values)->not->toHaveKey('nik')
        ->and($created->new_values)->not->toHaveKey('notes');

    $child->update([
        'name' => 'Nama Baru',
        'nik' => '3201012345678902',
        'notes' => 'Catatan baru privat',
        'is_active' => false,
    ]);

    $updated = AuditLog::query()->where('event', 'updated')->where('child_id', $child->id)->firstOrFail();
    expect($updated->changed_fields)->toContain('name', 'nik', 'notes', 'is_active')
        ->and($updated->old_values)->not->toHaveKey('nik')
        ->and($updated->new_values)->not->toHaveKey('nik')
        ->and($updated->old_values)->not->toHaveKey('notes')
        ->and($updated->new_values)->not->toHaveKey('notes')
        ->and($updated->old_values)->toHaveKey('is_active')
        ->and($updated->new_values)->toHaveKey('is_active');

    $child->delete();

    $deleted = AuditLog::query()->where('event', 'deleted')->where('child_id', $child->id)->firstOrFail();
    expect($deleted->subject_id)->toBe($child->id)
        ->and($deleted->old_values)->not->toHaveKey('nik')
        ->and($deleted->old_values)->not->toHaveKey('notes');
});

it('records changes to child measurements immunizations visits checklists and consultation notes', function () {
    $posyandu = Posyandu::factory()->create();
    $kader = User::factory()->kader($posyandu)->create();
    $child = Child::factory()->create(['posyandu_id' => $posyandu->id]);

    $this->actingAs($kader);

    $measurement = GrowthMeasurement::factory()->create([
        'child_id' => $child->id,
        'kader_id' => $kader->id,
    ]);
    $immunization = ChildImmunization::factory()->create([
        'child_id' => $child->id,
        'recorded_by' => $kader->id,
    ]);
    $visit = PosyanduVisit::factory()->create([
        'child_id' => $child->id,
        'kader_id' => $kader->id,
    ]);
    $checklistProgress = ChildChecklistProgress::factory()->create([
        'child_id' => $child->id,
        'user_id' => $kader->id,
    ]);
    $consultationNote = ConsultationNote::factory()->create([
        'child_id' => $child->id,
        'user_id' => $kader->id,
    ]);

    expect(AuditLog::query()->where('child_id', $child->id)->where('event', 'created')->pluck('subject_type')->all())
        ->toContain(
            GrowthMeasurement::class,
            ChildImmunization::class,
            PosyanduVisit::class,
            ChildChecklistProgress::class,
            ConsultationNote::class,
        );

    $measurement->update(['notes' => 'Catatan baru']);
    $immunization->delete();

    expect(AuditLog::query()->where('child_id', $child->id)->where('event', 'updated')->where('subject_type', GrowthMeasurement::class)->exists())
        ->toBeTrue()
        ->and(AuditLog::query()->where('child_id', $child->id)->where('event', 'deleted')->where('subject_type', ChildImmunization::class)->exists())
        ->toBeTrue();
});

it('records kader access only after the child policy allows access', function () {
    $posyanduA = Posyandu::factory()->create();
    $posyanduB = Posyandu::factory()->create();
    $kaderA = User::factory()->kader($posyanduA)->create();
    $kaderB = User::factory()->kader($posyanduB)->create();
    $childA = Child::factory()->create(['posyandu_id' => $posyanduA->id]);

    $this->withServerVariables(['REMOTE_ADDR' => '192.0.2.4'])
        ->actingAs($kaderA)
        ->get(route('kader.children.show', $childA))
        ->assertOk();

    $accessLog = AuditLog::query()
        ->where('actor_user_id', $kaderA->id)
        ->where('event', 'accessed')
        ->where('child_id', $childA->id)
        ->firstOrFail();

    expect($accessLog->context)->toBe('kader.children.show')
        ->and($accessLog->ip_address)->toBe('192.0.2.4');

    $this->actingAs($kaderB)
        ->get(route('kader.children.show', $childA))
        ->assertForbidden();

    expect(AuditLog::query()
        ->where('actor_user_id', $kaderB->id)
        ->where('event', 'accessed')
        ->where('child_id', $childA->id)
        ->exists())->toBeFalse();
});
