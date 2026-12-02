import PantauPertumbuhanImg from '@/Assets/images/layanan-pantau-pertumbuhan.png';
import JadwalImunisasiImg from '@/Assets/images/layanan-jadwal-imunisasi.png';
import PanduanKeluargaImg from '@/Assets/images/layanan-panduan-keluarga.png';
import BukuPendampingImg from '@/Assets/images/layanan-buku-pendamping.png';

// Daftar layanan Posyanduku (dipakai di Beranda publik & Beranda orang tua)
export const LAYANAN_LIST = [
    {
        number: '1.',
        title: 'Pantau Pertumbuhan',
        description: 'Lihat perjalanan berat dan tinggi anak',
        image: PantauPertumbuhanImg,
        to: '/ortu/pertumbuhan',
    },
    {
        number: '2.',
        title: 'Jadwal & Imunisasi',
        description: 'Persiapan kunjungan berikutnya',
        image: JadwalImunisasiImg,
        to: '/ortu/imunisasi',
    },
    {
        number: '3.',
        title: 'Panduan Keluarga',
        description: 'Langkah sederhana yang bisa diikuti',
        image: PanduanKeluargaImg,
        to: '/ortu/panduan-kunjungan',
    },
    {
        number: '4.',
        title: 'Buku Pendamping',
        description: 'Riwayat layanan dalam satu ringkasan',
        image: BukuPendampingImg,
        to: '/ortu/buku-kia',
    },
];
