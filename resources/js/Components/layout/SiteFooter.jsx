import { Link } from "@inertiajs/react";
import { ArrowUp } from "lucide-react";
import Logo from "@/Assets/images/Logo.png";

// Kerangka footer Posyanduku (dipakai footer publik & footer orang tua).
// - brandHref : tujuan logo
// - columns   : [{ title, links: [{ label, to }] }]
// - children  : isi kolom terakhir (mis. tombol akun)
export default function SiteFooter({ brandHref = "/", columns, accountTitle, children }) {
    const columnSpan = columns.length >= 3 ? "lg:col-span-2" : "lg:col-span-3";

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    return (
        <footer className="bg-[#2E5780] text-white">
            <div className="max-w-[1224px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-6">
                    {/* Kolom Brand */}
                    <div className="lg:col-span-4">
                        <Link href={brandHref} className="inline-flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center p-1">
                                <img
                                    src={Logo}
                                    alt="Logo Posyanduku"
                                    className="w-full h-full object-contain"
                                />
                            </div>
                            <span className="text-[20px] font-bold tracking-tight text-white">
                                Posyanduku
                            </span>
                        </Link>
                        <p className="mt-3.5 text-[13px] text-white/80 leading-relaxed">
                            Lebih Mudah Memantau,
                            <br />
                            Lebih Tenang Mendampingi.
                        </p>
                    </div>

                    {/* Kolom Tautan */}
                    {columns.map((column) => (
                        <div key={column.title} className={columnSpan}>
                            <h4 className="text-[13.5px] font-bold text-white mb-3">
                                {column.title}
                            </h4>
                            <ul className="space-y-2 text-[12.5px] text-white/80">
                                {column.links.map((link) => (
                                    <li key={link.label}>
                                        <Link
                                            href={link.to}
                                            className="hover:text-white transition-colors"
                                        >
                                            {link.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}

                    {/* Kolom Akun */}
                    <div className="lg:col-span-2">
                        <h4 className="text-[13.5px] font-bold text-white mb-3">
                            {accountTitle}
                        </h4>
                        <div className="flex flex-col items-start gap-2.5">{children}</div>
                    </div>
                </div>

                {/* Garis Bawah & Copyright */}
                <div className="mt-10 pt-5 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px] text-white/75">
                    <p>© 2026 Posyanduku</p>
                    <button
                        type="button"
                        onClick={scrollToTop}
                        className="inline-flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer"
                    >
                        <span>Kembali ke atas</span>
                        <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                </div>
            </div>
        </footer>
    );
}
