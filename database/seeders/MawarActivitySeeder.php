<?php

namespace Database\Seeders;

use App\Enums\Gender;
use App\Enums\PosyanduActivityType;
use App\Enums\UserRole;
use App\Models\Child;
use App\Models\Posyandu;
use App\Models\PosyanduSchedule;
use App\Models\PosyanduVisit;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use RuntimeException;

class MawarActivitySeeder extends Seeder
{
    /**
     * Add repeatable sample activity to the existing Mawar posyandu.
     */
    public function run(): void
    {
        if (! app()->environment(['local', 'testing'])) {
            throw new RuntimeException('MawarActivitySeeder hanya dapat dijalankan pada environment local atau testing.');
        }

        $posyandu = Posyandu::query()->where('code', 'POS-MWR-02')->firstOrFail();

        DB::transaction(function () use ($posyandu): void {
            $firstKader = $this->firstOrCreateUser('contoh.mawar.kader1@posyanduku.test', 'Kader Contoh Mawar 1', UserRole::Kader, $posyandu);
            $secondKader = $this->firstOrCreateUser('contoh.mawar.kader2@posyanduku.test', 'Kader Contoh Mawar 2', UserRole::Kader, $posyandu);
            $parent = $this->firstOrCreateUser('contoh.mawar.ortu@posyanduku.test', 'Orang Tua Contoh Mawar', UserRole::OrangTua, $posyandu);

            $schedule = PosyanduSchedule::query()->firstOrCreate([
                'posyandu_id' => $posyandu->id,
                'title' => 'Kunjungan Contoh Mawar - '.today()->format('Y-m'),
            ], [
                'created_by' => $firstKader->id,
                'activity_type' => PosyanduActivityType::Combined,
                'scheduled_date' => today()->toDateString(),
                'start_time' => '08:00:00',
                'end_time' => '11:00:00',
                'location' => $posyandu->address,
                'description' => 'Data contoh aktivitas Posyandu Mawar 02.',
                'is_published' => false,
            ]);

            $childDefinitions = [
                ['name' => 'Balita Contoh Mawar A', 'age_months' => 12, 'gender' => Gender::Female, 'kader' => $firstKader],
                ['name' => 'Balita Contoh Mawar B', 'age_months' => 24, 'gender' => Gender::Male, 'kader' => $secondKader],
                ['name' => 'Balita Contoh Mawar C', 'age_months' => 36, 'gender' => Gender::Female, 'kader' => $firstKader],
            ];

            foreach ($childDefinitions as $definition) {
                $child = Child::query()->firstOrCreate([
                    'parent_id' => $parent->id,
                    'name' => $definition['name'],
                ], [
                    'posyandu_id' => $posyandu->id,
                    'birth_date' => today()->subMonthsNoOverflow($definition['age_months'])->toDateString(),
                    'gender' => $definition['gender'],
                    'nik' => null,
                    'notes' => 'Data contoh untuk tampilan aktivitas posyandu.',
                    'is_active' => true,
                ]);

                PosyanduVisit::query()->firstOrCreate([
                    'child_id' => $child->id,
                    'posyandu_schedule_id' => $schedule->id,
                ], [
                    'kader_id' => $definition['kader']->id,
                    'visited_at' => $schedule->scheduled_date->toDateString(),
                    'attendance_status' => 'hadir',
                    'services_provided' => ['penimbangan', 'pengukuran_tinggi'],
                    'service_notes' => 'Kunjungan contoh untuk tampilan aktivitas posyandu.',
                    'needs_follow_up' => false,
                ]);
            }
        });

        $this->command?->info('Data contoh Mawar siap: 2 kader, 3 balita, dan 3 kunjungan bulan ini.');
    }

    private function firstOrCreateUser(string $email, string $name, UserRole $role, Posyandu $posyandu): User
    {
        return User::query()->firstOrCreate(['email' => $email], fn (): array => [
            'name' => $name,
            'password' => Hash::make(Str::random(40)),
            'email_verified_at' => now(),
            'role' => $role,
            'posyandu_id' => $posyandu->id,
            'kader_verified_at' => $role === UserRole::Kader ? now() : null,
            'is_active' => true,
        ]);
    }
}
