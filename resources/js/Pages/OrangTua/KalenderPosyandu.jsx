import OrtuFooter from '@/Components/layout/OrtuFooter';
import { useState } from 'react';
import { Link } from '@inertiajs/react';
import NavbarOrtu from '@/Components/layout/NavbarOrtu';

const DAYS_OF_WEEK = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

const MONTH_NAMES = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

function buildCalendarGrid(year, month) {
  const daysInMonth = new Date(year, month, 0).getDate();
  const leadingEmpty = (new Date(year, month - 1, 1).getDay() + 6) % 7;
  const cells = Array.from({ length: leadingEmpty }, (_, index) => ({ key: `empty-start-${index}`, day: null }));
  for (let day = 1; day <= daysInMonth; day += 1) cells.push({ key: `day-${day}`, day });
  while (cells.length < 42) cells.push({ key: `empty-end-${cells.length}`, day: null });
  return cells;
}

function formatDate(value) {
  if (!value) return '';
  const [year, month, day] = String(value).slice(0, 10).split('-').map(Number);
  return year && month && day ? `${day} ${MONTH_NAMES[month - 1]} ${year}` : '';
}

function scheduleEvent(schedule, nextSchedule) {
  if (!schedule) return null;
  const isNext = schedule.id === nextSchedule?.id;
  const timeRange = [schedule.start_time, schedule.end_time]
    .filter(Boolean)
    .map((time) => String(time).slice(0, 5))
    .join(' – ');
  return {
    day: Number(String(schedule.scheduled_date).slice(8, 10)),
    badgeLabel: isNext ? 'Posyandu' : '',
    variant: isNext ? 'primary' : 'secondary',
    headerTitle: isNext ? 'Kegiatan Terdekat' : 'Kegiatan Terjadwal',
    tanggalLengkap: formatDate(schedule.scheduled_date),
    judulKegiatan: schedule.title,
    waktu: timeRange ? `${timeRange} WIB` : 'Waktu belum ditentukan',
    lokasi: [schedule.location, schedule.posyandu?.name].filter(Boolean).join(' '),
    perlengkapan: schedule.required_items ?? [],
  };
}

