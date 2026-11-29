import { Link, router } from '@inertiajs/react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import NavbarOrtu from '@/Components/layout/NavbarOrtu';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip);

function formatDate(value, options = { day: 'numeric', month: 'long', year: 'numeric' }) {
  if (!value) return 'Belum ada data';
  const [year, month, day] = String(value).slice(0, 10).split('-').map(Number);
  if (!year || !month || !day) return 'Belum ada data';
  return new Intl.DateTimeFormat('id-ID', options).format(new Date(year, month - 1, day));
}

function formatNumber(value) {
  return value === null || value === undefined
    ? '—'
    : Number(value).toLocaleString('id-ID', { maximumFractionDigits: 1 });
}

function formatTime(value) {
  return value ? String(value).slice(0, 5) : null;
}

export default function DashboardOrtu({
  auth,
  children = [],
  selectedChildId = null,
  selectedChild = null,
  latestMeasurement = null,
  growthSummary = null,
  nextSchedule = null,
  nextImmunization = null,
  checklistProgress = null,
  openFollowUps = [],
}) {
  const recentPoints = growthSummary?.recent_points ?? [];
  const chartData = {
    labels: recentPoints.map((point) => formatDate(point.measured_at, { day: 'numeric', month: 'short' })),
    datasets: [{
      label: 'Berat badan (kg)',
      data: recentPoints.map((point) => point.weight_kg),
      borderColor: '#F3831E',
      backgroundColor: '#F3831E',
      borderWidth: 2.5,
      tension: 0.1,
      pointRadius: 3.5,
      pointHoverRadius: 6,
    }],
  };
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1D3B58',
        padding: 10,
        callbacks: { label: (context) => ` ${formatNumber(context.parsed.y)} kg` },
      },
    },
    scales: {
      x: { grid: { display: false }, border: { display: false } },
      y: { border: { display: false }, grid: { color: '#D7E0E8' } },
    },
  };

  const changeChild = (event) => router.get(
    route('ortu.dashboard'),
    { child_id: event.target.value },
    { preserveScroll: true },
  );

  const scheduleTime = nextSchedule
    ? [formatTime(nextSchedule.start_time), formatTime(nextSchedule.end_time)].filter(Boolean).join('–')
    : null;

  return (
    <div className="min-h-screen bg-[#F7F5F0] flex flex-col pb-14">
      <NavbarOrtu />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <h1 className="text-2xl sm:text-[32px] font-bold text-[#2E5780] tracking-tight">
          Halo, {auth?.user?.name || 'Keluarga'}
        </h1>

        {children.length > 0 && (
          <div className="mt-5 max-w-md">
            <label htmlFor="dashboard-child" className="mb-1.5 block text-xs font-bold text-[#1E293B]">Profil anak</label>
            <select id="dashboard-child" value={selectedChildId ?? ''} onChange={changeChild} className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-[#1D3B58]">
              {children.map((child) => <option key={child.id} value={child.id}>{child.nickname || child.name}</option>)}
            </select>
          </div>
        )}

        {!selectedChild ? (
          <section className="mt-6 rounded-[24px] border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
            <p>Belum ada profil anak yang aktif untuk ditampilkan.</p>
            <Link href={route('ortu.children.create')} className="mt-3 inline-block font-semibold underline">Tambah profil anak</Link>
          </section>
        ) : (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-5 items-stretch">
              <section className="relative lg:col-span-7 bg-[#2E5780] rounded-[24px] p-7 sm:p-8 text-white overflow-hidden shadow-[0_6px_24px_rgba(46,87,128,0.16)] flex flex-col justify-between min-h-[220px]">
                <div aria-hidden="true" className="absolute -bottom-24 right-6 w-60 h-60 rounded-full border-[26px] border-white/[0.07] pointer-events-none" />
                <div className="relative z-10 flex items-center justify-between gap-4">
                  <h2 className="text-lg sm:text-xl font-bold tracking-tight">{selectedChild.nickname || selectedChild.name}</h2>
                  <span className="text-xs sm:text-[13px] font-medium text-white/90">{selectedChild.posyandu?.name || 'Posyandu belum ditentukan'}</span>
                </div>
                <p className="relative z-10 text-3xl sm:text-[38px] font-bold tracking-tight leading-tight my-4">
                  {selectedChild.age_label || 'Usia belum tersedia'}
                </p>
                <div className="relative z-10 flex flex-wrap items-center gap-3.5 pt-1">
                  <Link href={route('ortu.children.index')} className="bg-[#F3831E] hover:bg-[#e07414] text-white text-xs sm:text-[13px] font-semibold px-6 py-2.5 rounded-full transition-colors">Lihat Profil Anak</Link>
                  <Link href={route('ortu.buku-kia.show')} className="bg-white hover:bg-slate-100 text-[#2E5780] text-xs sm:text-[13px] font-semibold px-6 py-2.5 rounded-full transition-colors">Buku KIA</Link>
                </div>
              </section>

              <section className="lg:col-span-5 bg-white rounded-[24px] p-7 sm:p-8 shadow-[0_4px_20px_rgba(0,0,0,0.04)] flex flex-col justify-between">
                <div>
                  <h2 className="text-lg sm:text-[19px] font-bold text-[#2E5780]">Kunjungan Berikutnya</h2>
                  {nextSchedule ? (
                    <>
                      <p className="mt-3 inline-block bg-[#2E5780] text-white text-sm sm:text-base font-semibold px-4 py-1 rounded-full">{formatDate(nextSchedule.scheduled_date)}</p>
                      {scheduleTime && <p className="text-base sm:text-lg font-bold text-[#F3831E] mt-3">{scheduleTime}</p>}
                      <div className="mt-3 text-sm sm:text-[15px] font-bold text-[#2E5780] leading-snug">
                        {nextSchedule.location && <p>{nextSchedule.location}</p>}
                        <p>{nextSchedule.posyandu?.name || selectedChild.posyandu?.name}</p>
                      </div>
                    </>
                  ) : <p className="mt-4 text-sm text-slate-600">Belum ada jadwal kunjungan mendatang.</p>}
                </div>
                <Link href={route('ortu.visit-guide.index')} className="mt-5 w-full bg-[#F3831E] hover:bg-[#e07414] text-white text-xs sm:text-[13px] font-semibold py-2.5 px-5 rounded-full flex items-center justify-center transition-colors">Siapkan kunjungan</Link>
              </section>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mt-6">
              <div className="bg-white rounded-[20px] px-6 py-5 shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
                <p className="text-xs font-medium text-slate-600">Berat badan terakhir</p>
                <p className="text-2xl sm:text-[26px] font-bold text-[#F3831E] mt-1.5">{latestMeasurement ? `${formatNumber(latestMeasurement.weight_kg)} kg` : '—'}</p>
                <p className="text-[11px] text-slate-500 mt-1.5">{latestMeasurement ? formatDate(latestMeasurement.measured_at) : 'Belum ada pengukuran'}</p>
              </div>
              <div className="bg-white rounded-[20px] px-6 py-5 shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
                <p className="text-xs font-medium text-slate-600">Panjang/tinggi terakhir</p>
                <p className="text-2xl sm:text-[26px] font-bold text-[#F3831E] mt-1.5">{latestMeasurement ? `${formatNumber(latestMeasurement.height_cm)} cm` : '—'}</p>
                <p className="text-[11px] text-slate-500 mt-1.5">{latestMeasurement ? formatDate(latestMeasurement.measured_at) : 'Belum ada pengukuran'}</p>
              </div>
              <div className="bg-white rounded-[20px] px-6 py-5 shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
                <p className="text-xs font-medium text-slate-600">Kunjungan tercatat</p>
                <p className="text-2xl sm:text-[26px] font-bold text-[#F3831E] mt-1.5">{selectedChild.visits_count ?? 0} kali</p>
                <p className="text-[11px] text-slate-500 mt-1.5">Berdasarkan catatan kunjungan anak</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6 items-stretch">
              <section className="lg:col-span-7 bg-white rounded-[24px] p-6 sm:p-8 shadow-[0_4px_20px_rgba(0,0,0,0.04)] flex flex-col justify-between">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#2E5780] tracking-tight">Perjalanan pertumbuhan</h2>
                  <p className="text-xs text-slate-600 mt-1">Berat badan (kg) · {recentPoints.length} pengukuran terakhir</p>
                  {recentPoints.length ? <div className="h-48 sm:h-52 w-full mt-6"><Line data={chartData} options={chartOptions} /></div> : <p className="mt-5 text-sm text-slate-600">Belum ada pengukuran untuk ditampilkan.</p>}
                  {growthSummary?.comparison?.summary_message && <p className="mt-4 text-xs leading-relaxed text-slate-600">{growthSummary.comparison.summary_message}</p>}
                </div>
                <Link href={route('ortu.growth.index')} className="mt-6 inline-block self-start border border-[#2E5780] text-[#1D3B58] hover:bg-slate-50 text-xs font-semibold px-7 py-2.5 rounded-xl transition-colors">Lihat detail pertumbuhan</Link>
              </section>

              <div className="lg:col-span-5 flex flex-col justify-between gap-6">
                <section className="flex-1 bg-white rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.04)] text-center">
                  <h2 className="text-lg sm:text-[19px] font-bold text-[#2E5780]">Tindak lanjut kunjungan</h2>
                  {openFollowUps.length ? (
                    <ul className="mt-3 space-y-3 text-left">
                      {openFollowUps.map((followUp) => <li key={followUp.id} className="rounded-xl bg-[#F7F5F0] p-3 text-xs text-slate-700">{followUp.follow_up_notes || 'Ada tindak lanjut yang perlu dibahas'}{followUp.schedule?.title && <span className="mt-1 block text-[11px] text-slate-500">{followUp.schedule.title}</span>}</li>)}
                    </ul>
                  ) : <p className="mt-2 text-xs text-slate-600">Belum ada tindak lanjut yang terbuka.</p>}
                  <Link href={route('ortu.visit-guide.index')} className="mt-4 inline-block border border-[#2E5780] text-[#1D3B58] hover:bg-slate-50 text-xs font-semibold px-6 py-2.5 rounded-xl">Panduan kunjungan</Link>
                </section>

                <section className="flex-1 bg-white rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.04)] text-center">
                  <h2 className="text-lg sm:text-[19px] font-bold text-[#2E5780]">Pengingat untuk Keluarga</h2>
                  {nextImmunization ? <p className="mt-2 text-xs text-slate-600">Imunisasi berikutnya: {nextImmunization.name} ({formatDate(nextImmunization.estimated_due_date)})</p> : <p className="mt-2 text-xs text-slate-600">Belum ada jadwal imunisasi berikutnya.</p>}
                  {checklistProgress && <p className="mt-2 text-xs text-slate-600">Checklist kunjungan: {checklistProgress.label}</p>}
                  <Link href={route('ortu.notifications.index')} className="mt-4 inline-block border border-[#2E5780] text-[#1D3B58] hover:bg-slate-50 text-xs font-semibold px-6 py-2.5 rounded-xl">Lihat pengingat</Link>
                </section>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
