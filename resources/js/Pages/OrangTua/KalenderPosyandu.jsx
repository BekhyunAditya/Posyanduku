import { useMemo, useState } from 'react';
import { Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import NavbarOrtu from '@/Components/layout/NavbarOrtu';

const DAYS_OF_WEEK = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

const ACTIVITY_LABELS = {
  penimbangan: 'Penimbangan',
  pemeriksaan: 'Pemeriksaan',
  penyuluhan: 'Penyuluhan',
  imunisasi: 'Imunisasi',
  terpadu: 'Pelayanan Terpadu',
};

function parseMonth(value) {
  const match = /^(\d{4})-(\d{2})$/.exec(String(value ?? ''));
  const year = match ? Number(match[1]) : new Date().getFullYear();
  const month = match ? Number(match[2]) - 1 : new Date().getMonth();

  if (month < 0 || month > 11) {
    return { year: new Date().getFullYear(), month: new Date().getMonth() };
  }

  return { year, month };
}

function shiftMonth({ year, month }, offset) {
  const shifted = new Date(year, month + offset, 1);
  return `${shifted.getFullYear()}-${String(shifted.getMonth() + 1).padStart(2, '0')}`;
}

function buildCalendarGrid(year, month) {
  const leadingEmpty = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cellCount = Math.ceil((leadingEmpty + daysInMonth) / 7) * 7;

  return Array.from({ length: cellCount }, (_, index) => {
    const day = index - leadingEmpty + 1;
    return day > 0 && day <= daysInMonth ? day : null;
  });
}

function dateKey(value) {
  return typeof value === 'string' ? value.slice(0, 10) : '';
}

function formatDate(value) {
  const key = dateKey(value);
  if (!key) return 'Tanggal belum tersedia';

  const [year, month, day] = key.split('-').map(Number);
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(year, month - 1, day));
}

function formatTime(value) {
  return typeof value === 'string' ? value.slice(0, 5).replace(':', '.') : '';
}

function scheduleTime(schedule) {
  const start = formatTime(schedule.start_time);
  const end = formatTime(schedule.end_time);

  if (!start) return 'Waktu belum ditentukan';
  return end ? `${start}–${end} WIB` : `${start} WIB`;
}

