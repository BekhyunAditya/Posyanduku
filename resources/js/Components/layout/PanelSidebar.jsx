import { Dialog, DialogBackdrop, DialogPanel } from '@headlessui/react';
import { useEffect, useState } from 'react';
import { Link, router } from '@inertiajs/react';
import { Menu, User, X } from 'lucide-react';
import LogoPutih from '@/Assets/images/logo-putih.svg';

// Sidebar bersama untuk Ruang Kader & Ruang Admin, agar tampilannya seragam.
// - title      : judul ruang (mis. "Kader Posyandu", "Ruang Admin")
// - homeHref   : tujuan saat brand diklik
// - menuItems  : [{ key, label, href, active }]
// - profile    : { name, detail }
export default function PanelSidebar({ title, homeHref, menuItems, profile }) {
    const [mobileOpen, setMobileOpen] = useState(false);

    useEffect(() => {
        const desktop = window.matchMedia('(min-width: 1024px)');
        const closeOnDesktop = () => {
            if (desktop.matches) setMobileOpen(false);
        };
        desktop.addEventListener('change', closeOnDesktop);
        return () => desktop.removeEventListener('change', closeOnDesktop);
    }, []);

    const handleLogout = () => {
        try {
            localStorage.removeItem('posyanduku_user_role');
        } catch {
            // abaikan jika localStorage tidak tersedia
        }
        router.post(route('logout'));
    };

    const SidebarContent = () => (
        <div className="relative flex flex-col justify-between h-full w-full bg-[#2E5780] text-white px-5 py-7 overflow-hidden max-lg:overflow-y-auto max-lg:overscroll-contain select-none font-['Plus_Jakarta_Sans',sans-serif]">
            {/* Watermark Logo Posyanduku (putih) di Pojok Kiri Bawah */}
            <img
                src={LogoPutih}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute -left-10 -bottom-8 w-[290px] max-w-none opacity-[0.08]"
            />

            {/* Bagian Atas: Brand & Menu Navigasi */}
            <div className="relative z-10">
                <div className="px-2 mb-8">
                    <Link href={homeHref} className="block">
                        <span className="block text-[26px] font-extrabold tracking-tight leading-none text-white">
                            Posyanduku
                        </span>
                        <span className="block mt-1.5 text-[14px] font-medium text-white/90">
                            {title}
                        </span>
                    </Link>
                </div>

                <nav className="space-y-1.5" aria-label={`Navigasi ${title}`}>
                    {menuItems.map((item) => (
                        <Link
                            key={item.key}
                            href={item.href}
                            onClick={() => setMobileOpen(false)}
                            aria-current={item.active ? 'page' : undefined}
                            className={`block px-4 py-3 rounded-[14px] text-[15px] transition-all duration-200 ${
                                item.active
                                    ? 'bg-[#B5D5F0] text-[#1D3B58] font-bold shadow-sm'
                                    : 'text-white/90 font-semibold hover:bg-white/10 hover:text-white'
                            }`}
                        >
                            {item.label}
                        </Link>
                    ))}
                </nav>
            </div>

            {/* Bagian Bawah: Kartu Profil + Keluar */}
            <div className="relative z-10 mt-8 bg-[#1E3F60]/75 backdrop-blur-sm border border-white/10 rounded-[20px] p-4 shadow-lg">
                <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-white flex items-center justify-center shrink-0 text-[#2E5780]">
                        <User className="w-6 h-6 fill-[#2E5780]" />
                    </div>
                    <div className="min-w-0">
                        <p className="text-[14px] font-bold text-white truncate">
                            {profile.name}
                        </p>
                        <p className="text-[11.5px] text-white/80 truncate">
                            {profile.detail}
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-3.5 w-full text-center bg-[#366491] hover:bg-[#4173A4] text-white text-[14px] font-bold py-2 rounded-full transition-colors duration-200 shadow-sm cursor-pointer"
                >
                    Keluar
                </button>
            </div>
        </div>
    );

    return (
        <>
            {/* Top Bar Mobile */}
            <div className="lg:hidden sticky top-0 z-40 bg-[#2E5780] text-white px-4 py-3 flex items-center justify-between shadow-md font-['Plus_Jakarta_Sans',sans-serif]">
                <div>
                    <span className="text-lg font-extrabold tracking-tight">Posyanduku</span>
                    <span className="ml-2 text-xs text-white/80">{title}</span>
                </div>
                <button
                    type="button"
                    onClick={() => setMobileOpen((prev) => !prev)}
                    className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
                    aria-label={`Buka menu ${title}`}
                    aria-expanded={mobileOpen}
                >
                    {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
            </div>

            {/* Sidebar Desktop (tetap di kiri) */}
            <aside className="hidden lg:block lg:w-[260px] lg:shrink-0">
                <div className="fixed top-0 left-0 bottom-0 w-[260px] z-20">
                    <SidebarContent />
                </div>
            </aside>

            {/* Drawer Mobile */}
            {mobileOpen && (
                <Dialog
                    open={mobileOpen}
                    onClose={setMobileOpen}
                    aria-label={`Navigasi ${title}`}
                    className="lg:hidden fixed inset-0 z-50 flex"
                >
                    <DialogBackdrop className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs" />
                    <DialogPanel className="relative w-[290px] max-w-[90vw] h-dvh z-10 shadow-xl">
                        <button
                            type="button"
                            onClick={() => setMobileOpen(false)}
                            className="absolute top-4 right-4 z-20 p-1.5 rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
                            aria-label={`Tutup menu ${title}`}
                        >
                            <X className="w-5 h-5" />
                        </button>
                        <SidebarContent />
                    </DialogPanel>
                </Dialog>
            )}
        </>
    );
}
