import { Link } from "@inertiajs/react";
import {
    ArrowRight,
    Calendar,
    CheckCircle2,
    Heart,
    MessageCircleQuestion,
    NotebookPen,
    Shield,
    Users,
} from "lucide-react";
import Navbar from "@/Components/layout/Navbar";
import PublicFooter from "@/Components/layout/PublicFooter";

import BannerBayiImg from "@/Assets/images/banner-bayi.png";
import MakananBergiziImg from "@/Assets/images/makanan-bergizi.png";

// Tantangan yang sering dihadapi keluarga & jawaban Posyanduku
const alasanList = [
    {
        icon: NotebookPen,
        masalah: "Catatan mudah tercecer",
        jawaban:
            "Riwayat pengukuran dan pelayanan anak tersimpan rapi dan bisa dibuka kapan saja.",
    },
    {
        icon: Calendar,
        masalah: "Jadwal sering terlewat",
        jawaban:
            "Pengingat jadwal posyandu dan imunisasi membantu keluarga datang tepat waktu.",
    },
    {
        icon: MessageCircleQuestion,
        masalah: "Hasil sulit dipahami",
        jawaban:
            "Grafik dan panduan disajikan dengan bahasa sederhana agar mudah diikuti di rumah.",
    },
];

// Misi Posyanduku
const misiList = [
    {
        step: "01",
        title: "Mendekatkan informasi",
        description: "Keluarga dapat melihat perkembangan anak tanpa menunggu bulan berikutnya.",
    },
    {
        step: "02",
        title: "Mendukung kerja kader",
        description: "Pencatatan lebih rapi sehingga tindak lanjut bisa lebih terarah.",
    },
    {
        step: "03",
        title: "Menguatkan peran keluarga",
        description: "Edukasi dan panduan praktis untuk langkah kecil sehari-hari.",
    },
];

// Nilai yang dipegang Posyanduku
const nilaiList = [
    {
        icon: Heart,
        title: "Ramah keluarga",
        description: "Bahasa yang hangat, sederhana, dan tidak menghakimi.",
    },
    {
        icon: CheckCircle2,
        title: "Tercatat rapi",
        description: "Setiap pengukuran tersimpan sebagai riwayat yang utuh.",
    },
    {
        icon: Shield,
        title: "Menjaga privasi",
        description: "Data anak hanya untuk keluarga dan petugas yang berwenang.",
    },
    {
        icon: Users,
        title: "Bersama posyandu",
        description: "Melengkapi peran kader dan tenaga kesehatan, bukan menggantikannya.",
    },
];

