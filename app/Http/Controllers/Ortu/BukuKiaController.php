<?php

namespace App\Http\Controllers\Ortu;

use App\Http\Controllers\Controller;
use App\Models\Child;
use App\Models\GrowthMeasurement;
use App\Models\PosyanduVisit;
use App\Services\ImmunizationTrackerService;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class BukuKiaController extends Controller
{
    public function __construct(
        private readonly ImmunizationTrackerService $immunizationTrackerService,
    ) {}

    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Child::class);

        $children = $request->user()
            ->children()
            ->active()
            ->orderBy('name')
            ->get();

        $requestedChildId = $request->integer('child_id') ?: null;
        $selectedChild = $requestedChildId !== null
            ? $children->firstWhere('id', $requestedChildId)
            : $children->first();

        if ($selectedChild === null && $children->isNotEmpty()) {
            $selectedChild = $children->first();
        }

        if ($selectedChild !== null) {
            Gate::authorize('view', $selectedChild);
        }

        $measurements = $selectedChild !== null
            ? $selectedChild->growthMeasurements()
                ->with('kader:id,name')
                ->reorder()
                ->orderByDesc('measured_at')
                ->orderByDesc('id')
                ->get()
            : collect();

        $immunizationHistory = $selectedChild !== null
            ? $this->immunizationTrackerService->buildSummaryForChild($selectedChild)['history']
            : [];

        $visits = $selectedChild !== null
            ? $selectedChild->visits()
                ->with(['schedule:id,title,scheduled_date', 'kader:id,name'])
                ->get()
            : collect();

        $timeline = $this->buildTimeline($measurements, $immunizationHistory, $visits);
        $latestMeasurement = $measurements->first();

        return Inertia::render('OrangTua/BukuKiaDigital', [
            'selectedChildId' => $selectedChild?->id,
            'selectedChild' => $selectedChild !== null ? [
                'id' => $selectedChild->id,
                'name' => $selectedChild->name,
                'nickname' => $selectedChild->nickname,
            ] : null,
            'timeline' => $timeline,
            'summary' => [
                'latest_measurement' => $latestMeasurement !== null ? [
                    'measured_at' => $latestMeasurement->measured_at->toDateString(),
                    'weight_kg' => (float) $latestMeasurement->weight_kg,
                    'height_cm' => (float) $latestMeasurement->height_cm,
                ] : null,
                'visits_count' => $visits->count(),
                'visit_period_label' => $this->formatVisitPeriod($visits),
            ],
        ]);
    }

    /**
     * @param  Collection<int, GrowthMeasurement>  $measurements
     * @param  array<int, array<string, mixed>>  $immunizationHistory
     * @param  Collection<int, PosyanduVisit>  $visits
     * @return array<int, array{id: string, sort_date: string, tanggal: string, aktivitas: string, catatan: string, status: string}>
     */
    private function buildTimeline(Collection $measurements, array $immunizationHistory, Collection $visits): array
    {
        $items = [];

        foreach ($measurements as $measurement) {
            $items[] = [
                'id' => "measurement-{$measurement->id}",
                'sort_date' => $measurement->measured_at->toDateString(),
                'tanggal' => $this->formatDate($measurement->measured_at->toDateString()),
                'aktivitas' => 'Pengukuran bulanan',
                'catatan' => sprintf(
                    'Berat %s kg · panjang %s cm',
                    number_format((float) $measurement->weight_kg, 1, ',', '.'),
                    number_format((float) $measurement->height_cm, 1, ',', '.')
                ),
                'status' => $measurement->kader?->name
                    ? "Tercatat oleh {$measurement->kader->name}"
                    : 'Tercatat oleh kader',
            ];
        }

        foreach ($immunizationHistory as $record) {
            $notes = array_filter([$record['location'] ?? null, $record['notes'] ?? null]);
            $items[] = [
                'id' => 'immunization-'.$record['record_id'],
                'sort_date' => $record['administered_at'] ?? '',
                'tanggal' => $this->formatDate($record['administered_at'] ?? null),
                'aktivitas' => $record['name'],
                'catatan' => $notes !== [] ? implode(' · ', $notes) : ($record['code'] ?? 'Imunisasi tercatat'),
                'status' => $record['verification_label'],
            ];
        }

        foreach ($visits as $visit) {
            $services = is_array($visit->services_provided)
                ? implode(', ', array_filter($visit->services_provided))
                : '';
            $items[] = [
                'id' => "visit-{$visit->id}",
                'sort_date' => $visit->visited_at->toDateString(),
                'tanggal' => $this->formatDate($visit->visited_at->toDateString()),
                'aktivitas' => $visit->schedule?->title ?? 'Kunjungan Posyandu',
                'catatan' => $visit->service_notes ?: ($services ?: 'Kunjungan tercatat.'),
                'status' => $visit->needs_follow_up
                    ? 'Perlu tindak lanjut'
                    : ($visit->kader?->name ? "Tercatat oleh {$visit->kader->name}" : 'Tercatat oleh kader'),
            ];
        }

        return collect($items)
            ->sortByDesc('sort_date')
            ->values()
            ->map(fn (array $item): array => collect($item)->except('sort_date')->all())
            ->all();
    }

    private function formatDate(?string $value): string
    {
        if ($value === null || $value === '') {
            return 'Tanggal belum tersedia';
        }

        [$year, $month, $day] = array_map('intval', explode('-', substr($value, 0, 10)));
        $months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

        return sprintf('%d %s %d', $day, $months[$month - 1], $year);
    }

    /** @param Collection<int, PosyanduVisit> $visits */
    private function formatVisitPeriod(Collection $visits): string
    {
        if ($visits->isEmpty()) {
            return 'Belum ada kunjungan';
        }

        $dates = $visits->pluck('visited_at')->sortBy(fn ($date) => $date->timestamp)->values();
        $first = $dates->first();
        $last = $dates->last();
        $months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
        $start = $months[$first->month - 1];
        $end = $months[$last->month - 1];

        if ($first->year === $last->year) {
            return $first->month === $last->month
                ? "{$start} {$first->year}"
                : "{$start}-{$end} {$last->year}";
        }

        return "{$start} {$first->year}-{$end} {$last->year}";
    }
}
