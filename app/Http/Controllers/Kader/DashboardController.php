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

        $monthlyVisits = collect(range(11, 0))
            ->map(function (int $monthsAgo) use ($posyanduId): array {
                $month = Carbon::now()->startOfMonth()->subMonths($monthsAgo);
                $start = $month->toDateString();
                $end = $month->copy()->endOfMonth()->toDateString();

                return [
                    'month' => $month->format('Y-m'),
                    'total' => PosyanduVisit::query()
                        ->whereDate('visited_at', '>=', $start)
                        ->whereDate('visited_at', '<=', $end)
                        ->where('attendance_status', 'hadir')
                        ->whereHas('child', fn ($query) => $query->active()->where('posyandu_id', $posyanduId))
                        ->count(),
                ];
            })
            ->values()
            ->all();

        $monthlyStats = collect(range(11, 0))
            ->map(function (int $monthsAgo) use ($posyanduId): array {
                $month = Carbon::now()->startOfMonth()->subMonths($monthsAgo);
                $start = $month->toDateString();
                $end = $month->copy()->endOfMonth()->toDateString();

                $visits = PosyanduVisit::query()
                    ->whereDate('visited_at', '>=', $start)
                    ->whereDate('visited_at', '<=', $end)
                    ->whereHas('child', fn ($query) => $query->active()->where('posyandu_id', $posyanduId));

                return [
                    'month' => $month->format('Y-m'),
                    'total_children' => Child::query()
                        ->active()
                        ->where('posyandu_id', $posyanduId)
                        ->whereDate('created_at', '<=', $end)
                        ->count(),
                    'visited_children' => (clone $visits)
                        ->where('attendance_status', 'hadir')
                        ->distinct('child_id')
                        ->count('child_id'),
                    'follow_ups' => (clone $visits)
                        ->where('needs_follow_up', true)
                        ->whereNull('follow_up_resolved_at')
                        ->count(),
                    'service_records' => (clone $visits)->count(),
                ];
            })
            ->values()
            ->all();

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
