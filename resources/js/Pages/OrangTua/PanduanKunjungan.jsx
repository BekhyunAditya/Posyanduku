import OrtuFooter from '@/Components/layout/OrtuFooter';
import { Link, router } from '@inertiajs/react';
import { Users, ClipboardCheck, Shield, Check } from 'lucide-react';
import NavbarOrtu from '@/Components/layout/NavbarOrtu';

const MONTH_NAMES = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

const PHASES = [
  { key: 'sebelum', title: 'Sebelum kunjungan', icon: Users },
  { key: 'saat', title: 'Saat kunjungan', icon: ClipboardCheck },
  { key: 'sesudah', title: 'Sesudah kunjungan', icon: Shield },
];

function formatDate(value) {
  if (!value) return '';
  const [year, month, day] = String(value).slice(0, 10).split('-').map(Number);
  return year && month && day ? `${day} ${MONTH_NAMES[month - 1]} ${year}` : '';
}

function formatTimeRange(schedule) {
  const range = [schedule?.start_time, schedule?.end_time]
    .filter(Boolean)
    .map((time) => String(time).slice(0, 5))
    .join(' – ');
  return range ? `${range} WIB` : 'Waktu belum ditentukan';
}

export default function PanduanKunjungan({
  children = [],
  selectedChildId = null,
  upcomingSchedules = [],
  selectedSchedule = null,
  groupedGuide = {},
  progress = { completed: 0, total: 0 },
  followUps = [],
}) {
  const selectedChild = children.find((child) => child.id === selectedChildId) ?? null;
  const isComplete = progress.total > 0 && progress.completed === progress.total;

  const reloadGuide = (params) => {
    router.get(route('ortu.visit-guide.index'), params, {
      preserveState: true,
      preserveScroll: true,
    });
  };

  const handleSelectChild = (childId) => {
    reloadGuide({ child_id: childId });
  };

  const handleSelectSchedule = (scheduleId) => {
    reloadGuide({ child_id: selectedChildId, schedule_id: scheduleId });
  };

  const handleToggleStep = (templateId, nextChecked) => {
    if (!selectedChildId) return;

    router.post(
      route('ortu.checklist.toggle'),
      {
        child_id: selectedChildId,
        posyandu_schedule_id: selectedSchedule?.id ?? null,
        checklist_template_id: templateId,
        is_completed: nextChecked,
      },
      { preserveScroll: true, preserveState: true },
    );
  };

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#1E293B] font-['Plus_Jakarta_Sans',sans-serif] flex flex-col">
      {/* Floating Navbar Orang Tua */}
      <NavbarOrtu />

      {/* Konten Utama */}
      <main className="flex-1 max-w-[1224px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">

          {/* Kolom Kiri: Kartu Checklist Kesiapan */}
          <section className="lg:col-span-8 bg-white rounded-[28px] p-7 sm:p-9 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
            <h1 className="text-2xl sm:text-[32px] font-extrabold text-[#2E5780] tracking-tight">
              Checklist Kesiapan
            </h1>

            {children.length === 0 ? (
              <div className="mt-6 rounded-2xl bg-[#F7F5F0] p-5 text-sm text-[#1D3B58]">
                <p>Belum ada profil anak. Tambahkan profil anak untuk mulai menyiapkan kunjungan posyandu.</p>
                <Link
                  href={route('ortu.children.create')}
                  className="mt-3 inline-block font-bold text-[#2E5780] hover:underline"
                >
                  Tambah profil anak →
                </Link>
              </div>
            ) : (
              <>
                {/* Pilih anak (hanya jika lebih dari satu) */}
                {children.length > 1 && (
                  <>
                    <h2 className="text-base sm:text-[18px] font-bold text-[#1E293B] mt-5">
                      Pilih anak
                    </h2>
                    <div className="flex flex-wrap gap-2.5 mt-3">
                      {children.map((child) => {
                        const isSelected = child.id === selectedChildId;

                        return (
                          <button
                            key={child.id}
                            type="button"
                            onClick={() => handleSelectChild(child.id)}
                            className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-[#2E5780] text-white'
                                : 'bg-[#E6EFF8] text-[#2E5780] hover:bg-[#d8e7f4]'
                            }`}
                          >
                            {child.nickname || child.name}
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}

                {/* Pilih jadwal kunjungan */}
                <h2 className="text-base sm:text-[18px] font-bold text-[#1E293B] mt-5">
                  Pilih jadwal kunjungan
                </h2>

                {upcomingSchedules.length === 0 ? (
                  <p className="mt-3 text-sm text-slate-500">
                    Belum ada jadwal posyandu mendatang
                    {selectedChild && !selectedChild.posyandu ? ' — profil anak belum terhubung ke posyandu.' : '.'}
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mt-3.5">
                    {upcomingSchedules.map((schedule) => {
                      const isSelected = schedule.id === selectedSchedule?.id;

                      return (
                        <button
                          key={schedule.id}
                          type="button"
                          onClick={() => handleSelectSchedule(schedule.id)}
                          className={`text-left p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between min-h-[96px] ${
                            isSelected
                              ? 'border-[#F39C4F] bg-[#FFF9F2] ring-1 ring-[#F39C4F]'
                              : 'border-slate-200/90 bg-white hover:border-slate-300'
                          }`}
                        >
                          <h3 className="text-xs font-bold text-[#1D3B58] leading-snug">
                            {schedule.title}
                          </h3>
                          <p className="text-[10.5px] leading-relaxed text-slate-500 mt-1">
                            {formatDate(schedule.scheduled_date)}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Kesiapan Kunjungan & Progres */}
                <h2 className="text-base sm:text-[18px] font-bold text-[#1E293B] mt-6">
                  Kesiapan kunjungan
                </h2>

                <div className="mt-2.5 flex items-center justify-between gap-3">
                  <span className="inline-block bg-[#BBDDF7] text-[#1D3B58] text-xs font-semibold px-3.5 py-1 rounded-full">
                    {progress.completed} / {progress.total} selesai
                  </span>

                  {isComplete && (
                    <Link
                      href={route('ortu.buku-kia.show')}
                      className="text-xs font-bold text-[#2E5780] hover:underline"
                    >
                      Lihat Buku KIA Pendamping →
                    </Link>
                  )}
                </div>

                {/* Daftar Langkah Checklist per Fase */}
                {PHASES.map((phase) => {
                  const steps = groupedGuide[phase.key] ?? [];
                  if (steps.length === 0) return null;
                  const PhaseIcon = phase.icon;

                  return (
                    <div key={phase.key} className="mt-5">
                      <h3 className="flex items-center gap-2 text-sm font-bold text-[#1D3B58]">
                        <PhaseIcon className="w-4 h-4 text-[#F39C4F]" />
                        {phase.title}
                      </h3>

                      <ul className="mt-3 space-y-3">
                        {steps.map((step) => (
                          <li key={step.id}>
                            <button
                              type="button"
                              onClick={() => handleToggleStep(step.id, !step.is_completed)}
                              className="w-full text-left bg-[#F7F5F0] hover:bg-[#F1EEE7] rounded-xl px-4 py-3.5 flex items-center gap-3.5 transition-colors cursor-pointer"
                            >
                              <span
                                className={`w-4 h-4 rounded-full border-[1.5px] flex items-center justify-center shrink-0 transition-colors ${
                                  step.is_completed
                                    ? 'bg-[#2E5780] border-[#2E5780] text-white'
                                    : 'border-[#2E5780] bg-transparent'
                                }`}
                              >
                                {step.is_completed && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                              </span>

                              <span
                                className={`text-xs sm:text-[13px] transition-colors ${
                                  step.is_completed
                                    ? 'text-[#1D3B58]/70 line-through font-medium'
                                    : 'text-[#1E293B] font-medium'
                                }`}
                              >
                                {step.title}
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}

                {/* Tindak lanjut terbuka dari kader */}
                {followUps.length > 0 && (
                  <div className="mt-7">
                    <h2 className="text-base sm:text-[18px] font-bold text-[#1E293B]">
                      Tindak lanjut dari kader
                    </h2>
                    <ul className="mt-3 space-y-3">
                      {followUps.map((followUp) => (
                        <li key={followUp.id} className="rounded-xl bg-[#FFF9F2] px-4 py-3.5 text-xs sm:text-[13px] text-[#1E293B]">
                          <p className="font-semibold">
                            {formatDate(followUp.visited_at)}
                            {followUp.kader?.name ? ` · ${followUp.kader.name}` : ''}
                          </p>
                          <p className="mt-1 text-slate-600">
                            {followUp.follow_up_notes || 'Catatan tindak lanjut belum diisi.'}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            )}
          </section>

          {/* Kolom Kanan: Kartu Ringkasan Kegiatan Posyandu */}
          <aside className="lg:col-span-4 bg-white rounded-[28px] p-7 sm:p-8 shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
            <h2 className="text-xl sm:text-[22px] font-bold text-[#2E5780] tracking-tight">
              Kegiatan
            </h2>

            {selectedSchedule ? (
              <>
                <p className="text-lg sm:text-[21px] font-bold text-[#F3831E] mt-3">
                  {formatDate(selectedSchedule.scheduled_date)}
                </p>

                <h3 className="text-lg sm:text-[20px] font-bold text-[#2E5780] leading-snug mt-3">
                  {selectedSchedule.title}
                </h3>

                <p className="text-base sm:text-[18px] font-bold italic text-[#2E5780] mt-3.5">
                  {formatTimeRange(selectedSchedule)}
                </p>

                <p className="text-xs sm:text-[13px] font-medium text-[#2E5780] mt-3">
                  {selectedSchedule.location}
                </p>

                {Array.isArray(selectedSchedule.required_items) && selectedSchedule.required_items.length > 0 && (
                  <ul className="mt-3 list-disc pl-4 text-xs text-slate-600 space-y-1">
                    {selectedSchedule.required_items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
              </>
            ) : (
              <p className="text-sm text-slate-500 mt-3">
                Belum ada kegiatan posyandu yang dijadwalkan.
              </p>
            )}

            <Link
              href={route('ortu.schedules.index')}
              className="mt-5 w-full block text-center bg-[#F3831E] hover:bg-[#e07414] text-white text-xs sm:text-[13px] font-semibold py-2.5 px-6 rounded-full transition-colors"
            >
              Lihat jadwal lengkap
            </Link>
          </aside>

        </div>
      </main>

      <OrtuFooter />
    </div>
  );
}
