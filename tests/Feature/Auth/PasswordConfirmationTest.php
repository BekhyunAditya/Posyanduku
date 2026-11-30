<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('confirm password screen can be rendered', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->get('/konfirmasi-kata-sandi');

    $response->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Auth/ConfirmPassword', true)
        );
});

test('password can be confirmed', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->post('/konfirmasi-kata-sandi', [
        'password' => 'password',
    ]);

    $response->assertRedirect();
    $response->assertSessionHasNoErrors();
});

test('password is not confirmed with invalid password', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->post('/konfirmasi-kata-sandi', [
        'password' => 'wrong-password',
    ]);

    $response->assertSessionHasErrors();
});
