<?php

namespace App\Services;

use App\Enums\UserRole;
use App\Models\AuditLog;
use App\Models\Child;
use App\Models\ChildChecklistProgress;
use App\Models\ChildImmunization;
use App\Models\ConsultationNote;
use App\Models\GrowthMeasurement;
use App\Models\PosyanduVisit;
use App\Models\User;
use BackedEnum;
use DateTimeInterface;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Auth;

class AuditLogger
{
    /**
     * Only these fields may have values copied into the audit trail.
     * Health details, identifiers, names, contact information and free-text notes are omitted.
     *
     * @var list<string>
     */
    private const SAFE_VALUE_FIELDS = [
        'is_active',
        'posyandu_id',
        'kader_id',
        'recorded_by',
        'posyandu_schedule_id',
        'checklist_template_id',
        'user_id',
    ];

    public function recordModelChange(Model $model, string $event): void
    {
        $actor = Auth::user();

        if (! $actor instanceof User || ! $this->isChildDataModel($model)) {
            return;
        }

        $changedFields = $this->changedFields($model, $event);

        if ($event === 'updated' && $changedFields === []) {
            return;
        }

        $previous = $model->getPrevious();
        $current = $model->getAttributes();

        AuditLog::query()->create([
            'actor_user_id' => $actor->id,
            'actor_role' => $this->roleValue($actor),
            'event' => $event,
            'subject_type' => $model->getMorphClass(),
            'subject_id' => $model->getKey(),
            'child_id' => $this->childId($model),
            'context' => 'model',
            'changed_fields' => $changedFields,
            'old_values' => $this->safeValues($previous, $changedFields),
            'new_values' => $this->safeValues($current, $changedFields),
            'ip_address' => $this->requestIp(),
            'created_at' => now(),
        ]);
    }

    public function recordChildAccess(User $actor, int $childId, string $context): void
    {
        AuditLog::query()->create([
            'actor_user_id' => $actor->id,
            'actor_role' => $this->roleValue($actor),
            'event' => 'accessed',
            'subject_type' => (new Child)->getMorphClass(),
            'subject_id' => $childId,
            'child_id' => $childId,
            'context' => $context,
            'changed_fields' => [],
            'old_values' => [],
            'new_values' => [],
            'ip_address' => $this->requestIp(),
            'created_at' => now(),
        ]);
    }

    private function isChildDataModel(Model $model): bool
    {
        return in_array($model::class, [
            Child::class,
            GrowthMeasurement::class,
            ChildImmunization::class,
            PosyanduVisit::class,
            ChildChecklistProgress::class,
            ConsultationNote::class,
        ], true);
    }

    /** @return list<string> */
    private function changedFields(Model $model, string $event): array
    {
        $attributes = match ($event) {
            'created', 'deleted' => $model->getAttributes(),
            default => $model->getChanges(),
        };

        return array_values(array_diff(array_keys($attributes), ['id', 'created_at', 'updated_at']));
    }

    /**
     * @param  array<string, mixed>  $attributes
     * @param  list<string>  $changedFields
     * @return array<string, mixed>
     */
    private function safeValues(array $attributes, array $changedFields): array
    {
        $values = [];

        foreach (array_intersect(self::SAFE_VALUE_FIELDS, $changedFields) as $field) {
            if (array_key_exists($field, $attributes)) {
                $values[$field] = $this->normalizeValue($attributes[$field]);
            }
        }

        return $values;
    }

    private function normalizeValue(mixed $value): mixed
    {
        if ($value instanceof BackedEnum) {
            return $value->value;
        }

        if ($value instanceof DateTimeInterface) {
            return $value->format(DATE_ATOM);
        }

        return is_scalar($value) || $value === null ? $value : null;
    }

    private function childId(Model $model): ?int
    {
        if ($model instanceof Child) {
            return (int) $model->getKey();
        }

        $childId = $model->getAttribute('child_id');

        return $childId === null ? null : (int) $childId;
    }

    private function roleValue(User $actor): ?string
    {
        return $actor->role instanceof UserRole ? $actor->role->value : (string) $actor->role;
    }

    private function requestIp(): ?string
    {
        return request()->ip();
    }
}
