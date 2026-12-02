import React, { useEffect, useState } from "react";
import { Link } from "@inertiajs/react";
import Navbar from "@/Components/layout/Navbar";
import PublicFooter from "@/Components/layout/PublicFooter";
import LayananSection from "@/Components/common/LayananSection";

import HeroMotherChild from "@/Assets/images/ibu-anak-login.png";
import IbuMenunjukImg from "@/Assets/images/ibu-menunjuk.png";

const TYPING_PHRASES = ["Mudah Memantau", "Tenang Mendampingi"];

const LandingPage = () => {
    // State untuk animasi ketikan Hero
    const [phraseIndex, setPhraseIndex] = useState(0);
    const [displayedText, setDisplayedText] = useState(TYPING_PHRASES[0]);
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        const currentPhrase = TYPING_PHRASES[phraseIndex];
        let timer;

        if (!isDeleting && displayedText === currentPhrase) {
            // Jeda saat kalimat selesai diketik
            timer = setTimeout(() => {
                setIsDeleting(true);
            }, 2200);
        } else if (isDeleting && displayedText === "") {
            // Beralih ke kalimat berikutnya setelah selesai dihapus
            setIsDeleting(false);
            setPhraseIndex((prev) => (prev + 1) % TYPING_PHRASES.length);
        } else {
            // Kecepatan mengetik vs menghapus
            const speed = isDeleting ? 45 : 80;
            timer = setTimeout(() => {
                const nextText = isDeleting
                    ? currentPhrase.slice(0, displayedText.length - 1)
                    : currentPhrase.slice(0, displayedText.length + 1);
                setDisplayedText(nextText);
            }, speed);
        }

        return () => clearTimeout(timer);
    }, [displayedText, isDeleting, phraseIndex]);

    const langkahList = [
        {
            step: "01",
            title: "Daftarkan Anak",
            description: "Lengkapi profil dan hubungkan ke posyandu",
        },
        {
            step: "02",
            title: "Ikuti Kunjungan di rumah",
            description: "Kader mencatat pengukuran dan pelayanan",
        },
        {
            step: "03",
            title: "Dampingi di rumah",
            description: "Lihat riwayat, pengingat, dan arahan berikutnya",
        },
    ];

    return (
        <div className="min-h-screen bg-[#F7F5F0] text-[#1E293B] font-['Plus_Jakarta_Sans',sans-serif] flex flex-col">
            {/* Floating Navbar — disamakan lebar container-nya (max-w-[1224px]) dengan <main> */}
            <div className="w-full [&>header>div]:max-w-[1224px] [&>div]:max-w-[1224px] [&_nav]:max-w-[1224px]">
                <Navbar />
            </div>

            {/* Main Content */}
            <main className="flex-1 max-w-[1224px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-16 space-y-8">
                {/* ================= SECTION 1: HERO ================= */}
                <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                    {/* Kartu Putih Kiri */}
                    <div className="lg:col-span-7 bg-white rounded-[28px] p-7 sm:p-10 lg:p-11 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col justify-between">
                        <div>
                            <span className="inline-block text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.08em] text-[#F3831E] mb-3">
                                BERSAMA DI SETIAP TAHAP
                            </span>

                            <h1 className="text-[32px] sm:text-[42px] lg:text-[44px] font-extrabold text-[#2E5780] leading-[1.18] tracking-tight">
                                Posyanduku Lebih
                                <span className="block min-h-[1.25em] text-[#2E5780]">
                                    {displayedText}
                                    <span
                                        className="inline-block w-[3px] h-[0.9em] ml-1 align-middle bg-[#F3831E] animate-pulse"
                                        aria-hidden="true"
                                    />
                                </span>
                            </h1>

                            <p className="mt-4 text-[14px] sm:text-[15px] text-[#475569] leading-relaxed max-w-[490px]">
                                Catat tumbuh kembang, ikuti jadwal posyandu, dan
                                temukan panduan untuk langkah kecil si buah hati
                            </p>

                            {/* Tombol CTA */}
                            <div className="mt-7 flex flex-wrap items-center gap-3.5">
                                <Link
                                    href={route("register")}
                                    className="bg-[#F3831E] hover:bg-[#e07414] text-white text-[14px] font-semibold px-7 py-3.5 rounded-full shadow-[0_6px_18px_rgba(243,131,30,0.28)] hover:shadow-[0_8px_22px_rgba(243,131,30,0.36)] transition-all duration-200"
                                >
                                    Mulai Dampingi Anak
                                </Link>
                                <a
                                    href="#layanan"
                                    className="bg-[#F7F5F0] hover:bg-[#ECE8DF] text-[#1D3B58] border border-slate-200/80 text-[14px] font-semibold px-7 py-3.5 rounded-full transition-colors duration-200"
                                >
                                    Kenali Anak
                                </a>
                            </div>
                        </div>

                        {/* 3 Poin Sorotan Bawah */}
                        <div className="mt-9 pt-6 border-t border-slate-100 grid grid-cols-3 gap-3 sm:gap-6">
                            <div className="pr-2 border-r border-[#F39C4F]/40">
                                <p className="text-[#F3831E] font-extrabold text-base sm:text-lg">
                                    01
                                </p>
                                <p className="mt-1 text-[#1D3B58] font-bold text-xs sm:text-[13px] leading-snug">
                                    Riwayat
                                    <br />
                                    Terhubung
                                </p>
                            </div>

                            <div className="px-1 sm:px-2 border-r border-[#F39C4F]/40">
                                <p className="text-[#F3831E] font-extrabold text-base sm:text-lg">
                                    02
                                </p>
                                <p className="mt-1 text-[#1D3B58] font-bold text-xs sm:text-[13px] leading-snug">
                                    Jadwal
                                    <br />
                                    Lebih teratur
                                </p>
                            </div>

                            <div className="pl-1 sm:pl-2">
                                <p className="text-[#F3831E] font-extrabold text-base sm:text-lg">
                                    03
                                </p>
                                <p className="mt-1 text-[#1D3B58] font-bold text-xs sm:text-[13px] leading-snug">
                                    Panduan
                                    <br />
                                    Praktis
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Kartu Foto Kanan */}
                    <div className="lg:col-span-5 relative min-h-[340px] sm:min-h-[420px]">
                        {/* Layer 1: latar putih — Layer 2: gradient #4D99E9 (0% -> 100%) */}
                        <div className="absolute inset-0 rounded-[28px] overflow-hidden bg-white shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
                            <div className="absolute inset-0 bg-gradient-to-b from-[#4D99E9]/0 to-[#4D99E9]" />
                        </div>

                        {/* Foto cutout, sedikit keluar dari batas atas kartu */}
                        <img
                            src={HeroMotherChild}
                            alt="Ibu menggendong balita dengan ceria"
                            className="absolute bottom-0 left-1/2 -translate-x-1/2 z-10 h-[104%] w-auto max-w-[112%] object-contain object-bottom select-none"
                        />
                    </div>
                </section>

                {/* ================= SECTION 2: LAYANAN ================= */}
                <LayananSection id="layanan" showAction />

                {/* ================= SECTION 3: CARA KERJA ================= */}
                <section
                    id="cara-kerja"
                    className="scroll-mt-24 relative bg-[#F3831E] rounded-[28px] overflow-hidden shadow-[0_8px_28px_rgba(243,131,30,0.2)]"
                >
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
                        {/* Kolom Kiri: Judul + Foto */}
                        <div className="lg:col-span-5 pt-8 px-7 pb-4 sm:pt-10 sm:px-10 sm:pb-5 flex flex-col">
                            <h2 className="relative z-20 text-[26px] sm:text-[31px] font-extrabold text-white leading-[1.22] xl:whitespace-nowrap">
                                Mulai dari hal yang sederhana
                            </h2>

                            {/* Bingkai foto: gradient #FFFFFF (0% -> 100%) dengan foto cutout di dalamnya */}
                            <div className="mt-4 flex-1 flex items-end justify-center">
                                <div className="relative w-[262px] max-w-full h-[320px] sm:h-[355px]">
                                    <div className="absolute inset-0 rounded-[24px] bg-gradient-to-b from-white/0 to-white" />
                                    <img
                                        src={IbuMenunjukImg}
                                        alt="Ibu tersenyum menunjuk ke atas"
                                        className="absolute bottom-0 left-1/2 -translate-x-1/2 z-10 h-[97%] w-auto max-w-none select-none"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Kolom Kanan: 3 Langkah Kartu Putih */}
                        <div className="relative z-10 lg:col-span-7 p-6 sm:p-9 lg:p-10 flex flex-col justify-center gap-4">
                            {langkahList.map((item) => (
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
            </main>

            {/* ================= SECTION 4: FOOTER ================= */}
            <PublicFooter />
        </div>
    );
};

export default LandingPage;
