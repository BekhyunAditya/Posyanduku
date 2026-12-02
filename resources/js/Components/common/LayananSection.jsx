import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import { LAYANAN_LIST } from '@/data/layananData';

// Section "Satu Tempat, Banyak bentuk perhatian".
// - showAction = false: tampilan publik (tanpa tombol, teks di tengah kartu)
// - showAction = true : tampilan orang tua (tombol "jelajahi" menuju fitur)
export default function LayananSection({ id, showAction = false }) {
    return (
        <section
            id={id}
            className="scroll-mt-24 bg-white rounded-[28px] p-7 sm:p-10 lg:p-11 shadow-[0_4px_20px_rgba(0,0,0,0.03)]"
        >
            {/* Header Section */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <h2 className="text-[26px] sm:text-[32px] font-extrabold text-[#2E5780] leading-[1.2]">
                    Satu Tempat,
                    <br />
                    Banyak bentuk perhatian
                </h2>
                <p className="text-[14px] text-[#475569] leading-relaxed max-w-[380px]">
                    Kenali layanan yang membantu keluarga memantau dan
                    mendampingi anak setiap bulan.
                </p>
            </div>

            {/* Grid 4 Kartu dengan Animasi Zoom-In saat Hover */}
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {LAYANAN_LIST.map((item) => (
                    <div
                        key={item.number}
                        className="group relative h-[285px] sm:h-[300px] rounded-[22px] overflow-hidden shadow-sm hover:shadow-[0_14px_30px_rgba(29,59,88,0.18)] transition-all duration-300"
                    >
                        {/* Gambar Latar dengan Zoom-In Halus */}
                        <img
                            src={item.image}
                            alt={item.title}
                            className="absolute inset-0 w-full h-full object-cover object-center transform scale-100 group-hover:scale-110 transition-transform duration-500 ease-out"
                        />

                        {/* Overlay Gelap agar Teks Kontras */}
                        <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/45 to-black/75 group-hover:from-black/60 group-hover:to-black/80 transition-colors duration-300" />

                        {showAction ? (
                            /* Konten Kartu + Tombol Jelajahi */
                            <div className="relative z-10 h-full p-5 flex flex-col justify-between">
                                <div>
                                    <div className="flex items-start gap-2.5">
                                        <span className="text-[34px] font-extrabold text-[#F3831E] leading-none">
                                            {item.number}
                                        </span>
                                        <h3 className="text-[17px] font-bold text-white leading-snug pt-0.5">
                                            {item.title}
                                        </h3>
                                    </div>

                                    <p className="mt-4 text-[12.5px] text-white/90 text-center leading-relaxed px-1">
                                        {item.description}
                                    </p>
                                </div>

                                <div className="pt-2">
                                    <Link
                                        href={item.to}
                                        className="w-full bg-white/95 hover:bg-white text-[#1D3B58] text-[13px] font-bold py-2.5 px-4 rounded-full inline-flex items-center justify-center gap-1.5 shadow-sm transition-all duration-200 group-hover:shadow"
                                    >
                                        <span>jelajahi</span>
                                        <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                                    </Link>
                                </div>
                            </div>
                        ) : (
                            /* Konten Kartu di Tengah (tanpa tombol) */
                            <div className="relative z-10 h-full p-6 flex flex-col items-center justify-center text-center">
                                <div className="flex items-start justify-center gap-2.5">
                                    <span className="text-[34px] font-extrabold text-[#F3831E] leading-none">
                                        {item.number}
                                    </span>
                                    <h3 className="text-[17px] font-bold text-white leading-snug pt-0.5 text-center">
                                        {item.title}
                                    </h3>
                                </div>

                                <p className="mt-4 text-[12.5px] text-white/90 leading-relaxed px-1">
                                    {item.description}
                                </p>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </section>
    );
}
