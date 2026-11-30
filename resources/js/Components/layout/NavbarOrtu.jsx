import { useState, useRef, useEffect } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { Menu, X, User, UserPlus, BookOpen, Bell, LogOut } from 'lucide-react';
import logoImg from '@/Assets/images/Logo.png';
import UnreadNotificationsModal from '@/Components/notifications/UnreadNotificationsModal';

const NAV_ITEMS = [
  { label: 'Beranda', to: '/ortu/dashboard' },
  { label: 'Pertumbuhan', to: '/ortu/pertumbuhan' },
  { label: 'Jadwal', to: '/ortu/jadwal-posyandu' },
  { label: 'Panduan', to: '/ortu/panduan-kunjungan' },
  { label: 'Edukasi', to: '/ortu/edukasi' },
];

const ACCOUNT_LINKS = [
  { label: 'Profil Anak', to: '/ortu/profil-anak', icon: User },
  { label: 'Tambah Profil Anak', to: '/ortu/tambah-anak', icon: UserPlus },
  { label: 'Buku KIA Pendamping', to: '/ortu/buku-kia', icon: BookOpen },
  { label: 'Notifikasi & Pengingat', to: '/ortu/pengingat', icon: Bell },
];

// Navbar orang tua — gaya disamakan dengan navbar Beranda publik
export default function NavbarOrtu({ userName: userNameProp }) {
  const { url, props } = usePage();
  const currentPath = url.split('?')[0];
  // Nama diambil dari akun yang sedang login
  const userName = userNameProp || props.auth?.user?.name || 'Orang Tua';
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  const initial = userName.trim().charAt(0).toUpperCase() || 'N';

  const isActive = (to) => currentPath === to || currentPath.startsWith(`${to}/`);

  // Tutup dropdown akun saat klik di luar area menu
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setDropdownOpen(false);
    setMobileMenuOpen(false);
  }, [currentPath]);

  useEffect(() => {
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') {
        setDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, []);

  const handleLogout = () => {
    setDropdownOpen(false);
    router.post(route('logout'));
  };

  return (
    <header className="w-full pt-5 px-4 sm:px-6 lg:px-8">
      <UnreadNotificationsModal />
      <nav className="max-w-[1224px] px-5 sm:px-8 py-3.5 mx-auto bg-white rounded-full shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-slate-100/80 flex items-center justify-between gap-3 transition-all">
        {/* Kiri: Logo + Brand */}
        <Link href="/ortu/dashboard" className="flex items-center gap-2.5 group shrink-0">
          <img
            src={logoImg}
            alt="Logo Posyanduku"
            className="w-8 h-8 object-contain transition-transform duration-300 group-hover:scale-105"
          />
          <span className="text-[19px] font-bold tracking-tight text-[#315B87]">
            Posyanduku
          </span>
        </Link>

        {/* Tengah: Menu Desktop */}
        <div className="hidden lg:flex items-center gap-6 xl:gap-12">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.to}
              href={item.to}
              className={`relative py-1 text-[14px] font-semibold whitespace-nowrap transition-colors duration-200 ${
                isActive(item.to)
                  ? 'text-[#1D3B58] after:content-[""] after:absolute after:left-0 after:right-0 after:-bottom-0.5 after:h-[2px] after:bg-[#315B87] after:rounded-full'
                  : 'text-[#475569] hover:text-[#315B87]'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>

        {/* Kanan: Tombol Akun + Hamburger Mobile */}
        <div className="flex items-center gap-2">
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => { setDropdownOpen((prev) => !prev); setMobileMenuOpen(false); }}
              aria-label={`Menu akun ${userName}`}
              aria-expanded={dropdownOpen}
              aria-controls="parent-account-menu"
              className="bg-[#315B87] hover:bg-[#234466] text-white rounded-full p-1.5 sm:pl-1.5 sm:pr-5 flex items-center gap-2.5 transition-all duration-200 shadow-sm hover:shadow cursor-pointer shrink-0"
            >
              <span className="w-7 h-7 rounded-full bg-white/20 text-white text-xs font-bold flex items-center justify-center shrink-0">
                {initial}
              </span>
              <span className="hidden sm:block text-[14px] font-semibold truncate sm:max-w-32 xl:max-w-none">
                {userName} - Akun
              </span>
            </button>

            {/* Menu Dropdown Akun */}
            {dropdownOpen && (
              <div
                id="parent-account-menu"
                className="absolute right-0 mt-3 w-60 max-w-[calc(100vw-2rem)] bg-white rounded-[20px] shadow-[0_10px_30px_rgba(0,0,0,0.08)] border border-slate-100 p-2 z-50"
              >
                {ACCOUNT_LINKS.map(({ label, to, icon: Icon }) => (
                  <Link
                    key={to}
                    href={to}
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-[13px] font-semibold text-[#1D3B58] hover:bg-[#F7F5F0] transition-colors"
                  >
                    <Icon className="w-4 h-4 text-[#315B87]" />
                    {label}
                  </Link>
                ))}
                <div className="my-1 border-t border-slate-100" />
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-[13px] font-semibold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Keluar
                </button>
              </div>
            )}
          </div>

          {/* Hamburger Menu Mobile */}
          <button
            type="button"
            onClick={() => { setMobileMenuOpen((prev) => !prev); setDropdownOpen(false); }}
            className="lg:hidden p-2 rounded-full text-[#1D3B58] hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileMenuOpen}
            aria-controls="parent-mobile-navigation"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {/* Dropdown Mobile */}
      {mobileMenuOpen && (
        <div
          id="parent-mobile-navigation"
          className="lg:hidden max-w-[1224px] mx-auto mt-2 bg-white rounded-[24px] p-5 shadow-[0_10px_30px_rgba(0,0,0,0.08)] border border-slate-100 flex flex-col gap-3"
        >
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.to}
              href={item.to}
              onClick={() => setMobileMenuOpen(false)}
              className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                isActive(item.to)
                  ? 'bg-[#C5E3FA]/50 text-[#1D3B58]'
                  : 'text-[#475569] hover:bg-slate-50'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
