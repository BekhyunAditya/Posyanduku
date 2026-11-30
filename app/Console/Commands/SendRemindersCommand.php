<?php

namespace App\Console\Commands;

use App\Services\ScheduledReminderService;
use Illuminate\Console\Command;

class SendRemindersCommand extends Command
{
    protected $signature = 'reminders:send';

    protected $description = 'Kirim pengingat in-app PosyanduKu yang jatuh tempo.';

    public function handle(ScheduledReminderService $reminders): int
    {
        $sent = $reminders->sendDueReminders();

        if ($sent === null) {
            $this->info('Notifikasi in-app sedang nonaktif; tidak ada pengingat yang dikirim.');

            return self::SUCCESS;
        }

        $this->info(sprintf(
            'Pengingat tersimpan: posyandu %d, imunisasi %d, pengukuran %d.',
            $sent['posyandu'],
            $sent['immunization'],
            $sent['measurement'],
        ));

        return self::SUCCESS;
    }
}