export default function KalenderPosyandu({
  schedules = [],
  upcomingSchedules = [],
  nextSchedule: nextScheduleProp = null,
  filters = {},
}) {
  const activeMonth = parseMonth(filters.month);
  const monthKey = `${activeMonth.year}-${String(activeMonth.month + 1).padStart(2, '0')}`;
  const monthStart = new Date(activeMonth.year, activeMonth.month, 1);
  const monthLabel = new Intl.DateTimeFormat('id-ID', {
    month: 'long',
    year: 'numeric',
  }).format(monthStart);
  const calendarCells = buildCalendarGrid(activeMonth.year, activeMonth.month);
  const nextSchedule = nextScheduleProp ?? upcomingSchedules[0] ?? null;

  const schedulesByDay = useMemo(() => {
    const grouped = new Map();

    schedules.forEach((schedule) => {
      const key = dateKey(schedule.scheduled_date);
      if (!key.startsWith(`${monthKey}-`)) return;

      const day = Number(key.slice(8, 10));
      if (!grouped.has(day)) grouped.set(day, []);
      grouped.get(day).push(schedule);
    });

    return grouped;
  }, [schedules, monthKey]);

  const firstMonthSchedule = schedules.find((schedule) =>
    dateKey(schedule.scheduled_date).startsWith(`${monthKey}-`),
  );
  const initialSchedule = [nextSchedule, firstMonthSchedule].find((schedule) =>
    schedule && dateKey(schedule.scheduled_date).startsWith(`${monthKey}-`),
  );
  const [selectedScheduleId, setSelectedScheduleId] = useState(initialSchedule?.id ?? null);

  const selectedSchedule = schedules.find(
    (schedule) => String(schedule.id) === String(selectedScheduleId),
  );
  const activeSchedule = selectedSchedule ?? nextSchedule;
  const location = activeSchedule?.location
    || activeSchedule?.posyandu?.address
    || activeSchedule?.posyandu?.name;
  const requiredItems = Array.isArray(activeSchedule?.required_items)
    ? activeSchedule.required_items
    : [];

  return (
    <div className="min-h-screen bg-[#F7F5F0] flex flex-col pb-14">
      <NavbarOrtu />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          <section className="lg:col-span-8 bg-white rounded-[28px] p-7 sm:p-9 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
            <h1 className="text-2xl sm:text-[32px] font-bold text-[#2E5780] tracking-tight">
              Kalender Kegiatan Posyandu
            </h1>

            <div className="mt-2.5 flex items-center justify-between gap-3">
              <h2 className="text-lg sm:text-[21px] font-medium text-[#2E5780] capitalize">
                {monthLabel}
              </h2>
              <div className="flex gap-2">
                <Link
                  href={route('ortu.schedules.index', { month: shiftMonth(activeMonth, -1) })}
                  aria-label="Bulan sebelumnya"
                  className="rounded-full border border-slate-200 p-2 text-[#2E5780] hover:bg-slate-50"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href={route('ortu.schedules.index', { month: shiftMonth(activeMonth, 1) })}
                  aria-label="Bulan berikutnya"
                  className="rounded-full border border-slate-200 p-2 text-[#2E5780] hover:bg-slate-50"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-2 sm:gap-2.5 mt-6">
              {DAYS_OF_WEEK.map((dayName) => (
                <div key={dayName} className="text-[11px] font-medium text-slate-600 pl-1">
                  {dayName}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-2 sm:gap-2.5 mt-2">
              {calendarCells.map((day, index) => {
                if (day === null) {
                  return <div key={`empty-${index}`} className="h-12 sm:h-14 rounded-xl bg-[#F7F5F0]" />;
                }

                const daySchedules = schedulesByDay.get(day) ?? [];
                const selected = daySchedules.some(
                  (schedule) => String(schedule.id) === String(selectedScheduleId),
                );
                const hasSchedules = daySchedules.length > 0;

                return (
                  <button
                    key={day}
                    type="button"
                    disabled={!hasSchedules}
                    aria-pressed={selected}
                    onClick={() => setSelectedScheduleId(daySchedules[0].id)}
                    className={`h-12 sm:h-14 rounded-xl p-2 flex flex-col justify-between items-start text-left transition-all ${
                      selected
                        ? 'bg-[#2E5780] text-white shadow-sm'
                        : hasSchedules
                          ? 'bg-[#B5D5F0] text-[#1D3B58] hover:opacity-95'
                          : 'bg-[#F7F5F0] text-[#1D3B58] cursor-default'
                    } ${hasSchedules ? 'cursor-pointer ring-offset-1 focus:outline-none focus:ring-2 focus:ring-[#2E5780]' : ''}`}
                  >
                    <span className="text-[11px] sm:text-xs font-medium leading-none">{day}</span>
                    {hasSchedules && (
                      <span className={`text-[9px] sm:text-[10px] font-medium leading-none truncate w-full ${selected ? 'text-white/95' : 'text-[#1D3B58]'}`}>
                        {daySchedules.length > 1 ? `${daySchedules.length} kegiatan` : 'Posyandu'}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <p className="mt-5 text-xs text-slate-600" aria-live="polite">
              {schedulesByDay.size > 0
                ? `${schedulesByDay.size} tanggal memiliki kegiatan pada bulan ini.`
                : 'Belum ada kegiatan yang dipublikasikan untuk bulan ini.'}
            </p>

            <div className="mt-5">
              <Link
                href={route('ortu.visit-guide.index')}
                className="inline-block bg-[#2E5780] hover:bg-[#234466] text-white text-xs sm:text-[13px] font-semibold px-6 py-2.5 rounded-full transition-colors"
              >
                Buka checklist kesiapan
              </Link>
            </div>
          </section>

          <aside className="lg:col-span-4 bg-white rounded-[28px] p-7 sm:p-8 shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
            {activeSchedule ? (
              <>
                <h2 className="text-xl sm:text-[22px] font-bold text-[#2E5780] tracking-tight">
                  {selectedSchedule ? 'Kegiatan pada tanggal ini' : 'Kegiatan terdekat'}
                </h2>
                <p className="text-lg sm:text-[21px] font-bold text-[#F3831E] mt-3">
                  {formatDate(activeSchedule.scheduled_date)}
                </p>
                <h3 className="text-lg sm:text-[20px] font-bold text-[#2E5780] leading-snug mt-3">
                  {activeSchedule.title}
                </h3>
                <p className="text-base sm:text-[18px] font-bold italic text-[#2E5780] mt-3.5">
                  {scheduleTime(activeSchedule)}
                </p>
                <p className="text-xs sm:text-[13px] font-medium text-[#2E5780] mt-3">
                  {location || 'Lokasi belum ditentukan'}
                </p>
                {activeSchedule.activity_type && (
                  <p className="mt-2 text-xs font-semibold text-slate-500">
                    {ACTIVITY_LABELS[activeSchedule.activity_type] ?? activeSchedule.activity_type}
                  </p>
                )}

                <hr className="border-t-2 border-[#F3831E] my-5" />
                <h3 className="text-lg sm:text-[20px] font-bold text-[#2E5780] tracking-tight">
                  Yang perlu dibawa
                </h3>
                {requiredItems.length > 0 ? (
                  <ul className="mt-4 space-y-3.5">
                    {requiredItems.map((item, index) => (
                      <li key={`${item}-${index}`} className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded-full bg-[#2E5780] shrink-0" aria-hidden="true" />
                        <span className="text-xs sm:text-[13px] font-semibold text-[#2E5780] leading-snug">{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-sm text-slate-600">Belum ada daftar perlengkapan untuk kegiatan ini.</p>
                )}
              </>
            ) : (
              <>
                <h2 className="text-xl sm:text-[22px] font-bold text-[#2E5780] tracking-tight">
                  Belum ada jadwal
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  Jadwal kegiatan Posyandu yang dipublikasikan akan muncul di sini.
                </p>
              </>
            )}
          </aside>
        </div>
      </main>
    </div>
  );
}
