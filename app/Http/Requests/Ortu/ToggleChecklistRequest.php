<?php

namespace App\Http\Requests\Ortu;

use App\Models\Child;
use App\Models\PosyanduSchedule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ToggleChecklistRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();

        if ($user === null || ! $user->isOrangTua()) {
            return false;
        }

        if (! $this->filled('child_id')) {
            return true;
        }

        $child = $this->filled('child_id')
            ? Child::query()->find($this->integer('child_id'))
            : null;

        if ($child === null) {
            return true;
        }

        if (! $user->can('view', $child)) {
            return false;
        }

        if ($this->filled('posyandu_schedule_id')) {
            $schedule = PosyanduSchedule::query()->find($this->integer('posyandu_schedule_id'));

            if ($schedule === null) {
                return true;
            }

            if (! $user->can('view', $schedule)) {
                return false;
            }
        }

        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $child = $this->filled('child_id')
            ? Child::query()->find($this->integer('child_id'))
            : null;

        $scheduleRule = Rule::exists('posyandu_schedules', 'id')
            ->where('is_published', true)
            ->where('posyandu_id', $child?->posyandu_id);

        return [
            'child_id' => [
                'required',
                'integer',
                Rule::exists('children', 'id')->where('parent_id', $this->user()?->id),
            ],
            'posyandu_schedule_id' => ['nullable', 'integer', $scheduleRule],
            'checklist_template_id' => [
                'required',
                'integer',
                Rule::exists('checklist_templates', 'id')->where('is_active', true),
            ],
            'is_completed' => ['required', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'required' => 'Kolom :attribute wajib diisi.',
            'integer' => 'Kolom :attribute harus berupa angka bulat.',
            'exists' => 'Data :attribute tidak ditemukan atau tidak sesuai dengan anak yang dipilih.',
            'boolean' => 'Kolom :attribute harus bernilai ya atau tidak.',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'child_id' => 'anak',
            'posyandu_schedule_id' => 'jadwal posyandu',
            'checklist_template_id' => 'langkah checklist',
            'is_completed' => 'status checklist',
        ];
    }
}
