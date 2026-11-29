<?php

namespace App\Observers;

use App\Models\Child;
use App\Models\ChildChecklistProgress;
use App\Models\ChildImmunization;
use App\Models\ConsultationNote;
use App\Models\GrowthMeasurement;
use App\Models\PosyanduVisit;
use App\Services\AuditLogger;
use Illuminate\Database\Eloquent\Model;

class ChildDataAuditObserver
{
    public function created(Model $model): void
    {
        app(AuditLogger::class)->recordModelChange($model, 'created');
    }

    public function updated(Model $model): void
    {
        app(AuditLogger::class)->recordModelChange($model, 'updated');
    }

    public function deleted(Model $model): void
    {
        app(AuditLogger::class)->recordModelChange($model, 'deleted');
    }

    /** @return list<class-string<Model>> */
    public static function auditedModels(): array
    {
        return [
            Child::class,
            GrowthMeasurement::class,
            ChildImmunization::class,
            PosyanduVisit::class,
            ChildChecklistProgress::class,
            ConsultationNote::class,
        ];
    }
}
