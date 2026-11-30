import { Dialog, DialogPanel, DialogTitle } from '@headlessui/react';
import axios from 'axios';
import { Link, router, usePage } from '@inertiajs/react';
import { useCallback, useEffect, useState } from 'react';
import { X } from 'lucide-react';

const SESSION_STORAGE_KEY = 'posyanduku_unread_notifications_modal_shown';

function wasModalShownThisSession() {
  try {
    return window.sessionStorage.getItem(SESSION_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function markModalShownThisSession() {
  try {
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, 'true');
  } catch {
    // The modal still works when browser storage is unavailable.
  }
}

export default function UnreadNotificationsModal() {
  const { auth } = usePage().props;
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (auth?.user?.role !== 'orang_tua' || wasModalShownThisSession()) {
      return undefined;
    }

    let isActive = true;

    axios.get(route('notifications.unread'), {
      headers: { Accept: 'application/json' },
    }).then(({ data }) => {
      if (!isActive || !Array.isArray(data.notifications) || data.notifications.length === 0) {
        return;
      }

      setNotifications(data.notifications.slice(0, 3));
      setIsOpen(true);
    }).catch(() => {
      // A failed read-only request leaves the page usable; a later page load can retry.
    });

    return () => {
      isActive = false;
    };
  }, [auth?.user?.role]);

  const closeModal = useCallback(() => {
    markModalShownThisSession();
    setIsOpen(false);
  }, []);

  const markDisplayedAsRead = async () => {
    setIsSubmitting(true);
    setError('');

    try {
      await Promise.all(notifications.map((notification) => axios.patch(
        route('notifications.read', notification.id),
        {},
        { headers: { Accept: 'application/json' } },
      )));
      markModalShownThisSession();
      setIsOpen(false);
      router.reload({ only: ['unreadNotificationsCount'] });
    } catch {
      setError('Notifikasi belum dapat ditandai. Silakan coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const goToAllNotifications = () => {
    markModalShownThisSession();
    setIsOpen(false);
  };

  if (!isOpen) {
    return null;
  }

  return (
    <Dialog
      open={isOpen}
      onClose={closeModal}
      aria-modal="true"
      aria-labelledby="unread-notifications-title"
      className="relative z-[100]"
    >
      <div className="fixed inset-0 bg-[#1D3B58]/45 backdrop-blur-[2px]" aria-hidden="true" />
      <div className="fixed inset-0 flex items-center justify-center overflow-y-auto p-4 sm:p-6">
        <DialogPanel className="w-full max-w-lg rounded-[24px] bg-white p-5 shadow-[0_20px_60px_rgba(29,59,88,0.22)] sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#F3831E]">Pengingat PosyanduKu</p>
              <DialogTitle id="unread-notifications-title" className="mt-1 text-xl font-bold text-[#1D3B58] sm:text-2xl">
                Ada notifikasi untuk Anda
              </DialogTitle>
            </div>
            <button
              type="button"
              onClick={closeModal}
              aria-label="Tutup notifikasi"
              className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100 hover:text-[#1D3B58] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2E5780]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <ul className="mt-5 space-y-3">
            {notifications.map((notification) => (
              <li key={notification.id} className="rounded-2xl border border-slate-100 bg-[#F8FAFC] p-4">
                <h3 className="font-semibold text-[#1D3B58]">{notification.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{notification.message}</p>
              </li>
            ))}
          </ul>

          {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}

          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={closeModal}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-[#1D3B58] transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2E5780]"
            >
              Tutup
            </button>
            <Link
              href={route('ortu.notifications.index')}
              onClick={goToAllNotifications}
              className="rounded-xl border border-[#2E5780] px-4 py-2.5 text-center text-sm font-semibold text-[#2E5780] transition hover:bg-blue-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2E5780]"
            >
              Lihat semua
            </Link>
            <button
              type="button"
              onClick={markDisplayedAsRead}
              disabled={isSubmitting}
              className="rounded-xl bg-[#2E5780] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#234466] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2E5780] focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60"
            >
              {isSubmitting ? 'Memproses…' : 'Tandai sudah dibaca'}
            </button>
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  );
}