export default function KalenderPosyandu({ schedules = [], nextSchedule = null, filters = {} }) {
  const now = new Date();
  const [year, month] = (filters.month || `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`).split('-').map(Number);
  const events = schedules
    .map((schedule) => scheduleEvent(schedule, nextSchedule))
    .filter((event) => event && event.day > 0)
    .reduce((map, event) => ({ ...map, [event.day]: event }), {});
  const nextDay = Number(String(nextSchedule?.scheduled_date ?? '').slice(8, 10));
  const defaultDay = events[nextDay] ? nextDay : (Object.keys(events).map(Number)[0] ?? 1);
  const [selectedDay, setSelectedDay] = useState(defaultDay);
  const calendarCells = buildCalendarGrid(year, month);
  const activeEvent = events[selectedDay]
    || (nextSchedule ? scheduleEvent(nextSchedule, nextSchedule) : null);

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#1E293B] font-['Plus_Jakarta_Sans',sans-serif] flex flex-col">
      {/* Floating Navbar Orang Tua (Menu "Jadwal" otomatis aktif) */}
      <NavbarOrtu />

      {/* Konten Utama */}
      <main className="flex-1 max-w-[1224px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">

          {/* Kolom Kiri: Kartu Kalender Kegiatan Posyandu */}
          <section className="lg:col-span-8 bg-white rounded-[28px] p-7 sm:p-9 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
            <h1 className="text-2xl sm:text-[32px] font-extrabold text-[#2E5780] tracking-tight">
              Kalender Kegiatan Posyandu
            </h1>

            <h2 className="text-lg sm:text-[21px] font-medium text-[#2E5780] mt-2.5">
              Bulan {MONTH_NAMES[month - 1] || MONTH_NAMES[0]} {year}
            </h2>

            {/* Header Nama Hari */}
            <div className="grid grid-cols-7 gap-1 sm:gap-2.5 mt-6">
              {DAYS_OF_WEEK.map((dayName) => (
                <div
                  key={dayName}
                  className="text-[11px] font-medium text-slate-600 pl-1"
                >
                  {dayName}
                </div>
              ))}
            </div>

            {/* Kisi Tanggal (6 Baris x 7 Kolom) */}
            <div className="grid grid-cols-7 gap-1 sm:gap-2.5 mt-2">
              {calendarCells.map((cell) => {
                if (!cell.day) {
                  return (
                    <div
                      key={cell.key}
                      className="h-12 sm:h-14 rounded-xl bg-[#F7F5F0]"
                    />
                  );
                }

                const eventInfo = events[cell.day];
                const isPrimaryEvent = eventInfo?.variant === 'primary';
                const isSecondaryEvent = eventInfo?.variant === 'secondary';
                const isClickable = Boolean(eventInfo);

                let cellStyle = 'bg-[#F7F5F0] text-[#1D3B58]';
                if (isPrimaryEvent) {
                  cellStyle = 'bg-[#2E5780] text-white shadow-sm';
                } else if (isSecondaryEvent) {
                  cellStyle = 'bg-[#B5D5F0] text-[#1D3B58]';
                }

                return (
                  <button
                    key={cell.key}
                    type="button"
                    disabled={!isClickable}
                    onClick={() => isClickable && setSelectedDay(cell.day)}
                    className={`h-12 sm:h-14 rounded-xl min-w-0 p-1 sm:p-2 flex flex-col justify-between items-start text-left transition-all ${cellStyle} ${
                      isClickable
                        ? 'cursor-pointer hover:opacity-95 ring-offset-1 focus:outline-none focus:ring-2 focus:ring-[#2E5780]'
                        : 'cursor-default'
                    } ${
                      selectedDay === cell.day && isSecondaryEvent
                        ? 'ring-2 ring-[#2E5780]'
                        : ''
                    }`}
                  >
                    <span className="text-[11px] sm:text-xs font-medium leading-none">
                      {cell.day}
                    </span>

                    {eventInfo?.badgeLabel && (
                      <span className="text-[9px] sm:text-[10px] font-medium text-white/95 leading-none truncate w-full">
                        {eventInfo.badgeLabel}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Tombol Bawah */}
            <div className="mt-7">
              <Link
                href="/ortu/panduan-kunjungan"
                className="inline-block bg-[#2E5780] hover:bg-[#234466] text-white text-xs sm:text-[13px] font-semibold px-6 py-2.5 rounded-full transition-colors"
              >
                Lihat Kalender Posyandu
              </Link>
            </div>
          </section>

          {/* Kolom Kanan: Kartu Kegiatan Terdekat & Yang Perlu Dibawa */}
          <aside className="lg:col-span-4 bg-white rounded-[28px] p-7 sm:p-8 shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
            <h2 className="text-xl sm:text-[22px] font-bold text-[#2E5780] tracking-tight">
              {activeEvent?.headerTitle || 'Kegiatan Terdekat'}
            </h2>

            <p className="text-lg sm:text-[21px] font-bold text-[#F3831E] mt-3">
              {activeEvent?.tanggalLengkap || 'Belum ada kegiatan terjadwal'}
            </p>

            <h3 className="text-lg sm:text-[20px] font-bold text-[#2E5780] leading-snug mt-3">
              {activeEvent?.judulKegiatan || 'Jadwal Posyandu belum tersedia'}
            </h3>

            <p className="text-base sm:text-[18px] font-bold italic text-[#2E5780] mt-3.5">
              {activeEvent?.waktu || 'Waktu belum ditentukan'}
            </p>

            <p className="text-xs sm:text-[13px] font-medium text-[#2E5780] mt-3">
              {activeEvent?.lokasi || 'Lokasi belum ditentukan'}
            </p>

            {/* Garis Pemisah Oranye */}
            <hr className="border-t-2 border-[#F3831E] my-5" />

            {/* Daftar Perlengkapan */}
            <h3 className="text-lg sm:text-[20px] font-bold text-[#2E5780] tracking-tight">
              Yang perlu dibawa
            </h3>

            <ul className="mt-4 space-y-3.5">
              {(activeEvent?.perlengkapan ?? []).map((item, idx) => (
                <li key={idx} className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#2E5780] shrink-0" />
                  <span className="text-xs sm:text-[13px] font-semibold text-[#2E5780] leading-snug">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
            {/* Tombol Pintasan ke Checklist Kesiapan */}
            <div className="mt-6 flex justify-center">
              <Link
                href="/ortu/panduan-kunjungan"
                className="bg-[#2E5780] hover:bg-[#234466] text-white text-xs sm:text-[13px] font-semibold px-7 py-3 rounded-2xl transition-colors text-center"
              >
                Buka checklist kesiapan
              </Link>
            </div>
          </aside>

        </div>
      </main>

      <OrtuFooter />
    </div>
  );
}
