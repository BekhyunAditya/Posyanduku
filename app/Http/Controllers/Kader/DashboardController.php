<?php

namespace App\Http\Controllers\Kader;

use App\Http\Controllers\Controller;
use App\Models\Child;
use App\Models\GrowthMeasurement;
use App\Models\PosyanduSchedule;
use App\Models\PosyanduVisit;
use App\Services\AuditLogger;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request, AuditLogger $auditLogger): Response
    {
        $kader = $request->user()->load('posyandu:id,name,code,address,routine_schedule');
        $posyanduId = $kader->posyandu_id;
        $monthStart = now()->startOfMonth()->toDateString();
        $monthEnd = now()->endOfMonth()->toDateString();

        $totalChildren = Child::query()
            ->active()
            ->where('posyandu_id', $posyanduId)
            ->count();

        $measuredThisMonth = GrowthMeasurement::query()
            ->whereDate('measured_at', '>=', $monthStart)
            ->whereDate('measured_at', '<=', $monthEnd)
            ->whereHas('child', fn ($query) => $query->active()->where('posyandu_id', $posyanduId))
            ->distinct('child_id')
            ->count('child_id');

        $visitsThisMonth = PosyanduVisit::query()
            ->whereDate('visited_at', '>=', $monthStart)
            ->whereDate('visited_at', '<=', $monthEnd)
            ->where('attendance_status', 'hadir')
            ->whereHas('child', fn ($query) => $query->active()->where('posyandu_id', $posyanduId))
            ->count();

        $openFollowUpsQuery = PosyanduVisit::query()
            ->openFollowUp()
            ->whereHas('child', fn ($query) => $query->active()->where('posyandu_id', $posyanduId));

        $openFollowUpsCount = (clone $openFollowUpsQuery)->count();

        $openFollowUps = (clone $openFollowUpsQuery)
            ->with(['child:id,name,nickname,parent_id,birth_date', 'child.parent:id,name,phone'])
            ->orderByDesc('visited_at')
            ->limit(5)
            ->get();

        $upcomingSchedules = PosyanduSchedule::query()
            ->upcoming()
            ->where('posyandu_id', $posyanduId)
            ->limit(4)
            ->get();

        $recentVisits = PosyanduVisit::query()
            ->with(['child:id,name,nickname', 'schedule:id,title'])
            ->whereHas('child', fn ($query) => $query->active()->where('posyandu_id', $posyanduId))
            ->orderByDesc('visited_at')
            ->limit(5)
            ->get();

        $recentChildren = Child::query()
            ->active()
            ->with(['parent:id,name', 'latestMeasurement'])
            ->where('posyandu_id', $posyanduId)
            ->latest()
            ->limit(5)
            ->get()
            ->map(fn (Child $child): array => [
                'id' => $child->id,
                'name' => $child->name,
                'nickname' => $child->nickname,
                'age_months' => $child->ageInMonths(),
                'age_label' => $child->ageLabel(),
                'gender' => $child->gender->value,
                'parent_name' => $child->parent?->name,
                'latest_measurement' => $child->latestMeasurement,
            ])
            ->all();

        $windowStart = Carbon::now()->startOfMonth()->subMonths(11);
        $windowEnd = Carbon::now()->endOfMonth();

        $childCreatedDates = Child::query()
            ->active()
            ->where('posyandu_id', $posyanduId)
            ->whereDate('created_at', '<=', $windowEnd->toDateString())
            ->pluck('created_at')
            ->map(fn ($createdAt): string => Carbon::parse($createdAt)->toDateString())
            ->all();

        $visitsByMonth = PosyanduVisit::query()
            ->whereDate('visited_at', '>=', $windowStart->toDateString())
            ->whereDate('visited_at', '<=', $windowEnd->toDateString())
            ->whereHas('child', fn ($query) => $query->active()->where('posyandu_id', $posyanduId))
            ->get(['child_id', 'visited_at', 'attendance_status', 'needs_follow_up', 'follow_up_resolved_at'])
            ->groupBy(fn (PosyanduVisit $visit): string => $visit->visited_at->format('Y-m'));

        $monthlyVisits = [];
        $monthlyStats = [];

        foreach (range(11, 0) as $monthsAgo) {
            $month = Carbon::now()->startOfMonth()->subMonths($monthsAgo);
            $monthKey = $month->format('Y-m');
            $monthEndDate = $month->copy()->endOfMonth()->toDateString();
            $monthVisits = $visitsByMonth->get($monthKey, collect());
            $presentVisits = $monthVisits->where('attendance_status', 'hadir');

            $monthlyVisits[] = [
                'month' => $monthKey,
                'total' => $presentVisits->count(),
            ];

            $monthlyStats[] = [
                'month' => $monthKey,
                'total_children' => count(array_filter(
                    $childCreatedDates,
                    static fn (string $createdDate): bool => $createdDate <= $monthEndDate
                )),
                'visited_children' => $presentVisits->pluck('child_id')->unique()->count(),
                'follow_ups' => $monthVisits
                    ->filter(static fn (PosyanduVisit $visit): bool => (bool) $visit->needs_follow_up && $visit->follow_up_resolved_at === null)
                    ->count(),
                'service_records' => $monthVisits->count(),
            ];
        }

        collect($openFollowUps->pluck('child_id'))
            ->merge($recentVisits->pluck('child_id'))
            ->merge(collect($recentChildren)->pluck('id'))
            ->unique()
            ->each(fn (int $childId) => $auditLogger->recordChildAccess($kader, $childId, 'kader.dashboard'));

        $openFollowUps->each(
            fn (PosyanduVisit $visit) => $visit->child?->setAttribute('age_label', $visit->child->ageLabel())
        );

        return Inertia::render('Kader/DashboardKader', [
            'posyandu' => $kader->posyandu?->only(['id', 'name', 'code', 'address', 'routine_schedule']),
            'summary' => [
                'total_children' => $totalChildren,
                'measured_this_month' => $measuredThisMonth,
                'visits_this_month' => $visitsThisMonth,
                'open_follow_ups_count' => $openFollowUpsCount,
            ],
            'nextSchedule' => $upcomingSchedules->first(),
            'upcomingSchedules' => $upcomingSchedules,
            'monthlyVisits' => $monthlyVisits,
            'monthlyStats' => $monthlyStats,
            'openFollowUps' => $openFollowUps,
            'recentVisits' => $recentVisits,
            'recentChildren' => $recentChildren,
        ]);
    }
}
