<?php

namespace Database\Seeders;

use App\Models\AturanPanduan;
use Illuminate\Database\Seeder;

class AturanPanduanSeeder extends Seeder
{
    public function run(): void
    {
        AturanPanduan::query()->firstOrCreate(
            ['code' => 'weight_not_increased'],
            [
                'trigger_key' => 'weight_not_increased',
                'title' => 'Berat badan belum meningkat',
                'message' => 'Berat badan pada pengukuran terakhir belum meningkat dibandingkan pengukuran sebelumnya. Ini adalah pengingat pemantauan, bukan diagnosis.',
                'steps' => [
                    'Periksa kembali tanggal dan hasil pengukuran bersama kader.',
                    'Catat pola makan anak untuk dibahas saat konsultasi.',
                    'Konsultasikan hasilnya dengan kader atau tenaga kesehatan.',
                    'Baca artikel gizi yang sesuai dengan usia anak.',
                ],
                'is_active' => true,
            ]
        );
    }
}
