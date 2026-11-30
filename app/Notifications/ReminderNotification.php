<?php

namespace App\Notifications;

use Illuminate\Notifications\Notification;

class ReminderNotification extends Notification
{
    public function __construct(
        public readonly string $title,
        public readonly string $message,
        public readonly ?string $url = null,
        public readonly string $category = 'general',
        public readonly ?string $reminderKey = null,
    ) {}

    /**
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['database'];
    }

    /**
     * @return array{title: string, message: string, url: ?string, category: string, reminder_key?: string}
     */
    public function toDatabase(object $notifiable): array
    {
        $data = [
            'title' => $this->title,
            'message' => $this->message,
            'url' => $this->url,
            'category' => $this->category,
        ];

        if ($this->reminderKey !== null) {
            $data['reminder_key'] = $this->reminderKey;
        }

        return $data;
    }
}