export default function TentangKami() {
    return (
        <div className="min-h-screen bg-[#F7F5F0] text-[#1E293B] font-['Plus_Jakarta_Sans',sans-serif] flex flex-col">
            {/* Floating Navbar — lebar container disamakan dengan <main> */}
            <div className="w-full [&>header>div]:max-w-[1224px] [&>div]:max-w-[1224px] [&_nav]:max-w-[1224px]">
                <Navbar />
            </div>

            <main className="flex-1 max-w-[1224px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-16 space-y-8">
                {/* ================= SECTION 1: HERO ================= */}
                <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                    <div className="lg:col-span-7 bg-white rounded-[28px] p-7 sm:p-10 lg:p-11 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col justify-center">
                        <span className="inline-block text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.08em] text-[#F3831E] mb-3">
                            TENTANG KAMI
                        </span>

                        <h1 className="text-[32px] sm:text-[42px] lg:text-[44px] font-extrabold text-[#2E5780] leading-[1.18] tracking-tight">
                            Teman keluarga mendampingi tumbuh kembang anak
                        </h1>

                        <p className="mt-4 text-[14px] sm:text-[15px] text-[#475569] leading-relaxed max-w-[520px]">
                            Posyanduku adalah layanan digital pendamping posyandu.
                            Kami membantu orang tua dan kader mencatat, memantau,
                            dan memahami perkembangan anak dalam satu tempat.
                        </p>

                        <div className="mt-7 flex flex-wrap items-center gap-3.5">
                            <Link
                                href="/cara-kerja"
                                className="bg-[#F3831E] hover:bg-[#e07414] text-white text-[14px] font-semibold px-7 py-3.5 rounded-full shadow-[0_6px_18px_rgba(243,131,30,0.28)] hover:shadow-[0_8px_22px_rgba(243,131,30,0.36)] transition-all duration-200"
                            >
                                Lihat Cara Kerja
                            </Link>
                            <Link
                                href="/edukasi"
                                className="bg-[#F7F5F0] hover:bg-[#ECE8DF] text-[#1D3B58] border border-slate-200/80 text-[14px] font-semibold px-7 py-3.5 rounded-full transition-colors duration-200"
                            >
                                Baca Edukasi
                            </Link>
                        </div>
                    </div>

                    <div className="lg:col-span-5 rounded-[28px] overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.04)] bg-[#B5D5F0] min-h-[340px] sm:min-h-[420px] relative">
                        <img
                            src={BannerBayiImg}
                            alt="Bayi ceria dalam pemantauan posyandu"
                            className="absolute inset-0 w-full h-full object-cover object-center"
                        />
                    </div>
                </section>

                {/* ================= SECTION 2: MENGAPA POSYANDUKU ================= */}
                <section className="bg-white rounded-[28px] p-7 sm:p-10 lg:p-11 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                        <h2 className="text-[26px] sm:text-[32px] font-extrabold text-[#2E5780] leading-[1.2]">
                            Mengapa
                            <br />
                            Posyanduku hadir
                        </h2>
                        <p className="text-[14px] text-[#475569] leading-relaxed max-w-[380px]">
                            Posyandu adalah garda terdepan kesehatan anak. Kami
                            ingin manfaatnya terus terasa hingga ke rumah.
                        </p>
                    </div>

                    <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5">
                        {alasanList.map(({ icon: Icon, masalah, jawaban }) => (
                            <div
                                key={masalah}
                                className="bg-[#F7F5F0] rounded-[22px] p-6 transition-transform duration-200 hover:-translate-y-0.5"
                            >
                                <span className="w-11 h-11 rounded-full bg-white flex items-center justify-center shadow-sm">
                                    <Icon className="w-5 h-5 text-[#F3831E]" aria-hidden="true" />
                                </span>
                                <h3 className="mt-4 text-[17px] font-bold text-[#2E5780] leading-snug">
                                    {masalah}
                                </h3>
                                <p className="mt-2 text-[13.5px] text-[#475569] leading-relaxed">
                                    {jawaban}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* ================= SECTION 3: MISI ================= */}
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
                            {/* Judul di tengah kolom, sejajar dengan foto */}
                            <div className="relative z-20 text-center">
                                <h2 className="text-[26px] sm:text-[31px] font-extrabold text-white leading-[1.22]">
                                    Misi kami
                                </h2>
                            </div>

                            {/* Bingkai foto di tengah kolom dengan jarak bawah */}
                            <div className="mt-6 flex-1 flex items-end justify-center">
                                <div className="relative w-[262px] max-w-full h-[320px] sm:h-[345px] rounded-[24px] overflow-hidden shadow-md">
                                    <img
                                        src={MakananBergiziImg}
                                        alt="Makanan bergizi untuk anak"
                                        className="absolute inset-0 w-full h-full object-cover object-center select-none"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="relative z-10 lg:col-span-7 p-6 sm:p-9 lg:p-10 flex flex-col justify-center gap-4">
                            {/* Deskripsi singkat di atas kartu misi */}
                            <p className="self-end text-right text-[14px] text-white/90 leading-relaxed max-w-[380px] mb-1">
                                Membuat pemantauan tumbuh kembang anak lebih
                                mudah, teratur, dan menenangkan bagi keluarga.
                            </p>

                            {misiList.map((item) => (
                                <div
                                    key={item.step}
                                    className="bg-white rounded-[20px] px-6 py-5 shadow-[0_4px_16px_rgba(0,0,0,0.05)] transition-transform duration-200 hover:-translate-y-0.5"
                                >
                                    <div className="flex items-baseline gap-2.5">
                                        <span className="text-[20px] font-extrabold text-[#2E5780]">
                                            {item.step}
                                        </span>
                                        <h3 className="text-[16px] sm:text-[17px] font-bold text-[#F3831E]">
                                            {item.title}
                                        </h3>
                                    </div>
                                    <p className="mt-1.5 text-[13.5px] text-[#334155] leading-relaxed">
                                        {item.description}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* ================= SECTION 4: NILAI ================= */}
                <section className="bg-white rounded-[28px] p-7 sm:p-10 lg:p-11 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                        <h2 className="text-[26px] sm:text-[32px] font-extrabold text-[#2E5780] leading-[1.2]">
                            Nilai yang
                            <br />
                            kami pegang
                        </h2>
                        <p className="text-[14px] text-[#475569] leading-relaxed max-w-[380px]">
                            Prinsip yang menjadi dasar setiap fitur dan informasi
                            di Posyanduku.
                        </p>
                    </div>

                    <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                        {nilaiList.map(({ icon: Icon, title, description }) => (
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
                </section>

                {/* ================= SECTION 5: AJAKAN ================= */}
                <section className="bg-white rounded-[28px] p-7 sm:p-10 lg:p-11 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                    <div>
                        <h2 className="text-[24px] sm:text-[28px] font-extrabold text-[#2E5780] leading-[1.2]">
                            Mari tumbuh bersama Posyanduku
                        </h2>
                        <p className="mt-2 text-[14px] text-[#475569] leading-relaxed max-w-[520px]">
                            Lebih mudah memantau, lebih tenang mendampingi.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3.5">
                        <Link
                            href={route("register")}
                            className="bg-[#F3831E] hover:bg-[#e07414] text-white text-[14px] font-semibold px-7 py-3.5 rounded-full shadow-[0_6px_18px_rgba(243,131,30,0.28)] hover:shadow-[0_8px_22px_rgba(243,131,30,0.36)] transition-all duration-200 inline-flex items-center gap-1.5"
                        >
                            <span>Mulai Dampingi Anak</span>
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                        <Link
                            href={route("login")}
                            className="bg-[#F7F5F0] hover:bg-[#ECE8DF] text-[#1D3B58] border border-slate-200/80 text-[14px] font-semibold px-7 py-3.5 rounded-full transition-colors duration-200"
                        >
                            Masuk
                        </Link>
                    </div>
                </section>
            </main>

            <PublicFooter />
        </div>
    );
}
