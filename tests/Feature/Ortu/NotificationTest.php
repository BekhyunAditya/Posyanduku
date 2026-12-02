<?php

use App\Models\SystemSetting;
use App\Models\User;
use App\Notifications\ReminderNotification;
use Illuminate\Notifications\DatabaseNotification;

it('returns up to three latest unread notifications for the authenticated parent only', function () {
    $parent = User::factory()->orangTua()->create();
    $otherParent = User::factory()->orangTua()->create();
    SystemSetting::factory()->create([
        'key' => 'notifications_in_app_enabled',
        'value' => 'true',
        'type' => 'boolean',
    ]);

    $notifications = collect();
    foreach (range(1, 4) as $index) {
        $notification = new ReminderNotification("Judul {$index}", "Pesan {$index}", '/ortu/jadwal-posyandu', 'posyandu');
        $parent->notify($notification);
        $notifications->push($parent->notifications()->latest()->firstOrFail());
        $notifications->last()->forceFill(['created_at' => now()->subMinutes(5 - $index)])->save();
    }

    $readNotification = new ReminderNotification('Sudah dibaca', 'Isi notifikasi lama.');
    $parent->notify($readNotification);
    $parent->notifications()->latest()->firstOrFail()->markAsRead();

    $otherParent->notify(new ReminderNotification('Milik orang lain', 'Tidak boleh ikut muncul.'));

    $expectedIds = $parent->unreadNotifications()->latest()->limit(3)->pluck('id')->all();

    $this->actingAs($parent)
        ->getJson(route('notifications.unread'))
        ->assertOk()
        ->assertJsonCount(3, 'notifications')
        ->assertJsonPath('unread_count', 4)
        ->assertJsonPath('notifications.0.id', $expectedIds[0])
        ->assertJsonPath('notifications.0.title', 'Judul 4')
        ->assertJsonPath('notifications.0.message', 'Pesan 4')
        ->assertJsonPath('notifications.0.url', '/ortu/jadwal-posyandu')
        ->assertJsonPath('notifications.0.category', 'posyandu')
        ->assertJsonPath('notifications.2.id', $expectedIds[2]);

    $this->actingAs($parent)
        ->getJson(route('notifications.unread', ['limit' => 10]))
        ->assertOk()
        ->assertJsonCount(4, 'notifications')
        ->assertJsonPath('unread_count', 4);
});

it('returns an empty notification result when in-app notifications are disabled', function () {
    $parent = User::factory()->orangTua()->create();
    $parent->notify(new ReminderNotification('Jadwal posyandu', 'Kegiatan akan datang.'));
    SystemSetting::factory()->create([
        'key' => 'notifications_in_app_enabled',
        'value' => 'false',
        'type' => 'boolean',
    ]);

    $this->actingAs($parent)
        ->getJson(route('notifications.unread'))
        ->assertOk()
        ->assertExactJson([
            'notifications' => [],
            'unread_count' => 0,
        ]);
});

it('marks one notification read only when it belongs to the authenticated parent', function () {
    $parent = User::factory()->orangTua()->create();
    $otherParent = User::factory()->orangTua()->create();
    $parent->notify(new ReminderNotification('Punya saya', 'Pesan saya.'));
    $ownNotification = $parent->notifications()->firstOrFail();
    $otherParent->notify(new ReminderNotification('Punya orang lain', 'Pesan orang lain.'));
    $otherNotification = $otherParent->notifications()->firstOrFail();

    $this->actingAs($parent)
        ->patchJson(route('notifications.read', $ownNotification->id))
        ->assertOk()
        ->assertJsonPath('unread_count', 0);

    expect($ownNotification->fresh()->read_at)->not->toBeNull();

    $this->actingAs($parent)
        ->patchJson(route('notifications.read', $otherNotification->id))
        ->assertNotFound();

    expect($otherNotification->fresh()->read_at)->toBeNull();
});

it('marks all unread notifications belonging to the authenticated parent read', function () {
    $parent = User::factory()->orangTua()->create();
    $otherParent = User::factory()->orangTua()->create();
    $parent->notify(new ReminderNotification('Satu', 'Pesan satu.'));
    $parent->notify(new ReminderNotification('Dua', 'Pesan dua.'));
    $otherParent->notify(new ReminderNotification('Milik lain', 'Tidak tersentuh.'));
    $otherNotification = $otherParent->notifications()->firstOrFail();

    $this->actingAs($parent)
        ->patchJson(route('notifications.read-all'))
        ->assertOk()
        ->assertJsonPath('unread_count', 0);

    expect($parent->unreadNotifications()->count())->toBe(0)
        ->and($otherNotification->fresh()->read_at)->toBeNull();
});

it('requires login for notification data and read actions', function () {
    $notification = DatabaseNotification::query()->create([
        'id' => (string) str()->uuid(),
        'type' => ReminderNotification::class,
        'notifiable_type' => User::class,
        'notifiable_id' => User::factory()->orangTua()->create()->id,
        'data' => ['title' => 'Tes', 'message' => 'Tes'],
    ]);

    $this->getJson(route('notifications.unread'))->assertUnauthorized();
    $this->patchJson(route('notifications.read', $notification->id))->assertUnauthorized();
    $this->patchJson(route('notifications.read-all'))->assertUnauthorized();
});

it('restricts the notification endpoints to parent accounts', function () {
    $kader = User::factory()->kader()->create();
    $admin = User::factory()->admin()->create();

    foreach ([$kader, $admin] as $user) {
        $this->actingAs($user)
            ->getJson(route('notifications.unread'))
            ->assertForbidden();
    }
});
