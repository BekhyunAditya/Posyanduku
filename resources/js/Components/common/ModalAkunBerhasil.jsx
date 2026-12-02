import { useEffect, useRef } from 'react';
import { Link } from '@inertiajs/react';
import { CheckCircle2, X } from 'lucide-react';

// Modal notifikasi setelah orang tua berhasil membuat akun baru
export default function ModalAkunBerhasil({ show, nama, onClose }) {
    const primaryActionRef = useRef(null);

    useEffect(() => {
        if (!show) return undefined;

        primaryActionRef.current?.focus();
        const closeOnEscape = (event) => {
            if (event.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', closeOnEscape);
        return () => document.removeEventListener('keydown', closeOnEscape);
    }, [show, onClose]);

    if (!show) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-xs px-4"
            onClick={onClose}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="modal-akun-berhasil-judul"
                aria-describedby="modal-akun-berhasil-deskripsi"
                onClick={(event) => event.stopPropagation()}
                className="relative w-full max-w-md bg-white rounded-[28px] p-7 sm:p-9 text-center shadow-[0_20px_50px_rgba(29,59,88,0.18)] border border-slate-100"
            >
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Tutup notifikasi"
                    className="absolute top-4 right-4 p-1.5 rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors cursor-pointer"
                >
                    <X className="w-5 h-5" />
                </button>

                <span className="mx-auto w-16 h-16 rounded-full bg-[#C5E3FA]/50 flex items-center justify-center">
                    <CheckCircle2 className="w-8 h-8 text-[#2E5780]" aria-hidden="true" />
                </span>

                <span className="mt-5 inline-block text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.08em] text-[#F3831E]">
                    AKUN KELUARGA AKTIF
                </span>

                <h2
                    id="modal-akun-berhasil-judul"
                    className="mt-1.5 text-[24px] sm:text-[26px] font-extrabold text-[#2E5780] leading-tight tracking-tight"
                >
                    Akun berhasil dibuat
                </h2>

                <p
                    id="modal-akun-berhasil-deskripsi"
                    className="mt-3 text-[14px] text-[#475569] leading-relaxed"
                >
                    Selamat datang{nama ? `, ${nama}` : ''}! Akun Posyanduku Anda sudah
                    siap. Tambahkan profil anak agar riwayat tumbuh kembangnya mulai
                    tercatat.
                </p>

                <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
                    <Link
                        ref={primaryActionRef}
                        href="/ortu/tambah-anak"
                        onClick={onClose}
                        className="w-full sm:w-auto bg-[#F3831E] hover:bg-[#e07414] text-white text-[14px] font-semibold px-7 py-3 rounded-full shadow-[0_6px_18px_rgba(243,131,30,0.28)] hover:shadow-[0_8px_22px_rgba(243,131,30,0.36)] transition-all duration-200"
                    >
                        Tambah Profil Anak
                    </Link>
                    <button
                        type="button"
                        onClick={onClose}
                        className="w-full sm:w-auto bg-[#F7F5F0] hover:bg-[#ECE8DF] text-[#1D3B58] border border-slate-200/80 text-[14px] font-semibold px-7 py-3 rounded-full transition-colors duration-200 cursor-pointer"
                    >
                        Lihat Beranda
                    </button>
                </div>
            </div>
        </div>
    );
}
