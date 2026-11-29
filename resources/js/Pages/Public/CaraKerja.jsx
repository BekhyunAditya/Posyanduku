import { Link } from "@inertiajs/react";
import {
    BarChart3,
    Bell,
    BookOpen,
    ClipboardCheck,
    NotebookPen,
    Shield,
    Users,
} from "lucide-react";
import Navbar from "@/Components/layout/Navbar";
import PublicFooter from "@/Components/layout/PublicFooter";

import IbuMemegangCatatanImg from "@/Assets/images/ibu-memegang-catatan.png";
import CatatanKonsulImg from "@/Assets/images/catatan-Konsul.png";

// Alur penggunaan Posyanduku bagi orang tua
const alurOrangTua = [
    {
        step: "01",
        title: "Buat akun orang tua",
        description: "Daftar dengan data diri singkat, lalu masuk ke Posyanduku.",
    },
    {
        step: "02",
        title: "Tambahkan profil anak",
        description: "Isi data anak dan hubungkan dengan posyandu tempat anak dipantau.",
    },
    {
        step: "03",
        title: "Datang ke posyandu",
        description: "Kader menimbang, mengukur, dan mencatat pelayanan untuk anak.",
    },
    {
        step: "04",
        title: "Pantau dari rumah",
        description: "Lihat grafik pertumbuhan, jadwal imunisasi, dan panduan berikutnya.",
    },
];

// Peran setiap pengguna dalam satu catatan anak yang sama
const peranList = [
    {
        icon: Users,
        title: "Orang Tua",
        description:
            "Memantau perkembangan anak, menerima pengingat jadwal, dan menyimpan catatan konsultasi.",
    },
    {
        icon: ClipboardCheck,
        title: "Kader Posyandu",
        description:
            "Mencatat hasil pengukuran, mengelola jadwal kegiatan, dan menindaklanjuti hasil kunjungan.",
    },
    {
        icon: Shield,
        title: "Admin",
        description:
            "Memverifikasi akun kader dan data posyandu, serta meninjau artikel edukasi sebelum terbit.",
    },
];

// Proses setelah anak diukur di posyandu
const prosesList = [
    {
        icon: NotebookPen,
        title: "Data tercatat",
        description: "Berat dan panjang/tinggi badan masuk ke riwayat anak.",
    },
    {
        icon: BarChart3,
        title: "Grafik diperbarui",
        description: "Perkembangan anak terlihat jelas dari bulan ke bulan.",
    },
    {
        icon: BookOpen,
        title: "Panduan disiapkan",
        description: "Langkah sederhana yang bisa dilakukan keluarga di rumah.",
    },
    {
        icon: Bell,
        title: "Pengingat aktif",
        description: "Jadwal posyandu dan imunisasi berikutnya tidak terlewat.",
    },
];

