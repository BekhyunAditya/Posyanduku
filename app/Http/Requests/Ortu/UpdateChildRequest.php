<?php

namespace App\Http\Requests\Ortu;

use App\Enums\Gender;
use App\Models\Child;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateChildRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var Child|null $child */
        $child = $this->route('child');

        return $child !== null && ($this->user()?->can('update', $child) ?? false);
    }

    protected function prepareForValidation(): void
    {
        $gender = $this->input('gender');

        if (is_string($gender)) {
            $normalized = match (mb_strtolower(trim($gender))) {
                'laki-laki', 'l' => Gender::Male->value,
                'perempuan', 'p' => Gender::Female->value,
                default => $gender,
            };

            $this->merge(['gender' => $normalized]);
        }

        if ($this->filled('posyandu_code')) {
            $this->merge([
                'posyandu_code' => strtoupper(trim((string) $this->input('posyandu_code'))),
            ]);
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $posyanduCodeRule = Rule::exists('posyandus', 'code')->where('is_active', true);

        if ($this->filled('posyandu_id')) {
            $posyanduCodeRule->where('id', $this->input('posyandu_id'));
        }

        return [
            'name' => ['required', 'string', 'max:255'],
            'nickname' => ['nullable', 'string', 'max:100'],
            'nik' => ['nullable', 'string', 'max:32'],
            'birth_date' => ['required', 'date', 'before_or_equal:today', 'after_or_equal:'.now()->subYears(6)->toDateString()],
            'gender' => ['required', Rule::enum(Gender::class)],
            'posyandu_id' => ['nullable', 'integer', Rule::exists('posyandus', 'id')->where('is_active', true)],
            'posyandu_code' => ['nullable', 'string', 'max:50', $posyanduCodeRule],
            'birth_weight_kg' => ['nullable', 'numeric', 'between:0.5,8.0'],
            'birth_height_cm' => ['nullable', 'numeric', 'between:25,70'],
            'blood_type' => ['nullable', 'string', Rule::in(['A', 'B', 'AB', 'O'])],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'required' => 'Kolom :attribute wajib diisi.',
            'string' => 'Kolom :attribute harus berupa teks.',
            'max' => 'Kolom :attribute tidak boleh lebih dari :max karakter.',
            'date' => 'Kolom :attribute harus berupa tanggal yang valid.',
            'before_or_equal' => 'Kolom :attribute tidak boleh melebihi hari ini.',
            'after_or_equal' => 'Kolom :attribute berada di luar rentang yang diizinkan.',
            'enum' => 'Pilihan pada kolom :attribute tidak valid.',
            'integer' => 'Kolom :attribute harus berupa angka bulat.',
            'exists' => 'Pilihan pada kolom :attribute tidak ditemukan, tidak aktif, atau tidak sesuai.',
            'numeric' => 'Kolom :attribute harus berupa angka.',
            'between' => 'Kolom :attribute harus berada antara :min dan :max.',
            'in' => 'Pilihan pada kolom :attribute tidak valid.',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'name' => 'nama anak',
            'nickname' => 'nama panggilan',
            'nik' => 'NIK',
            'birth_date' => 'tanggal lahir',
            'gender' => 'jenis kelamin',
            'posyandu_id' => 'posyandu',
            'posyandu_code' => 'kode posyandu',
            'birth_weight_kg' => 'berat lahir',
            'birth_height_cm' => 'panjang lahir',
            'blood_type' => 'golongan darah',
            'notes' => 'catatan',
        ];
    }
}
