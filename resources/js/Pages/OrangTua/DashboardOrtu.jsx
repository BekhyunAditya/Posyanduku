import { Head, Link } from '@inertiajs/react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { ArrowUp, BookOpen, Heart, LogOut, User } from 'lucide-react';
import NavbarOrtu from '@/Components/layout/NavbarOrtu';
import LayananSection from '@/Components/common/LayananSection';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip
);

function formatDate(value, options = { day: 'numeric', month: 'short', year: 'numeric' }) {
  if (!value) return 'Belum ada data';
  const [year, month, day] = String(value).slice(0, 10).split('-').map(Number);
  if (!year || !month || !day) return 'Belum ada data';
  return new Intl.DateTimeFormat('id-ID', options).format(new Date(year, month - 1, day));
}

function formatMeasurement(value, unit) {
  return value === null || value === undefined
    ? '—'
    : `${Number(value).toLocaleString('id-ID', { maximumFractionDigits: 1 })} ${unit}`;
}

export default function DashboardOrtu({
  auth,
  selectedChild = null,
  latestMeasurement = null,
  growthSummary = null,
  personalGuidance = null,
  nextSchedule = null,
  nextImmunization = null,
}) {
  const recentPoints = growthSummary?.recent_points ?? [];
  const scheduleTime = nextSchedule
    ? [nextSchedule.start_time, nextSchedule.end_time]
        .filter(Boolean)
        .map((time) => String(time).slice(0, 5))
        .join('–')
    : null;

  const DASHBOARD_DATA = {
    namaOrangTua: auth?.user?.name ?? 'Keluarga',
    anak: {
      nama: selectedChild?.nickname || selectedChild?.name || 'Profil anak belum tersedia',
      posyandu: selectedChild?.posyandu?.name || 'Posyandu belum ditentukan',
      usiaTeks: selectedChild?.age_label || 'Usia belum tersedia',
    },
    kunjunganBerikutnya: {
      tanggal: nextSchedule ? formatDate(nextSchedule.scheduled_date) : 'Belum ada jadwal',
      waktu: scheduleTime || 'Waktu belum ditentukan',
      tempat: nextSchedule?.location || nextSchedule?.posyandu?.address || 'Lokasi belum ditentukan',
      posyandu: nextSchedule?.posyandu?.name || selectedChild?.posyandu?.name || '',
    },
    ringkasan: {
      beratBadan: formatMeasurement(latestMeasurement?.weight_kg, 'kg'),
      tanggalUkur: latestMeasurement
        ? `Pengukuran ${formatDate(latestMeasurement.measured_at)}`
        : 'Belum ada pengukuran',
      panjangBadan: formatMeasurement(latestMeasurement?.height_cm, 'cm'),
      metodeUkur: latestMeasurement ? 'Pengukuran terakhir' : 'Belum ada pengukuran',
      totalKunjungan: `${selectedChild?.visits_count ?? 0} kali`,
      periodeKunjungan: 'Total kunjungan tercatat',
    },
    grafikBerat: {
      labels: recentPoints.map((point) =>
        formatDate(point.measured_at, { day: 'numeric', month: 'short' })
      ),
      values: recentPoints.map((point) => point.weight_kg),
    },
    perluDicermati: {
      pesan:
        personalGuidance?.display_message ||
        growthSummary?.comparison?.summary_message ||
        'Belum ada catatan pertumbuhan yang perlu dicermati.',
    },
    pengingat: nextImmunization
      ? `${nextImmunization.name} · ${formatDate(nextImmunization.estimated_due_date)}`
      : 'Belum ada jadwal imunisasi berikutnya.',
  };

  const childInitial = (DASHBOARD_DATA.anak.nama || 'A').trim().charAt(0).toUpperCase();

  const weightValues = DASHBOARD_DATA.grafikBerat.values;
  const chartMin = weightValues.length ? Math.max(0, Math.floor(Math.min(...weightValues)) - 1) : 9;
  const chartMax = weightValues.length ? Math.ceil(Math.max(...weightValues)) + 1 : 12;

  const chartData = {
    labels: DASHBOARD_DATA.grafikBerat.labels,
    datasets: [
      {
        label: 'Berat Badan (kg)',
        data: DASHBOARD_DATA.grafikBerat.values,
        borderColor: '#F3831E',
        backgroundColor: '#F3831E',
        borderWidth: 2.5,
        tension: 0,
        pointRadius: 3.5,
        pointHoverRadius: 6,
        pointBackgroundColor: '#F3831E',
        pointBorderColor: '#F3831E',
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1D3B58',
        padding: 10,
        cornerRadius: 8,
        callbacks: {
          label: (ctx) => ` ${ctx.parsed.y.toLocaleString('id-ID')} kg`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: {
          color: '#334155',
          font: { size: 10, family: "'Plus Jakarta Sans', sans-serif" },
          padding: 8,
        },
      },
      y: {
        min: chartMin,
        max: chartMax,
        border: { display: false },
        grid: {
          color: '#7B93AC',
          lineWidth: 0.9,
        },
        ticks: {
          stepSize: 1,
          color: '#334155',
          font: { size: 10, family: "'Plus Jakarta Sans', sans-serif" },
          padding: 12,
        },
      },
    },
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#1E293B] font-['Plus_Jakarta_Sans',sans-serif] flex flex-col">
      <Head title="Beranda Keluarga" />

      {/* Floating Navbar Orang Tua */}
      <NavbarOrtu />

      {/* Konten Utama */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 mt-8 pb-16 space-y-6">
        {/* Eyebrow & Sapaan */}
        <div>
          <span className="block text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.08em] text-[#F3831E]">
            BERANDA KELUARGA
          </span>
          <h1 className="mt-1 text-2xl sm:text-[32px] font-bold text-[#2E5780] tracking-tight">
            Halo, {DASHBOARD_DATA.namaOrangTua}
          </h1>
        </div>

        {/* BARIS 1: Kartu Profil Anak (Kiri) & Kunjungan Berikutnya (Kanan) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Kartu Biru: Identitas & Usia Anak */}
          <section className="relative lg:col-span-7 bg-[#2E5780] rounded-[24px] p-7 sm:p-8 text-white overflow-hidden shadow-[0_6px_24px_rgba(46,87,128,0.16)] flex flex-col justify-between min-h-[240px]">
            {/* Watermark Siluet Rumah + Plus di Sisi Kanan Bawah */}
            <svg
              aria-hidden="true"
              viewBox="0 0 220 200"
              fill="none"
              className="pointer-events-none absolute -bottom-6 right-2 w-56 h-52 text-white/[0.08]"
            >
              <path
                d="M110 18L22 90H48V182H172V90H198L110 18Z"
                fill="currentColor"
              />
              <path
                d="M101 84H119V106H141V124H119V146H101V124H79V106H101V84Z"
                fill="#2E5780"
              />
            </svg>

            {/* Header Kartu: Avatar Inisial + Nama Anak + Posyandu */}
            <div className="relative z-10 flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-full bg-white text-[#2E5780] font-extrabold text-base flex items-center justify-center shrink-0 shadow-2xs">
                {childInitial}
              </div>
              <div>
                <h2 className="text-lg sm:text-[19px] font-bold tracking-tight leading-snug">
                  {DASHBOARD_DATA.anak.nama}
                </h2>
                <p className="text-xs sm:text-[13px] font-medium text-white/80">
                  {DASHBOARD_DATA.anak.posyandu}
                </p>
              </div>
            </div>

            {/* Highlight Usia Anak */}
            <div className="relative z-10 my-5">
              <span className="block text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.08em] text-white/75 mb-1">
                USIA ANAK
              </span>
              <div className="flex flex-wrap items-baseline gap-3">
                <p className="text-3xl sm:text-[36px] font-extrabold tracking-tight leading-tight">
                  {DASHBOARD_DATA.anak.usiaTeks}
                </p>
                <span className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-semibold text-white/95">
                  <Heart className="w-3.5 h-3.5 text-[#F3831E] fill-[#F3831E]" />
                  <span>Penuh ceria</span>
                </span>
              </div>
            </div>

            {/* Tombol Pintasan Profil & Buku Pendamping */}
            <div className="relative z-10 flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/ortu/profil-anak"
                className="inline-flex items-center gap-2 bg-[#F3831E] hover:bg-[#e07414] text-white text-xs sm:text-[13px] font-semibold px-5 py-2.5 rounded-full transition-colors shadow-2xs"
              >
                <User className="w-3.5 h-3.5" />
                <span>Lihat Profil Anak</span>
              </Link>
              <Link
                href="/ortu/buku-kia"
                className="inline-flex items-center gap-2 bg-white hover:bg-slate-100 text-[#2E5780] text-xs sm:text-[13px] font-semibold px-5 py-2.5 rounded-full transition-colors shadow-2xs"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Buku Pendamping</span>
              </Link>
            </div>
          </section>

          {/* Kartu Putih: Kunjungan Berikutnya */}
          <section className="lg:col-span-5 bg-white rounded-[24px] p-7 sm:p-8 shadow-[0_4px_20px_rgba(0,0,0,0.04)] flex flex-col justify-between">
            <div>
              <span className="block text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#F3831E]">
                JADWAL POSYANDU
              </span>
              <h2 className="mt-1 text-lg sm:text-[20px] font-bold text-[#2E5780]">
                Kunjungan Berikutnya
              </h2>

              {/* Badge Tanggal & Waktu Sebaris */}
              <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
                <span className="inline-block bg-[#2E5780] text-white text-xs sm:text-[13px] font-semibold px-4 py-1.5 rounded-full">
                  {DASHBOARD_DATA.kunjunganBerikutnya.tanggal}
                </span>
                <span className="text-xs sm:text-[13px] font-bold text-[#F3831E]">
                  {DASHBOARD_DATA.kunjunganBerikutnya.waktu}
                </span>
              </div>

              {/* Lokasi & Nama Posyandu */}
              <div className="mt-4 text-xs sm:text-[13.5px] leading-relaxed">
                <p className="font-bold text-[#1E293B]">
                  {DASHBOARD_DATA.kunjunganBerikutnya.tempat}
                </p>
                {DASHBOARD_DATA.kunjunganBerikutnya.posyandu && (
                  <p className="text-slate-500 font-medium">
                    {DASHBOARD_DATA.kunjunganBerikutnya.posyandu}
                  </p>
                )}
              </div>
            </div>

            {/* Tombol Pintasan ke Checklist Kesiapan */}
            <Link
              href="/ortu/panduan-kunjungan"
              className="mt-6 w-full bg-[#F3831E] hover:bg-[#e07414] text-white text-xs sm:text-[13px] font-semibold py-2.5 px-5 rounded-full flex items-center justify-center gap-1.5 transition-colors shadow-2xs"
            >
              <span>Siapkan kunjungan</span>
              <span aria-hidden="true">→</span>
            </Link>
          </section>
        </div>

        {/* BARIS 2: 3 Kartu Statistik Pengukuran */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {/* Kartu Berat Badan */}
          <div className="bg-white rounded-[20px] px-6 py-5 shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
            <p className="text-xs font-medium text-slate-600">
              Berat badan terakhir
            </p>
            <p className="text-2xl sm:text-[26px] font-bold text-[#F3831E] mt-1.5">
              {DASHBOARD_DATA.ringkasan.beratBadan}
            </p>
            <p className="text-[11px] text-slate-500 mt-1.5">
              {DASHBOARD_DATA.ringkasan.tanggalUkur}
            </p>
          </div>

          {/* Kartu Panjang Badan */}
          <div className="bg-white rounded-[20px] px-6 py-5 shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
            <p className="text-xs font-medium text-slate-600">
              Panjang badan
            </p>
            <p className="text-2xl sm:text-[26px] font-bold text-[#F3831E] mt-1.5">
              {DASHBOARD_DATA.ringkasan.panjangBadan}
            </p>
            <p className="text-[11px] text-slate-500 mt-1.5">
              {DASHBOARD_DATA.ringkasan.metodeUkur}
            </p>
          </div>

          {/* Kartu Kunjungan Tercatat */}
          <div className="bg-white rounded-[20px] px-6 py-5 shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
            <p className="text-xs font-medium text-slate-600">
              Kunjungan tercatat
            </p>
            <p className="text-2xl sm:text-[26px] font-bold text-[#F3831E] mt-1.5">
              {DASHBOARD_DATA.ringkasan.totalKunjungan}
            </p>
            <p className="text-[11px] text-slate-500 mt-1.5">
              {DASHBOARD_DATA.ringkasan.periodeKunjungan}
            </p>
          </div>
        </div>

        {/* BARIS 3: Grafik Pertumbuhan (Kiri) & Kartu Tindak Lanjut/Pengingat (Kanan) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Kolom Kiri: Grafik Perjalanan Pertumbuhan */}
          <section className="lg:col-span-7 bg-white rounded-[24px] p-6 sm:p-8 shadow-[0_4px_20px_rgba(0,0,0,0.04)] flex flex-col justify-between">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#2E5780] tracking-tight">
                Perjalanan pertumbuhan
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                Berat badan (kg) • 6 pengukuran terakhir
              </p>

              {/* Canvas Line Chart */}
              <div className="h-48 sm:h-52 w-full mt-6">
                <Line data={chartData} options={chartOptions} />
              </div>
            </div>

            <div className="mt-6">
              <Link
                href="/ortu/pertumbuhan"
                className="inline-block bg-[#F4F2EC] hover:bg-[#E7E3D8] text-[#1D3B58] text-xs font-semibold px-6 py-2.5 rounded-full transition-colors"
              >
                Lihat detail pertumbuhan
              </Link>
            </div>
          </section>

          {/* Kolom Kanan: 2 Kartu Bertumpuk */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-6">
            {/* Kartu 1: Ada hal yang perlu dicermati */}
            <section className="flex-1 bg-white rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.04)] flex flex-col items-center justify-center text-center">
              <h2 className="text-lg sm:text-[19px] font-bold text-[#2E5780]">
                Ada hal yang perlu dicermati
              </h2>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed max-w-[290px]">
                {DASHBOARD_DATA.perluDicermati.pesan}
              </p>
              <Link
                href="/ortu/panduan-tindakan"
                className="mt-4 inline-block bg-[#F4F2EC] hover:bg-[#E7E3D8] text-[#1D3B58] text-xs font-semibold px-6 py-2.5 rounded-full transition-colors"
              >
                Lihat langkah berikutnya
              </Link>
            </section>

            {/* Kartu 2: Pengingat untuk Keluarga */}
            <section className="flex-1 bg-white rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.04)] flex flex-col items-center justify-center text-center">
              <h2 className="text-lg sm:text-[19px] font-bold text-[#2E5780]">
                Pengingat untuk Keluarga
              </h2>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed max-w-[290px]">
                {DASHBOARD_DATA.pengingat}
              </p>
              <Link
                href="/ortu/pengingat"
                className="mt-4 inline-block bg-[#F4F2EC] hover:bg-[#E7E3D8] text-[#1D3B58] text-xs font-semibold px-6 py-2.5 rounded-full transition-colors"
              >
                Lihat langkah berikutnya
              </Link>
            </section>
          </div>
        </div>

        {/* BARIS 4: Section Layanan ("Satu Tempat, Banyak bentuk perhatian") */}
        <LayananSection id="layanan" showAction />
      </main>

      {/* BARIS 5: Footer Keluarga */}
      <footer className="bg-[#2E5780] text-white mt-auto">
        <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 pb-10 border-b border-white/15">
            {/* Brand & Tagline */}
            <div className="lg:col-span-4">
              <Link href="/ortu/dashboard" className="inline-flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center">
                  <Heart className="w-4 h-4 text-white fill-white" />
                </span>
                <span className="text-lg font-bold tracking-tight">Posyanduku</span>
              </Link>
              <p className="mt-3 text-xs sm:text-[13px] text-white/75 leading-relaxed max-w-[220px]">
                Lebih Mudah Memantau,
                <br />
                Lebih Tenang Mendampingi
              </p>
            </div>

            {/* Kolom Kesehatan Anak */}
            <div className="lg:col-span-2">
              <h3 className="text-xs font-bold text-white mb-3">
                Kesehatan anak
              </h3>
              <ul className="space-y-2 text-xs text-white/75">
                <li>
                  <Link href="/ortu/pertumbuhan" className="hover:text-white transition-colors">
                    Pantau pertumbuhan
                  </Link>
                </li>
                <li>
                  <Link href="/ortu/jadwal-imunisasi" className="hover:text-white transition-colors">
                    Jadwal imunisasi
                  </Link>
                </li>
                <li>
                  <Link href="/ortu/kalender" className="hover:text-white transition-colors">
                    Kalender kegiatan
                  </Link>
                </li>
              </ul>
            </div>

            {/* Kolom Panduan Keluarga */}
            <div className="lg:col-span-2">
              <h3 className="text-xs font-bold text-white mb-3">
                Panduan keluarga
              </h3>
              <ul className="space-y-2 text-xs text-white/75">
                <li>
                  <Link href="/ortu/panduan-kunjungan" className="hover:text-white transition-colors">
                    Panduan kunjungan
                  </Link>
                </li>
                <li>
                  <Link href="/ortu/panduan-tindakan" className="hover:text-white transition-colors">
                    Panduan tindakan
                  </Link>
                </li>
                <li>
                  <Link href="/ortu/buku-kia" className="hover:text-white transition-colors">
                    Buku KIA digital
                  </Link>
                </li>
              </ul>
            </div>

            {/* Kolom Edukasi Keluarga */}
            <div className="lg:col-span-2">
              <h3 className="text-xs font-bold text-white mb-3">
                Edukasi keluarga
              </h3>
              <ul className="space-y-2 text-xs text-white/75">
                <li>
                  <Link href="/ortu/edukasi" className="hover:text-white transition-colors">
                    Semua artikel
                  </Link>
                </li>
                <li>
                  <Link href="/ortu/edukasi" className="hover:text-white transition-colors">
                    Imunisasi
                  </Link>
                </li>
                <li>
                  <Link href="/ortu/edukasi" className="hover:text-white transition-colors">
                    Pertumbuhan
                  </Link>
                </li>
              </ul>
            </div>

            {/* Kolom Akun Keluarga */}
            <div className="lg:col-span-2">
              <h3 className="text-xs font-bold text-white mb-3">
                Akun keluarga
              </h3>
              <ul className="space-y-2 text-xs text-white/75">
                <li>
                  <Link href="/ortu/profil-anak" className="hover:text-white transition-colors">
                    Profil anak
                  </Link>
                </li>
                <li>
                  <Link href="/ortu/pengingat" className="hover:text-white transition-colors">
                    Notifikasi &amp; pengingat
                  </Link>
                </li>
              </ul>

              <Link
                href={route('logout')}
                method="post"
                as="button"
                className="mt-4 inline-flex items-center gap-1.5 bg-white hover:bg-slate-100 text-[#2E5780] text-xs font-semibold px-4 py-1.5 rounded-lg transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Keluar</span>
              </Link>
            </div>
          </div>

          {/* Copyright & Kembali ke Atas */}
          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-white/70">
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
    </div>
  );
}