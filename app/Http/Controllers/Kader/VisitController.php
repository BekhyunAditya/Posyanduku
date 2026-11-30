<?php

namespace App\Http\Controllers\Kader;

use App\Enums\Gender;
use App\Http\Controllers\Controller;
use App\Http\Requests\Kader\StorePosyanduVisitRequest;
use App\Http\Requests\Kader\UpdatePosyanduVisitRequest;
use App\Models\Child;
use App\Models\PosyanduSchedule;
use App\Models\PosyanduVisit;
use App\Services\AuditLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class VisitController extends Controller
{
    public function index(Request $request, AuditLogger $auditLogger): Response
    {
        Gate::authorize('viewAny', PosyanduVisit::class);

        $kader = $request->user();
        $scheduleId = $request->integer('posyandu_schedule_id') ?: null;
        $attendance = $request->string('attendance_status')->toString();

        $visits = PosyanduVisit::query()
            ->with([
                'child:id,name,nickname,birth_date,gender,parent_id',
                'child.parent:id,name',
                'schedule:id,title,scheduled_date',
                'kader:id,name',
            ])
            ->whereHas('child', fn ($query) => $query->where('posyandu_id', $kader->posyandu_id))
            ->when($scheduleId !== null, fn ($query) => $query->where('posyandu_schedule_id', $scheduleId))
            ->when($attendance !== '', fn ($query) => $query->where('attendance_status', $attendance))
            ->orderByDesc('visited_at')
            ->orderByDesc('id')
            ->paginate(8)
            ->withQueryString();

        $visits->getCollection()
            ->pluck('child_id')
            ->unique()
            ->each(fn (int $childId) => $auditLogger->recordChildAccess($kader, $childId, 'kader.visits.index'));

        [$children, $stats] = $this->childListForPosyandu($kader->posyandu_id);

        $schedules = PosyanduSchedule::query()
            ->where('posyandu_id', $kader->posyandu_id)
            ->orderByDesc('scheduled_date')
            ->limit(12)
            ->get(['id', 'title', 'scheduled_date']);

        return Inertia::render('Kader/PelayananVerifikasi', [
            'visits' => $visits,
            'children' => $children,
            'stats' => $stats,
            'schedules' => $schedules,
            'filters' => [
                'posyandu_schedule_id' => $scheduleId,
                'attendance_status' => $attendance,
            ],
        ]);
    }

    public function followUps(Request $request, AuditLogger $auditLogger): Response
    {
        Gate::authorize('viewAny', PosyanduVisit::class);

        $kader = $request->user();
        $validated = $request->validate([
            'status' => ['nullable', Rule::in(['open', 'resolved'])],
        ]);
        $status = $validated['status'] ?? 'open';

        $baseQuery = PosyanduVisit::query()
            ->where('needs_follow_up', true)
            ->whereHas('child', fn ($query) => $query->where('posyandu_id', $kader->posyandu_id));

        $followUps = (clone $baseQuery)
            ->with([
                'child:id,name,nickname,birth_date,parent_id',
                'child.parent:id,name,phone',
                'schedule:id,title,scheduled_date',
                'kader:id,name',
            ])
            ->when($status === 'open', fn ($query) => $query->whereNull('follow_up_resolved_at'))
            ->when($status === 'resolved', fn ($query) => $query->whereNotNull('follow_up_resolved_at'))
            ->orderByDesc('visited_at')
            ->paginate(8)
            ->withQueryString();

        $followUps->getCollection()
            ->pluck('child_id')
            ->unique()
            ->each(fn (int $childId) => $auditLogger->recordChildAccess($kader, $childId, 'kader.follow-ups.index'));

        [$children, $stats] = $this->childListForPosyandu($kader->posyandu_id);

        return Inertia::render('Kader/TindakLanjut', [
            'followUps' => $followUps,
            'children' => $children,
            'stats' => $stats,
            'summary' => [
                'open_count' => (clone $baseQuery)->whereNull('follow_up_resolved_at')->count(),
                'resolved_count' => (clone $baseQuery)->whereNotNull('follow_up_resolved_at')->count(),
            ],
            'filters' => [
                'status' => $status,
            ],
        ]);
    }

    public function createFollowUp(Request $request): Response
    {
        Gate::authorize('create', PosyanduVisit::class);
        [$children] = $this->childListForPosyandu((int) $request->user()->posyandu_id);

        return Inertia::render('Kader/TambahTindakLanjut', [
            'children' => $children,
            'schedules' => PosyanduSchedule::query()
                ->where('posyandu_id', $request->user()->posyandu_id)
                ->whereDate('scheduled_date', '<=', today())
                ->orderByDesc('scheduled_date')
                ->limit(20)
                ->get(['id', 'title', 'scheduled_date']),
            'kaderName' => $request->user()->name,
        ]);
    }

    public function showFollowUp(PosyanduVisit $visit, AuditLogger $auditLogger): Response
    {
        Gate::authorize('view', $visit);
        abort_unless($visit->needs_follow_up, 404);

        $visit->load([
            'child:id,name,nickname,birth_date,parent_id',
            'child.parent:id,name',
            'schedule:id,title,scheduled_date',
            'kader:id,name',
        ]);
        $auditLogger->recordChildAccess(request()->user(), (int) $visit->child_id, 'kader.follow-ups.show');

        return Inertia::render('Kader/DetailTindakLanjut', [
            'visit' => $visit,
            'ageLabel' => $visit->child->ageLabel(),
        ]);
    }

    public function scheduleVisits(Request $request, AuditLogger $auditLogger): Response
    {
        Gate::authorize('viewAny', PosyanduVisit::class);

        $kader = $request->user();
        $scheduleId = $request->integer('posyandu_schedule_id') ?: null;
        $validated = $request->validate([
            'date' => ['nullable', 'date_format:Y-m-d'],
        ]);
        $scheduleDate = $scheduleId === null
            ? null
            : PosyanduSchedule::query()
                ->where('posyandu_id', $kader->posyandu_id)
                ->whereKey($scheduleId)
                ->value('scheduled_date');
        $scheduleDate = $scheduleDate === null ? null : substr((string) $scheduleDate, 0, 10);
        $visitDate = $validated['date'] ?? $scheduleDate ?? today()->toDateString();
        $baseQuery = PosyanduVisit::query()
            ->whereHas('child', fn ($query) => $query->active()->where('posyandu_id', $kader->posyandu_id))
            ->when($scheduleId !== null, fn ($query) => $query->where('posyandu_schedule_id', $scheduleId))
            ->when($visitDate !== null, fn ($query) => $query->whereDate('visited_at', $visitDate));

        $visits = (clone $baseQuery)
            ->with(['child:id,name,nickname,parent_id', 'child.parent:id,name', 'kader:id,name', 'schedule:id,title'])
            ->orderByDesc('visited_at')
            ->paginate(10)
            ->withQueryString();

        $visits->getCollection()
            ->pluck('child_id')
            ->unique()
            ->each(fn (int $childId) => $auditLogger->recordChildAccess($kader, $childId, 'kader.schedules.visits'));

        $totalRegistered = Child::query()
            ->active()
            ->where('posyandu_id', $kader->posyandu_id)
            ->count();
        $totalPresent = (clone $baseQuery)->where('attendance_status', 'hadir')->distinct('child_id')->count('child_id');
        $totalAbsent = (clone $baseQuery)->whereIn('attendance_status', ['izin', 'tidak_hadir'])->distinct('child_id')->count('child_id');

        return Inertia::render('Kader/HasilKunjungan', [
            'visits' => $visits,
            'summary' => [
                'total_registered' => $totalRegistered,
                'present' => $totalPresent,
                'absent' => $totalAbsent,
            ],
            'filters' => [
                'posyandu_schedule_id' => $scheduleId,
                'date' => $visitDate,
            ],
        ]);
    }

    public function store(StorePosyanduVisitRequest $request, Child $child): RedirectResponse
    {
        $validated = $request->validated();
        $needsFollowUp = (bool) ($validated['needs_follow_up'] ?? false);

        $child->visits()->create([
            'posyandu_schedule_id' => $validated['posyandu_schedule_id'] ?? null,
            'kader_id' => $request->user()->id,
            'visited_at' => $validated['visited_at'],
            'attendance_status' => $validated['attendance_status'],
            'services_provided' => $validated['services_provided'] ?? [],
            'service_notes' => $validated['service_notes'] ?? null,
            'needs_follow_up' => $needsFollowUp,
            'follow_up_notes' => $needsFollowUp ? ($validated['follow_up_notes'] ?? null) : null,
            'follow_up_resolved_at' => null,
        ]);

        return redirect()->route($needsFollowUp ? 'kader.follow-ups.index' : 'kader.visits.index')
            ->with('status', 'Kunjungan dan pelayanan posyandu berhasil dicatat.');
    }

    public function update(UpdatePosyanduVisitRequest $request, Child $child, PosyanduVisit $visit): RedirectResponse
    {
        $validated = $request->validated();
        $needsFollowUp = array_key_exists('needs_follow_up', $validated)
            ? (bool) $validated['needs_follow_up']
            : $visit->needs_follow_up;

        $resolvedAt = $visit->follow_up_resolved_at;

        if (! $needsFollowUp) {
            $resolvedAt = null;
        } elseif (array_key_exists('resolve_follow_up', $validated)) {
            $resolvedAt = $validated['resolve_follow_up'] ? ($visit->follow_up_resolved_at ?? now()) : null;
        }

        $visit->update([
            'posyandu_schedule_id' => $validated['posyandu_schedule_id'] ?? $visit->posyandu_schedule_id,
            'visited_at' => $validated['visited_at'],
            'attendance_status' => $validated['attendance_status'],
            'services_provided' => $validated['services_provided'] ?? [],
            'service_notes' => $validated['service_notes'] ?? null,
            'needs_follow_up' => $needsFollowUp,
            'follow_up_notes' => $needsFollowUp ? ($validated['follow_up_notes'] ?? $visit->follow_up_notes) : null,
            'follow_up_resolved_at' => $resolvedAt,
        ]);

        return redirect()->route('kader.children.show', $child)
            ->with('status', 'Catatan kunjungan posyandu berhasil diperbarui.');
    }

    public function destroy(Child $child, PosyanduVisit $visit): RedirectResponse
    {
        Gate::authorize('delete', $visit);

        $visit->delete();

        return redirect()->route('kader.children.show', $child)
            ->with('status', 'Catatan kunjungan posyandu berhasil dihapus.');
    }

    private function childListForPosyandu(int $posyanduId): array
    {
        $query = Child::query()
            ->active()
            ->where('posyandu_id', $posyanduId);
        $stats = [
            'total' => (clone $query)->count(),
            'male' => (clone $query)->where('gender', Gender::Male)->count(),
            'female' => (clone $query)->where('gender', Gender::Female)->count(),
        ];
        $children = (clone $query)
            ->with(['parent:id,name', 'latestMeasurement'])
            ->orderBy('name')
            ->get(['id', 'name', 'nickname', 'birth_date', 'gender', 'parent_id'])
            ->map(fn (Child $child): array => [
                'id' => $child->id,
                'name' => $child->name,
                'nickname' => $child->nickname,
                'birth_date' => $child->birth_date->toDateString(),
                'age_months' => $child->ageInMonths(),
                'age_label' => $child->ageLabel(),
                'gender' => $child->gender->value,
                'gender_label' => $child->gender->label(),
                'parent' => $child->parent?->only(['id', 'name']),
                'latest_measurement' => $child->latestMeasurement,
            ])
            ->all();

        return [$children, $stats];
    }
}
