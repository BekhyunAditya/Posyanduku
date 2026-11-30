<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\Concerns\HasIndonesianValidationMessages;
use App\Models\SystemSetting;
use Illuminate\Foundation\Http\FormRequest;

class UpdateSystemSettingsRequest extends FormRequest
{
    use HasIndonesianValidationMessages;

    public function authorize(): bool
    {
        return (bool) ($this->user()?->is_active && $this->user()->isAdmin());
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $rules = [
            'settings' => ['required', 'array', 'min:1'],
            'settings.*.key' => ['required', 'string', 'exists:system_settings,key'],
            'settings.*.value' => ['nullable'],
        ];

        foreach ((array) $this->input('settings', []) as $index => $item) {
            if (! is_array($item) || ! is_string($item['key'] ?? null)) {
                continue;
            }

            $setting = SystemSetting::query()->where('key', $item['key'])->first();

            if ($setting === null) {
                continue;
            }

            $rules["settings.{$index}.value"] = match ($setting->type) {
                'boolean' => [
                    'nullable',
                    function (string $attribute, mixed $value, \Closure $fail): void {
                        $validValues = ['0', '1', 'true', 'false', 'on', 'off', 'yes', 'no'];
                        $isValid = is_bool($value)
                            || (is_int($value) && in_array($value, [0, 1], true))
                            || (is_string($value) && in_array(strtolower(trim($value)), $validValues, true));

                        if (! $isValid) {
                            $fail('Nilai pengaturan harus berupa ya atau tidak.');
                        }
                    },
                ],
                'integer' => ['nullable', 'integer'],
                'json' => [
                    'nullable',
                    function (string $attribute, mixed $value, \Closure $fail): void {
                        if (is_array($value)) {
                            return;
                        }

                        if (! is_string($value)) {
                            $fail('Nilai pengaturan harus berupa JSON yang valid.');

                            return;
                        }

                        json_decode($value);

                        if (json_last_error() !== JSON_ERROR_NONE) {
                            $fail('Nilai pengaturan harus berupa JSON yang valid.');
                        }
                    },
                ],
                default => ['nullable', 'string'],
            };
        }

        return $rules;
    }
}
