<?php

namespace App\Http\Requests\Concerns;

trait HasIndonesianValidationMessages
{
    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'required' => ':attribute wajib diisi.',
            'required_if' => ':attribute wajib diisi.',
            'string' => ':attribute harus berupa teks.',
            'integer' => ':attribute harus berupa bilangan bulat.',
            'numeric' => ':attribute harus berupa angka.',
            'date' => ':attribute harus berupa tanggal yang valid.',
            'date_format' => ':attribute tidak sesuai format yang diharapkan.',
            'before_or_equal' => ':attribute tidak boleh setelah :date.',
            'after_or_equal' => ':attribute tidak boleh sebelum :date.',
            'after' => ':attribute harus setelah :date.',
            'before' => ':attribute harus sebelum :date.',
            'max' => ':attribute maksimal :max.',
            'min' => ':attribute minimal :min.',
            'between' => ':attribute harus di antara :min sampai :max.',
            'gte' => ':attribute harus lebih besar atau sama dengan :value.',
            'exists' => ':attribute yang dipilih tidak tersedia.',
            'unique' => ':attribute sudah digunakan.',
            'enum' => ':attribute yang dipilih tidak valid.',
            'in' => ':attribute yang dipilih tidak valid.',
            'boolean' => ':attribute harus bernilai ya atau tidak.',
            'array' => ':attribute harus berupa daftar.',
            'email' => ':attribute harus berupa alamat email yang valid.',
            'lowercase' => ':attribute harus menggunakan huruf kecil.',
            'json' => ':attribute harus berisi JSON yang valid.',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'name' => 'nama',
            'email' => 'email',
            'password' => 'kata sandi',
            'role' => 'peran',
            'phone' => 'nomor telepon',
            'posyandu_id' => 'Posyandu',
            'is_active' => 'status aktif',
            'verify_kader' => 'status verifikasi kader',
            'education_category_id' => 'kategori edukasi',
            'title' => 'judul',
            'slug' => 'slug',
            'excerpt' => 'ringkasan',
            'content' => 'konten',
            'thumbnail_url' => 'URL thumbnail',
            'min_age_months' => 'usia minimum (bulan)',
            'max_age_months' => 'usia maksimum (bulan)',
            'reading_time_minutes' => 'waktu baca (menit)',
            'is_featured' => 'status unggulan',
            'is_published' => 'status publikasi',
            'sort_order' => 'urutan',
            'description' => 'deskripsi',
            'code' => 'kode',
            'address' => 'alamat',
            'rt' => 'RT',
            'rw' => 'RW',
            'village' => 'desa/kelurahan',
            'district' => 'kecamatan',
            'city' => 'kota/kabupaten',
            'routine_schedule' => 'jadwal rutin',
            'settings.*.key' => 'kunci pengaturan',
            'settings.*.value' => 'nilai pengaturan',
            'immunization_schedule_id' => 'jadwal imunisasi',
            'status' => 'status',
            'administered_at' => 'tanggal pemberian imunisasi',
            'verification_status' => 'status verifikasi',
            'verified_by_name' => 'nama tenaga kesehatan',
            'location' => 'lokasi',
            'notes' => 'catatan',
            'measured_at' => 'tanggal pengukuran',
            'weight_kg' => 'berat badan',
            'height_cm' => 'tinggi badan',
            'head_circumference_cm' => 'lingkar kepala',
            'activity_type' => 'jenis kegiatan',
            'scheduled_date' => 'tanggal jadwal',
            'start_time' => 'waktu mulai',
            'end_time' => 'waktu selesai',
            'required_items' => 'perlengkapan',
            'required_items.*' => 'perlengkapan',
            'posyandu_schedule_id' => 'jadwal Posyandu',
            'visited_at' => 'tanggal kunjungan',
            'attendance_status' => 'status kehadiran',
            'services_provided' => 'layanan yang diberikan',
            'services_provided.*' => 'layanan yang diberikan',
            'service_notes' => 'catatan layanan',
            'needs_follow_up' => 'kebutuhan tindak lanjut',
            'follow_up_notes' => 'catatan tindak lanjut',
            'resolve_follow_up' => 'status penyelesaian tindak lanjut',
        ];
    }
}
