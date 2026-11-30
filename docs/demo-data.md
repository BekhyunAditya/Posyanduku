# Data demo PosyanduKu

`DemoDataSeeder` membuat data lokal untuk memperagakan dashboard admin, kader, dan orang tua. Seeder ini tidak dipanggil oleh `DatabaseSeeder` dan menolak berjalan pada environment selain `local` atau `testing`.

## Menyiapkan data

Pastikan database lokal sudah dikonfigurasi di `.env`, lalu jalankan migration dan seeder demo:

```powershell
php artisan migrate
php artisan db:seed --class=DemoDataSeeder
```

`DemoDataSeeder` menjalankan seeder master terlebih dahulu, lalu membuat data demo yang dapat di-seed ulang tanpa menggandakan akun, anak, riwayat, jadwal, kunjungan, atau notifikasi.

## Akun demo

Semua akun demo memakai password lokal yang sama: `PosyanduKuDemo!2026`.

| Peran | Email |
|---|---|
| Admin | `demo.admin@posyanduku.test` |
| Kader Posyandu Melati | `demo.kader.melati@posyanduku.test` |
| Kader Posyandu Mawar | `demo.kader.mawar@posyanduku.test` |
| Orang tua Posyandu Melati | `demo.ortu.melati@posyanduku.test` |
| Orang tua Posyandu Mawar | `demo.ortu.mawar@posyanduku.test` |

Akun dan password tersebut hanya untuk database lokal/testing. Jangan gunakan akun demo pada produksi.

Seeder membuat dua posyandu, empat anak beragam usia, riwayat pengukuran bulanan, catatan imunisasi (termasuk yang menunggu verifikasi), jadwal kegiatan, kunjungan, tindak lanjut terbuka/selesai, checklist, dan notifikasi in-app. Data anak demo tidak menggunakan NIK.
