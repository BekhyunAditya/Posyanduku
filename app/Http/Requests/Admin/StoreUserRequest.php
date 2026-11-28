<?php

namespace App\Http\Requests\Admin;

use App\Enums\UserRole;
use App\Http\Requests\Concerns\HasIndonesianValidationMessages;
use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class StoreUserRequest extends FormRequest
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
        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255', Rule::unique(User::class)],
            'password' => ['required', 'string', Password::defaults()],
            'role' => ['required', Rule::enum(UserRole::class)],
            'phone' => ['nullable', 'string', 'max:30'],
            'posyandu_id' => [
                Rule::when(
                    $this->input('role') === UserRole::Kader->value,
                    ['required', 'integer', Rule::exists('posyandus', 'id')->where('is_active', true)],
                    ['nullable', 'integer', Rule::exists('posyandus', 'id')->where('is_active', true)],
                ),
            ],
            'is_active' => ['sometimes', 'boolean'],
            'verify_kader' => ['sometimes', 'boolean'],
        ];
    }
}
