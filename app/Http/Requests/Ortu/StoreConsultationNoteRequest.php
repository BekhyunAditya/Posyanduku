<?php

namespace App\Http\Requests\Ortu;

use App\Models\Child;
use App\Models\ConsultationNote;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreConsultationNoteRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();

        if ($user === null) {
            return false;
        }

        $child = $this->filled('child_id')
            ? Child::query()->find($this->integer('child_id'))
            : null;

        return $user->can('create', [ConsultationNote::class, $child]);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $child = $this->filled('child_id')
            ? Child::query()
                ->where('parent_id', $this->user()?->id)
                ->find($this->integer('child_id'))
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
            'title' => ['nullable', 'string', 'max:255'],
            'eating_pattern_notes' => ['nullable', 'string', 'max:2000'],
            'questions' => ['required', 'string', 'max:2000'],
            'follow_up_plan' => ['nullable', 'string', 'max:2000'],
            'noted_at' => ['nullable', 'date', 'before_or_equal:today'],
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
            'string' => 'Kolom :attribute harus berupa teks.',
            'max' => 'Kolom :attribute tidak boleh lebih dari :max karakter.',
            'date' => 'Kolom :attribute harus berupa tanggal yang valid.',
            'before_or_equal' => 'Tanggal catatan tidak boleh melebihi hari ini.',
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
            'title' => 'judul catatan',
            'eating_pattern_notes' => 'catatan pola makan',
            'questions' => 'pertanyaan konsultasi',
            'follow_up_plan' => 'rencana tindak lanjut',
            'noted_at' => 'tanggal catatan',
        ];
    }
}