export default function CaraKerja() {
    return (
        <div className="min-h-screen bg-[#F7F5F0] text-[#1E293B] font-['Plus_Jakarta_Sans',sans-serif] flex flex-col">
            {/* Floating Navbar — lebar container disamakan dengan <main> */}
            <div className="w-full [&>header>div]:max-w-[1224px] [&>div]:max-w-[1224px] [&_nav]:max-w-[1224px]">
                <Navbar />
            </div>

            <main className="flex-1 max-w-[1224px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-16 space-y-8">
                {/* ================= SECTION 1: HERO ================= */}
                <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                    <div className="lg:col-span-7 bg-white rounded-[28px] p-7 sm:p-10 lg:p-11 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col justify-between">
                        <div>
                            <span className="inline-block text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.08em] text-[#F3831E] mb-3">
                                CARA KERJA POSYANDUKU
                            </span>

                            <h1 className="text-[32px] sm:text-[42px] lg:text-[44px] font-extrabold text-[#2E5780] leading-[1.18] tracking-tight">
                                Dari posyandu sampai rumah, semua tercatat
                            </h1>

                            <p className="mt-4 text-[14px] sm:text-[15px] text-[#475569] leading-relaxed max-w-[490px]">
                                Orang tua, kader, dan admin posyandu terhubung
                                dalam satu catatan anak, sehingga pemantauan tumbuh
                                kembang berjalan lebih teratur.
                            </p>

                            <div className="mt-7 flex flex-wrap items-center gap-3.5">
                                <Link
                                    href={route("register")}
                                    className="bg-[#F3831E] hover:bg-[#e07414] text-white text-[14px] font-semibold px-7 py-3.5 rounded-full shadow-[0_6px_18px_rgba(243,131,30,0.28)] hover:shadow-[0_8px_22px_rgba(243,131,30,0.36)] transition-all duration-200"
                                >
                                    Mulai Dampingi Anak
                                </Link>
                                <a
                                    href="#alur-orang-tua"
                                    className="bg-[#F7F5F0] hover:bg-[#ECE8DF] text-[#1D3B58] border border-slate-200/80 text-[14px] font-semibold px-7 py-3.5 rounded-full transition-colors duration-200"
                                >
                                    Lihat Alur
                                </a>
                            </div>
                        </div>

                        {/* 3 Poin Sorotan Bawah */}
                        <div className="mt-9 pt-6 border-t border-slate-100 grid grid-cols-3 gap-3 sm:gap-6">
                            <div className="pr-2 border-r border-[#F39C4F]/40">
                                <p className="text-[#F3831E] font-extrabold text-base sm:text-lg">
                                    4
                                </p>
                                <p className="mt-1 text-[#1D3B58] font-bold text-xs sm:text-[13px] leading-snug">
                                    Langkah
                                    <br />
                                    Mudah
                                </p>
                            </div>

                            <div className="px-1 sm:px-2 border-r border-[#F39C4F]/40">
                                <p className="text-[#F3831E] font-extrabold text-base sm:text-lg">
                                    3
                                </p>
                                <p className="mt-1 text-[#1D3B58] font-bold text-xs sm:text-[13px] leading-snug">
                                    Peran
                                    <br />
                                    Terhubung
                                </p>
                            </div>

                            <div className="pl-1 sm:pl-2">
                                <p className="text-[#F3831E] font-extrabold text-base sm:text-lg">
                                    1
                                </p>
                                <p className="mt-1 text-[#1D3B58] font-bold text-xs sm:text-[13px] leading-snug">
                                    Riwayat
                                    <br />
                                    Anak
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="lg:col-span-5 relative min-h-[340px] sm:min-h-[420px]">
                        {/* Layer 1: latar putih — Layer 2: gradient #4D99E9 (0% -> 100%) */}
                        <div className="absolute inset-0 rounded-[28px] overflow-hidden bg-white shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
                            <div className="absolute inset-0 bg-gradient-to-b from-[#4D99E9]/0 to-[#4D99E9]" />
                        </div>

                        {/* Foto cutout, sedikit keluar dari batas atas kartu */}
                        <img
                            src={IbuMemegangCatatanImg}
                            alt="Ibu tersenyum memegang buku catatan"
                            className="absolute bottom-0 left-1/2 -translate-x-1/2 z-10 h-[104%] w-auto max-w-[112%] object-contain object-bottom select-none"
                        />
                    </div>
                </section>

                {/* ================= SECTION 2: ALUR ORANG TUA ================= */}
                <section
                    id="alur-orang-tua"
                    className="scroll-mt-24 bg-white rounded-[28px] p-7 sm:p-10 lg:p-11 shadow-[0_4px_20px_rgba(0,0,0,0.03)]"
                >
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                        <h2 className="text-[26px] sm:text-[32px] font-extrabold text-[#2E5780] leading-[1.2]">
                            Empat langkah,
                            <br />
                            mulai dampingi anak
                        </h2>
                        <p className="text-[14px] text-[#475569] leading-relaxed max-w-[380px]">
                            Alur sederhana bagi orang tua untuk mulai memakai
                            Posyanduku bersama posyandu terdekat.
                        </p>
                    </div>

                    <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                        {alurOrangTua.map((item) => (
                            <div
                                key={item.step}
                                className="bg-[#F7F5F0] rounded-[22px] p-6 transition-transform duration-200 hover:-translate-y-0.5"
                            >
                                <span className="text-[34px] font-extrabold text-[#F3831E] leading-none">
                                    {item.step}
                                </span>
                                <h3 className="mt-4 text-[17px] font-bold text-[#2E5780] leading-snug">
                                    {item.title}
                                </h3>
                                <p className="mt-2 text-[13.5px] text-[#475569] leading-relaxed">
                                    {item.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* ================= SECTION 3: PERAN PENGGUNA ================= */}
                <section className="relative bg-[#F3831E] rounded-[28px] overflow-hidden shadow-[0_8px_28px_rgba(243,131,30,0.2)]">
                    {/* Ornamen latar: lingkaran oranye muda */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-44 -right-36 w-[560px] h-[560px] rounded-full bg-[#FFB066]/70"
                    />
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-56 -left-44 w-[480px] h-[480px] rounded-full bg-[#FF9D45]/60"
                    />

                    <div className="relative grid grid-cols-1 lg:grid-cols-12 items-stretch">
                        <div className="lg:col-span-5 pt-8 px-7 pb-4 sm:pt-10 sm:px-10 sm:pb-5 flex flex-col">
                            <div className="relative z-20">
                                <h2 className="text-[26px] sm:text-[31px] font-extrabold text-white leading-[1.22]">
                                    Satu catatan, tiga peran yang saling terhubung
                                </h2>
                            </div>

                            {/* Bingkai foto: gradient #FFFFFF (0% -> 100%) dengan foto cutout di dalamnya */}
                            <div className="mt-6 flex-1 flex items-end justify-center">
                                <div className="relative w-[262px] max-w-full h-[320px] sm:h-[345px]">
                                    <div className="absolute inset-0 rounded-[24px] bg-gradient-to-b from-white/0 to-white" />
                                    <img
                                        src={CatatanKonsulImg}
                                        alt="Kader mencatat hasil konsultasi"
                                        className="absolute bottom-0 left-1/2 -translate-x-1/2 z-10 h-[97%] w-auto max-w-none select-none"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="relative z-10 lg:col-span-7 p-6 sm:p-9 lg:p-10 flex flex-col justify-center gap-4">
                            {/* Deskripsi singkat di atas kartu peran */}
                            <p className="self-end text-right text-[14px] text-white/90 leading-relaxed max-w-[380px] mb-1">
                                Setiap pihak punya tugasnya masing-masing,
                                namun melihat riwayat anak yang sama.
                            </p>

                            {peranList.map(({ icon: Icon, title, description }) => (
                                <div
                                    key={title}
                                    className="bg-white rounded-[20px] px-6 py-5 shadow-[0_4px_16px_rgba(0,0,0,0.05)] transition-transform duration-200 hover:-translate-y-0.5"
                                >
                                    <div className="flex items-center gap-2.5">
                                        <Icon className="w-5 h-5 text-[#2E5780]" aria-hidden="true" />
                                        <h3 className="text-[16px] sm:text-[17px] font-bold text-[#F3831E]">
                                            {title}
                                        </h3>
                                    </div>
                                    <p className="mt-1.5 text-[13.5px] text-[#334155] leading-relaxed">
                                        {description}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* ================= SECTION 4: SETELAH PENGUKURAN ================= */}
                <section className="bg-white rounded-[28px] p-7 sm:p-10 lg:p-11 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                        <h2 className="text-[26px] sm:text-[32px] font-extrabold text-[#2E5780] leading-[1.2]">
                            Setelah anak diukur,
                            <br />
                            apa yang terjadi?
                        </h2>
                        <p className="text-[14px] text-[#475569] leading-relaxed max-w-[380px]">
                            Hasil pengukuran dari kader langsung diolah menjadi
                            informasi yang mudah dipahami keluarga.
                        </p>
                    </div>

                    <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                        {prosesList.map(({ icon: Icon, title, description }) => (
                            <div
                                key={title}
                                className="rounded-[22px] border border-slate-100 p-6 transition-shadow duration-200 hover:shadow-[0_10px_24px_rgba(29,59,88,0.08)]"
                            >
                                <span className="w-11 h-11 rounded-full bg-[#C5E3FA]/50 flex items-center justify-center">
                                    <Icon className="w-5 h-5 text-[#2E5780]" aria-hidden="true" />
                                </span>
                                <h3 className="mt-4 text-[16px] sm:text-[17px] font-bold text-[#1D3B58]">
                                    {title}
                                </h3>
                                <p className="mt-1.5 text-[13.5px] text-[#475569] leading-relaxed">
                                    {description}
                                </p>
                            </div>
                        ))}
                    </div>

                    <p className="mt-7 text-[12.5px] text-[#64748B] leading-relaxed">
                        Posyanduku membantu pencatatan dan pemantauan, bukan
                        pengganti pemeriksaan oleh tenaga kesehatan.
                    </p>
                </section>
            </main>

            <PublicFooter />
        </div>
    );
}
