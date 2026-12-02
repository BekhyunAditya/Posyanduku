<?php

use App\Models\User;

test('registration screen can be rendered', function () {
    $response = $this->get('/daftar');

    $response->assertStatus(200);
});

test('new users can register', function () {
    $response = $this->post('/daftar', [
        'name' => 'Test User',
        'email' => 'test@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
        'privacy_accepted' => true,
    ]);

    $this->assertAuthenticated();
    $response->assertRedirect(route('dashboard', absolute: false));

    expect(User::query()->where('email', 'test@example.com')->firstOrFail()->privacy_accepted_at)
        ->not->toBeNull();
});

test('registration requires privacy consent', function () {
    $response = $this->post('/daftar', [
        'name' => 'Test User',
        'email' => 'test@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
        'privacy_accepted' => false,
    ]);

    $response->assertSessionHasErrors('privacy_accepted');
    $this->assertDatabaseMissing('users', ['email' => 'test@example.com']);
});

test('registration saves optional phone number', function () {
    $this->post('/daftar', [
        'name' => 'Ibu Rina',
        'phone' => '081234567890',
        'email' => 'rina@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
        'privacy_accepted' => true,
    ])->assertRedirect(route('dashboard', absolute: false));

    expect(User::query()->where('email', 'rina@example.com')->firstOrFail()->phone)
        ->toBe('081234567890');
});
