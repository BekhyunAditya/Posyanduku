<?php

namespace App\Http\Requests\Ortu;

use App\Models\ConsultationNote;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateConsultationNoteRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var ConsultationNote|null $note */
        $note = $this->route('consultationNote');

        return $note !== null && ($this->user()?->can('update', $note) ?? false);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        /** @var ConsultationNote|null $note */
        $note = $this->route('consultationNote');
        $scheduleRule = Rule::exists('posyandu_schedules', 'id')
            ->where('is_published', true)
            ->where('posyandu_id', $note?->child?->posyandu_id);

        return [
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
            'posyandu_schedule_id' => 'jadwal posyandu',
            'title' => 'judul catatan',
            'eating_pattern_notes' => 'catatan pola makan',
            'questions' => 'pertanyaan konsultasi',
            'follow_up_plan' => 'rencana tindak lanjut',
            'noted_at' => 'tanggal catatan',
        ];
    }
}
