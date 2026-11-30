<?php

namespace App\Services;

use App\Models\AturanPanduan;

class PersonalGuidanceService
{
    /**
     * Resolve only supported, explicitly coded triggers. Rule records cannot
     * execute arbitrary expressions or produce an automated diagnosis.
     *
     * @param  array<string, mixed>|null  $comparison
     * @return array<string, mixed>|null
     */
    public function forComparison(?array $comparison): ?array
    {
        if (
            $comparison === null
            || ($comparison['needs_attention_note'] ?? false) !== true
            || ($comparison['latest'] ?? null) === null
            || ($comparison['previous'] ?? null) === null
        ) {
            return null;
        }

        $rule = AturanPanduan::query()
            ->where('code', 'weight_not_increased')
            ->where('trigger_key', 'weight_not_increased')
            ->where('is_active', true)
            ->first();

        if ($rule === null) {
            return null;
        }

        $steps = array_values(array_filter($rule->steps ?? [], 'is_string'));
        $displayMessage = $rule->message;

        if ($steps !== []) {
            $displayMessage .= ' Langkah: '.implode(' ', $steps);
        }

        return [
            'code' => $rule->code,
            'title' => $rule->title,
            'message' => $rule->message,
            'steps' => $steps,
            'display_message' => $displayMessage,
            'disclaimer' => 'Panduan ini membantu pemantauan dan bukan diagnosis medis.',
        ];
    }
}
