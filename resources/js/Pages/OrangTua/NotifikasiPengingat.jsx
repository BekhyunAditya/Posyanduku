import OrtuFooter from '@/Components/layout/OrtuFooter';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link, router } from '@inertiajs/react';
import { Check } from 'lucide-react';
import NavbarOrtu from '@/Components/layout/NavbarOrtu';

const NOTIFICATION_STORAGE_KEY = 'posyanduku_notifications_enabled';

const MONTH_NAMES = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

function formatNotificationDate(value) {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return '';
  return `${date.getDate()} ${MONTH_NAMES[date.getMonth()]}`;
}

export default function NotifikasiPengingat() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loadState, setLoadState] = useState('loading');
  const [isMarking, setIsMarking] = useState(false);

  useEffect(() => {
    let isActive = true;

    axios.get(route('notifications.unread'), {
      headers: { Accept: 'application/json' },
    }).then(({ data }) => {
      if (!isActive) return;
      setNotifications(Array.isArray(data.notifications) ? data.notifications : []);
      setUnreadCount(data.unread_count ?? 0);
      setLoadState('ready');
    }).catch(() => {
      if (isActive) setLoadState('error');
    });

    return () => {
      isActive = false;
    };
  }, []);

  const syncUnreadBadge = () => {
    router.reload({ only: ['unreadNotificationsCount'] });
  };

  const handleMarkAsRead = async (notificationId) => {
    setIsMarking(true);
    try {
      const { data } = await axios.patch(
        route('notifications.read', notificationId),
        {},
        { headers: { Accept: 'application/json' } },
      );
      setNotifications((prev) => prev.filter((item) => item.id !== notificationId));
      setUnreadCount(data.unread_count ?? 0);
      syncUnreadBadge();
    } catch {
      setLoadState('error');
    } finally {
      setIsMarking(false);
    }
  };

  const handleMarkAllAsRead = async () => {
    setIsMarking(true);
    try {
      await axios.patch(route('notifications.read-all'), {}, { headers: { Accept: 'application/json' } });
      setNotifications([]);
      setUnreadCount(0);
      syncUnreadBadge();
    } catch {
      setLoadState('error');
    } finally {
      setIsMarking(false);
    }
  };

  const [isNotifEnabled, setIsNotifEnabled] = useState(() => {
    try {
      return localStorage.getItem(NOTIFICATION_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(NOTIFICATION_STORAGE_KEY, String(isNotifEnabled));
    } catch {
      // Abaikan jika localStorage tidak tersedia
    }
  }, [isNotifEnabled]);

  const handleToggleNotification = async () => {
    const nextState = !isNotifEnabled;
    setIsNotifEnabled(nextState);

    if (nextState && 'Notification' in window && Notification.permission === 'default') {
      try {
        await Notification.requestPermission();
      } catch {
        // Abaikan jika browser memblokir permintaan izin
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#1E293B] font-['Plus_Jakarta_Sans',sans-serif] flex flex-col">
      {/* Floating Navbar Orang Tua */}
      <NavbarOrtu />

      {/* Konten Utama */}
      <main className="flex-1 max-w-[1224px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        {/* Judul Halaman */}
        <h1 className="text-2xl sm:text-[32px] font-extrabold text-[#2E5780] tracking-tight">
          Notifikasi & Pengingat
        </h1>

        {/* Tata Letak 2 Kolom */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 mt-6 items-start">

          {/* Kolom Kiri: Daftar Notifikasi dari Backend */}
          <div className="lg:col-span-7 space-y-5">

            {loadState === 'loading' && (
              <section className="bg-white rounded-[24px] p-7 shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
                <p className="text-sm text-slate-500">Memuat notifikasi…</p>
              </section>
            )}

            {loadState === 'error' && (
              <section role="alert" className="bg-white rounded-[24px] p-7 shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
                <p className="text-sm text-[#1D3B58]">
                  Notifikasi belum berhasil dimuat. Silakan muat ulang halaman.
                </p>
              </section>
            )}

            {loadState === 'ready' && notifications.length === 0 && (
              <section className="bg-white rounded-[24px] p-7 shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
                <h2 className="text-lg sm:text-[19px] font-bold text-[#2E5780]">
                  Belum ada notifikasi baru
                </h2>
                <p className="text-sm text-slate-500 mt-2">
                  Pengingat jadwal posyandu dan hasil pengukuran akan muncul di sini.
                </p>
              </section>
            )}

            {loadState === 'ready' && notifications.length > 0 && (
              <div className="flex items-center justify-between gap-3">
                <span className="inline-block bg-[#BBDDF7] text-[#1D3B58] text-xs font-semibold px-3.5 py-1 rounded-full">
                  {unreadCount} belum dibaca
                </span>
                <button
                  type="button"
                  onClick={handleMarkAllAsRead}
                  disabled={isMarking}
                  className="text-xs font-bold text-[#2E5780] hover:underline disabled:opacity-60 cursor-pointer"
                >
                  Tandai semua dibaca
                </button>
              </div>
            )}

            {notifications.map((notification) => (
              <section
                key={notification.id}
                className="bg-white rounded-[24px] p-7 shadow-[0_4px_20px_rgba(0,0,0,0.04)]"
              >
                <h2 className="text-lg sm:text-[19px] font-bold text-[#2E5780]">
                  {notification.title}
                </h2>

                {formatNotificationDate(notification.created_at) && (
                  <div className="mt-3">
                    <span className="inline-block bg-[#2E5780] text-white text-sm sm:text-base font-semibold px-4 py-1 rounded-full">
                      {formatNotificationDate(notification.created_at)}
                    </span>
                  </div>
                )}

                <p className="text-sm sm:text-[15px] font-bold text-[#2E5780] mt-3.5">
                  {notification.message}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  {notification.url && (
                    <Link
                      href={notification.url}
                      className="inline-block border border-[#2E5780] text-[#2E5780] hover:bg-slate-50 text-xs font-semibold px-8 py-2 rounded-full transition-colors"
                    >
                      Buka
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => handleMarkAsRead(notification.id)}
                    disabled={isMarking}
                    className="text-xs font-semibold text-[#2E5780] hover:underline disabled:opacity-60 cursor-pointer"
                  >
                    Tandai dibaca
                  </button>
                </div>
              </section>
            ))}

          </div>

          {/* Kolom Kanan: Kartu Biru Nyalakan Notifikasi */}
          <aside className="lg:col-span-5 bg-[#2E5780] rounded-[24px] p-8 sm:p-9 text-white shadow-[0_6px_24px_rgba(46,87,128,0.16)]">
            <h2 className="text-2xl sm:text-[32px] font-bold leading-[1.22] tracking-tight">
              Nyalakan
              <br />
              Notifikasi ??
            </h2>

            <p className="text-xs sm:text-sm font-semibold italic text-white/95 mt-4 leading-relaxed">
              Pengingat kecil,
              <br />
              pendampingan berlanjut.
            </p>

            {/* Kontrol Checkbox Interaktif */}
            <button
              type="button"
              onClick={handleToggleNotification}
              aria-pressed={isNotifEnabled}
              className="mt-7 flex items-center gap-3.5 text-left group cursor-pointer focus:outline-none"
            >
              <span
                className={`w-7 h-7 rounded-lg border-2 border-white flex items-center justify-center shrink-0 transition-colors ${
                  isNotifEnabled
                    ? 'bg-white text-[#2E5780]'
                    : 'bg-transparent group-hover:bg-white/10'
                }`}
              >
                {isNotifEnabled && <Check className="w-4 h-4 stroke-[3]" />}
              </span>

              <span className="text-sm sm:text-[15px] font-semibold text-white">
                Nyalakan Notifikasi
              </span>
            </button>

            {isNotifEnabled && (
              <p className="text-[11px] text-white/80 mt-3">
                Pengingat jadwal posyandu dan hasil pengukuran aktif.
              </p>
            )}
          </aside>

        </div>
      </main>

      <OrtuFooter />
    </div>
  );
}