import { Link, router } from "@inertiajs/react";
import { LogOut } from "lucide-react";
import SiteFooter from "@/Components/layout/SiteFooter";

// Footer halaman orang tua (setelah login): berisi pintasan ke fitur akun orang tua
const FOOTER_COLUMNS = [
    {
        title: "Kesehatan anak",
        links: [
            { label: "Pantau pertumbuhan", to: "/ortu/pertumbuhan" },
            { label: "Jadwal imunisasi", to: "/ortu/imunisasi" },
            { label: "Kalender kegiatan", to: "/ortu/jadwal-posyandu" },
        ],
    },
    {
        title: "Panduan keluarga",
        links: [
            { label: "Panduan kunjungan", to: "/ortu/panduan-kunjungan" },
            { label: "Panduan tindakan", to: "/ortu/panduan-tindakan" },
            { label: "Buku KIA digital", to: "/ortu/buku-kia" },
        ],
    },
    {
        title: "Edukasi keluarga",
        links: [
            { label: "Semua artikel", to: "/edukasi" },
            { label: "Imunisasi", to: "/edukasi?topik=imunisasi-anak" },
            { label: "Pertumbuhan", to: "/edukasi?topik=pertumbuhan-dan-perkembangan-balita" },
        ],
    },
];

export default function OrtuFooter() {
    return (
        <SiteFooter brandHref="/ortu/dashboard" columns={FOOTER_COLUMNS} accountTitle="Akun keluarga">
            <Link
                href="/ortu/profil-anak"
                className="text-[12.5px] text-white/85 hover:text-white transition-colors pl-1"
            >
                Profil anak
            </Link>
            <Link
                href="/ortu/pengingat"
                className="text-[12.5px] text-white/85 hover:text-white transition-colors pl-1"
            >
                Notifikasi & pengingat
            </Link>
            <button
                type="button"
                onClick={() => router.post(route("logout"))}
                className="mt-1 bg-white hover:bg-slate-100 text-[#2E5780] text-[12.5px] font-bold px-4 py-2 rounded-full inline-flex items-center gap-1.5 transition-colors shadow-sm cursor-pointer"
            >
                <LogOut className="w-3.5 h-3.5" />
                <span>Keluar</span>
            </button>
        </SiteFooter>
    );
}
