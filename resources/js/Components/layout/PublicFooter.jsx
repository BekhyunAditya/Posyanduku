import { Link } from "@inertiajs/react";
import { ArrowRight } from "lucide-react";
import SiteFooter from "@/Components/layout/SiteFooter";

// Footer halaman publik (Layanan, Cara Kerja, Edukasi, Tentang Kami).
// Hanya berisi halaman yang bisa diakses tanpa login;
// fitur akun orang tua (/ortu/...) tidak ditampilkan di sini.
const FOOTER_COLUMNS = [
    {
        title: "Jelajahi",
        links: [
            { label: "Layanan Posyanduku", to: "/" },
            { label: "Cara kerja", to: "/cara-kerja" },
            { label: "Tentang kami", to: "/tentang-kami" },
        ],
    },
    {
        title: "Edukasi keluarga",
        links: [
            { label: "Semua artikel", to: "/edukasi" },
            { label: "Imunisasi", to: "/edukasi?topik=imunisasi-anak" },
            { label: "Pertumbuhan", to: "/edukasi?topik=pertumbuhan-dan-perkembangan-balita" },
            { label: "Gizi terjangkau", to: "/edukasi?topik=makanan-bergizi-biaya-terjangkau" },
        ],
    },
];

export default function PublicFooter() {
    return (
        <SiteFooter brandHref="/" columns={FOOTER_COLUMNS} accountTitle="Akun keluarga">
            <Link
                href={route("login")}
                className="bg-white hover:bg-slate-100 text-[#2E5780] text-[12.5px] font-bold px-4 py-2 rounded-full inline-flex items-center gap-1.5 transition-colors shadow-sm"
            >
                <span>Masuk ke akun</span>
                <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
                href={route("register")}
                className="text-[12.5px] text-white/85 hover:text-white transition-colors pl-1"
            >
                Daftar orang tua
            </Link>
        </SiteFooter>
    );
}
