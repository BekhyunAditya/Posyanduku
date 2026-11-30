<?php

use App\Models\Child;
use App\Models\Posyandu;
use App\Models\PosyanduSchedule;
use App\Models\PosyanduVisit;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

dataset('required visit fields', [
    'visit date' => ['visited_at'],
    'attendance status' => ['attendance_status'],
]);

dataset('invalid visit data', [
    'future visit date' => ['visited_at', '2999-01-01'],
    'invalid attendance status' => ['attendance_status', 'unknown'],
]);

it('allows verified kader to record visits, services, and follow-ups, then resolve and delete them', function () {
    $posyandu = Posyandu::factory()->create();
    $kader = User::factory()->kader($posyandu)->create();
    $child = Child::factory()->create([
        'posyandu_id' => $posyandu->id,
        'birth_date' => now()->subMonths(14)->toDateString(),
    ]);
    $schedule = PosyanduSchedule::factory()->create(['posyandu_id' => $posyandu->id]);

    $this->actingAs($kader)
        ->post(route('kader.visits.store', $child), [
            'posyandu_schedule_id' => $schedule->id,
            'visited_at' => today()->toDateString(),
            'attendance_status' => 'hadir',
            'services_provided' => ['penimbangan', 'pengukuran_tinggi', 'pmt', 'penyuluhan'],
            'service_notes' => 'Anak kooperatif saat penimbangan.',
            'needs_follow_up' => true,
            'follow_up_notes' => 'Anjurkan konsultasi pola makan ke bidan puskesmas pekan depan.',
        ])
        ->assertRedirect(route('kader.follow-ups.index'));

    $visit = PosyanduVisit::query()->where('child_id', $child->id)->firstOrFail();
    expect($visit->needs_follow_up)->toBeTrue()
        ->and($visit->follow_up_resolved_at)->toBeNull();
    PosyanduVisit::factory()->create([
        'child_id' => $child->id,
        'kader_id' => $kader->id,
        'posyandu_schedule_id' => null,
        'needs_follow_up' => true,
        'follow_up_resolved_at' => now(),
    ]);

    // Visits index & follow-ups index
    $this->actingAs($kader)
        ->get(route('kader.visits.index', ['posyandu_schedule_id' => $schedule->id]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Kader/PelayananVerifikasi')
            ->has('visits.data', 1)
            ->where('children.0.id', $child->id)
            ->where('stats.total', 1)
            ->where('visits.data.0.id', $visit->id)
        );

    $this->actingAs($kader)
        ->get(route('kader.follow-ups.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Kader/TindakLanjut')
            ->where('summary.open_count', 1)
            ->where('summary.resolved_count', 1)
            ->has('followUps.data', 1)
            ->where('filters.status', 'open')
            ->where('children.0.id', $child->id)
            ->where('stats.total', 1)
        );

    $this->actingAs($kader)
        ->get(route('kader.follow-ups.create'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Kader/TambahTindakLanjut')
            ->has('children', 1)
            ->has('schedules')
            ->where('kaderName', $kader->name)
        );

    $this->actingAs($kader)
        ->get(route('kader.follow-ups.show', $visit))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Kader/DetailTindakLanjut')
            ->where('visit.id', $visit->id)
            ->where('visit.child.id', $child->id)
            ->where('visit.kader.id', $kader->id)
        );

    // Resolve follow-up
    $this->actingAs($kader)
        ->put(route('kader.visits.update', [$child, $visit]), [
            'posyandu_schedule_id' => $schedule->id,
            'visited_at' => today()->toDateString(),
            'attendance_status' => 'hadir',
            'services_provided' => ['penimbangan', 'pmt'],
            'needs_follow_up' => true,
            'follow_up_notes' => 'Sudah dikonsultasikan ke bidan.',
            'resolve_follow_up' => true,
        ])
        ->assertRedirect(route('kader.children.show', $child));

    expect($visit->fresh()->follow_up_resolved_at)->not->toBeNull();

    // Delete visit
    $this->actingAs($kader)
        ->delete(route('kader.visits.destroy', [$child, $visit]))
        ->assertRedirect(route('kader.children.show', $child));

    $this->assertDatabaseMissing('posyandu_visits', ['id' => $visit->id]);
});

it('requires follow_up_notes when needs_follow_up is true and forbids cross-posyandu visit recording', function () {
    $posyanduA = Posyandu::factory()->create();
    $posyanduB = Posyandu::factory()->create();

    $kaderA = User::factory()->kader($posyanduA)->create();
    $kaderB = User::factory()->kader($posyanduB)->create();
    $childA = Child::factory()->create([
        'posyandu_id' => $posyanduA->id,
        'birth_date' => now()->subMonths(12)->toDateString(),
    ]);
    $otherChildA = Child::factory()->create(['posyandu_id' => $posyanduA->id]);
    $visitA = PosyanduVisit::factory()->create(['child_id' => $childA->id, 'kader_id' => $kaderA->id]);

    $this->actingAs($kaderA)
        ->post(route('kader.visits.store', $childA), [
            'visited_at' => today()->toDateString(),
            'attendance_status' => 'hadir',
            'needs_follow_up' => true,
        ])
        ->assertSessionHasErrors('follow_up_notes');

    $this->actingAs($kaderB)
        ->post(route('kader.visits.store', $childA), [
            'visited_at' => today()->toDateString(),
            'attendance_status' => 'hadir',
        ])
        ->assertForbidden();

    // Scoped binding prevents deleting visit under another child's URL
    $this->actingAs($kaderA)
        ->delete(route('kader.visits.destroy', [$otherChildA, $visitA]))
        ->assertNotFound();
});

it('requires date and attendance when storing a visit', function (string $field) {
    $posyandu = Posyandu::factory()->create();
    $kader = User::factory()->kader($posyandu)->create();
    $child = Child::factory()->create([
        'posyandu_id' => $posyandu->id,
        'birth_date' => today()->subYear()->toDateString(),
    ]);
    $payload = [
        'visited_at' => today()->toDateString(),
        'attendance_status' => 'hadir',
    ];
    unset($payload[$field]);

    $this->actingAs($kader)
        ->post(route('kader.visits.store', $child), $payload)
        ->assertSessionHasErrors($field);
})->with('required visit fields');

it('requires date and attendance when updating a visit', function (string $field) {
    $posyandu = Posyandu::factory()->create();
    $kader = User::factory()->kader($posyandu)->create();
    $child = Child::factory()->create([
        'posyandu_id' => $posyandu->id,
        'birth_date' => today()->subYear()->toDateString(),
    ]);
    $visit = PosyanduVisit::factory()->create([
        'child_id' => $child->id,
        'kader_id' => $kader->id,
    ]);
    $payload = [
        'visited_at' => today()->toDateString(),
        'attendance_status' => 'hadir',
    ];
    unset($payload[$field]);

    $this->actingAs($kader)
        ->put(route('kader.visits.update', [$child, $visit]), $payload)
        ->assertSessionHasErrors($field);
})->with('required visit fields');

it('rejects invalid visit data and schedules from another posyandu on store and update', function (string $field, string $value) {
    $posyanduA = Posyandu::factory()->create();
    $posyanduB = Posyandu::factory()->create();
    $kader = User::factory()->kader($posyanduA)->create();
    $child = Child::factory()->create([
        'posyandu_id' => $posyanduA->id,
        'birth_date' => today()->subYear()->toDateString(),
    ]);
    $visit = PosyanduVisit::factory()->create([
        'child_id' => $child->id,
        'kader_id' => $kader->id,
    ]);
    $otherSchedule = PosyanduSchedule::factory()->create(['posyandu_id' => $posyanduB->id]);
    $payload = [
        'visited_at' => today()->toDateString(),
        'attendance_status' => 'hadir',
        $field => $value === 'foreign_schedule' ? $otherSchedule->id : $value,
    ];

    $this->actingAs($kader)
        ->post(route('kader.visits.store', $child), $payload)
        ->assertSessionHasErrors($field);

    $this->actingAs($kader)
        ->put(route('kader.visits.update', [$child, $visit]), $payload)
        ->assertSessionHasErrors($field);
})->with([
    'future date' => ['visited_at', '2999-01-01'],
    'unknown attendance' => ['attendance_status', 'not_present'],
    'schedule from another posyandu' => ['posyandu_schedule_id', 'foreign_schedule'],
]);

it('shows attendance for the selected schedule date without mixing other dates or posyandu data', function () {
    $posyandu = Posyandu::factory()->create();
    $otherPosyandu = Posyandu::factory()->create();
    $kader = User::factory()->kader($posyandu)->create();
    $child = Child::factory()->create(['posyandu_id' => $posyandu->id]);
    $otherChild = Child::factory()->create(['posyandu_id' => $otherPosyandu->id]);
    $schedule = PosyanduSchedule::factory()->create([
        'posyandu_id' => $posyandu->id,
        'scheduled_date' => today()->toDateString(),
    ]);
    $otherSchedule = PosyanduSchedule::factory()->create(['posyandu_id' => $otherPosyandu->id]);

    $todayVisit = PosyanduVisit::factory()->create([
        'child_id' => $child->id,
        'kader_id' => $kader->id,
        'posyandu_schedule_id' => $schedule->id,
        'visited_at' => today()->toDateString(),
        'attendance_status' => 'hadir',
    ]);
    PosyanduVisit::factory()->create([
        'child_id' => $child->id,
        'kader_id' => $kader->id,
        'posyandu_schedule_id' => $schedule->id,
        'visited_at' => today()->subDay()->toDateString(),
    ]);
    PosyanduVisit::factory()->create([
        'child_id' => $otherChild->id,
        'kader_id' => User::factory()->kader($otherPosyandu)->create()->id,
        'posyandu_schedule_id' => $otherSchedule->id,
        'visited_at' => today()->toDateString(),
    ]);

    $this->actingAs($kader)
        ->get(route('kader.schedules.visits', ['posyandu_schedule_id' => $schedule->id]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Kader/HasilKunjungan')
            ->where('filters.date', today()->toDateString())
            ->where('filters.posyandu_schedule_id', $schedule->id)
            ->where('summary.total_registered', 1)
            ->where('summary.present', 1)
            ->where('summary.absent', 0)
            ->has('visits.data', 1)
            ->where('visits.data.0.id', $todayVisit->id)
        );
});
