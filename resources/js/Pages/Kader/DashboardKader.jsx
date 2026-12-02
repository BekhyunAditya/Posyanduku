import React, { useMemo, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import SidebarKader from '@/Components/layout/SidebarKader';
import { lineRevealPlugin, LINE_REVEAL_OPTIONS } from '@/utils/chartLineReveal';
import { pointLabelPlugin } from '@/utils/chartPointLabels';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Filler
);

const monthLabel = (month, options = { month: 'long', year: 'numeric' }) => {
  const [year, monthNumber] = month.split('-').map(Number);
  return new Intl.DateTimeFormat('id-ID', options).format(new Date(year, monthNumber - 1, 1));
};

const DashboardKader = ({
  posyandu,
  summary = {},
  monthlyVisits = [],
  monthlyStats = [],
  upcomingSchedules = [],
  openFollowUps = [],
}) => {
  const { auth } = usePage().props;
  const monthStats = useMemo(() => Object.fromEntries(
    monthlyStats.map((item) => [monthLabel(item.month), {
      totalBalita: item.total_children,
      sudahDikunjungi: item.visited_children,
      perluPendampingan: item.follow_ups,
      catatanPelayanan: item.service_records,
    }]),
  ), [monthlyStats]);
  const monthOptions = monthlyStats.map((item) => monthLabel(item.month)).reverse();
  const [selectedMonth, setSelectedMonth] = useState(() => monthOptions[0] ?? '');
  const [monthDropdownOpen, setMonthDropdownOpen] = useState(false);
  const [chartPeriod, setChartPeriod] = useState('3 bulan');

  const currentStats = monthStats[selectedMonth] ?? {
    totalBalita: summary.total_children ?? 0,
    sudahDikunjungi: summary.visited_children_this_month ?? 0,
    perluPendampingan: summary.open_follow_ups_count ?? 0,
    catatanPelayanan: summary.visits_this_month ?? 0,
  };
  const chartMonthCount = chartPeriod === '3 bulan' ? 3 : chartPeriod === '6 bulan' ? 6 : 12;
  const chartRows = monthlyVisits.slice(-chartMonthCount);
  const currentChart = {
    labels: chartRows.map((item) => monthLabel(item.month, { month: 'short' })),
    values: chartRows.map((item) => item.total),
  };
  const jadwalKegiatan = upcomingSchedules.slice(0, 2).map((schedule) => {
    const date = String(schedule.scheduled_date).slice(0, 10);
    const [year, month, day] = date.split('-').map(Number);

    return {
      id: schedule.id,
      tanggal: String(day).padStart(2, '0'),
      bulan: new Intl.DateTimeFormat('id-ID', { month: 'short' }).format(new Date(year, month - 1, day)),
      judul: schedule.title,
      lokasi: schedule.location,
      waktu: schedule.end_time
        ? `${String(schedule.start_time).slice(0, 5)} - ${String(schedule.end_time).slice(0, 5)} WIB`
        : `${String(schedule.start_time).slice(0, 5)} WIB`,
    };
  });
  const prioritasPendampingan = openFollowUps.slice(0, 3).map((visit) => ({
    id: visit.id,
    nama: visit.child?.name ?? 'Balita',
    usia: visit.child?.age_label ?? '—',
    kondisi: visit.follow_up_notes ?? 'Perlu tindak lanjut',
    tindakan: 'Tindak lanjut',
  }));

  const chartData = {
    labels: currentChart.labels,
    datasets: [
      {
        label: 'Jumlah Kunjungan Balita',
        data: currentChart.values,
        showPointLabels: true,
        formatPointLabel: (value) => `${value} balita`,
        borderColor: '#F3831E',
        backgroundColor: '#F3831E',
        pointBackgroundColor: '#F3831E',
        pointBorderColor: '#F3831E',
        pointRadius: 4.5,
        pointHoverRadius: 6,
        borderWidth: 2.5,
        tension: 0,
      },
    ],
  };

  const chartOptions = {
    ...LINE_REVEAL_OPTIONS,
    responsive: true,
    maintainAspectRatio: false,
    layout: {
      padding: { top: 18, right: 6 },
    },
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: '#1D3B58',
        titleFont: { family: "'Plus Jakarta Sans', sans-serif", size: 12 },
        bodyFont: { family: "'Plus Jakarta Sans', sans-serif", size: 12 },
        padding: 10,
        cornerRadius: 10,
        displayColors: false,
        callbacks: {
          label: (ctx) => `${ctx.parsed.y} balita hadir`,
        },
      },
    },
    scales: {
      y: {
        min: 0,
        max: Math.max(150, ...currentChart.values),
        ticks: {
          stepSize: 50,
          color: '#334155',
          font: {
            family: "'Plus Jakarta Sans', sans-serif",
            size: 13,
            weight: '500',
          },
          padding: 10,
        },
        grid: {
          color: '#CBD5E1',
          drawTicks: false,
        },
        border: {
          display: false,
        },
      },
      x: {
        ticks: {
          color: '#334155',
          autoSkip: false,
          maxRotation: 0,
          font: {
            family: "'Plus Jakarta Sans', sans-serif",
            size: 13,
            weight: '500',
          },
          padding: 8,
        },
        grid: {
          display: false,
        },
        border: {
          display: false,
        },
      },
    },
  };

  const summaryCards = [
    {
      value: currentStats.totalBalita,
      label: 'Total balita terdaftar',
      bgClass: 'bg-[#B5D5F0]',
      circleClass: 'bg-black/10 text-[#1D3B58]',
      to: '/kader/data-balita',
    },
    {
      value: currentStats.sudahDikunjungi,
      label: 'Balita sudah dikunjungi',
      bgClass: 'bg-white',
      circleClass: 'bg-slate-200/70 text-[#1D3B58]',
      to: '/kader/pengukuran',
    },
    {
      value: currentStats.perluPendampingan,
      label: 'Balita perlu pendampingan',
      bgClass: 'bg-[#F3831E]',
      circleClass: 'bg-black/15 text-[#1D3B58]',
      to: '/kader/tindak-lanjut',
    },
    {
      value: currentStats.catatanPelayanan,
      label: 'Catatan pelayanan',
      bgClass: 'bg-white',
      circleClass: 'bg-slate-200/70 text-[#1D3B58]',
      to: '/kader/pelayanan',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#1E293B] font-['Plus_Jakarta_Sans',sans-serif] flex flex-col lg:flex-row">
      {/* Sidebar Kiri */}
      <SidebarKader />

      {/* Konten Utama Kanan */}
      <main className="flex-1 px-5 py-6 sm:px-8 lg:px-10 lg:py-8 max-w-[1280px]">
        {/* Breadcrumb */}
        <p className="text-[12.5px] font-medium text-[#334155]">
          Kader/Ringkasan
        </p>

        {/* Filter Bulan Kapsul */}
        <div className="relative inline-block mt-3">
          <button
            type="button"
            onClick={() => setMonthDropdownOpen((prev) => !prev)}
            className="inline-flex items-center gap-3 bg-[#B5D5F0] hover:bg-[#a6cbed] text-[#1D3B58] text-[14.5px] font-bold px-5 py-2.5 rounded-full transition-colors cursor-pointer"
          >
            <span>{selectedMonth}</span>
            <ChevronDown
              className={`w-4 h-4 stroke-[2.5] transition-transform duration-200 ${
                monthDropdownOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {monthDropdownOpen && (
            <div className="absolute left-0 mt-2 w-48 bg-white rounded-[18px] shadow-[0_10px_28px_rgba(0,0,0,0.08)] border border-slate-100 py-1.5 z-30">
              {monthOptions.map((month) => (
                <button
                  key={month}
                  type="button"
                  onClick={() => {
                    setSelectedMonth(month);
                    setMonthDropdownOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2 text-[13.5px] font-semibold transition-colors ${
                    selectedMonth === month
                      ? 'bg-[#C5E3FA]/60 text-[#1D3B58]'
                      : 'text-[#475569] hover:bg-slate-50'
                  }`}
                >
                  {month}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Sapaan Utama */}
        <div className="mt-5">
          <h1 className="text-[30px] sm:text-[36px] font-extrabold text-[#1D3B58] tracking-tight leading-tight">
            Halo, {auth?.user?.name ?? 'Kader'}!
          </h1>
          <p className="mt-1 text-[14px] text-[#475569]">
            Berikut ringkasan kegiatan posyandu bulan ini.
          </p>
        </div>

        {/* 4 Kartu Metrik Ringkasan */}
        <section className="mt-6 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
          {summaryCards.map((card, idx) => (
            <Link
              key={idx}
              href={card.to}
              className={`${card.bgClass} rounded-[20px] p-5 shadow-[0_4px_18px_rgba(0,0,0,0.04)] hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(0,0,0,0.07)] transition-all duration-200 flex flex-col justify-between min-h-[124px] group`}
            >
              <p className="text-[32px] font-extrabold text-[#1D3B58] leading-none">
                {card.value}
              </p>

              <div className="mt-3 flex items-end justify-between gap-2">
                <p className="text-[13.5px] font-medium text-[#1D3B58] leading-snug max-w-[130px]">
                  {card.label}
                </p>
                <span
                  className={`w-7 h-7 rounded-full ${card.circleClass} flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:translate-x-0.5`}
                >
                  <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
                </span>
              </div>
            </Link>
          ))}
        </section>

        {/* Baris Tengah: Grafik Tren Kunjungan & Jadwal Kegiatan */}
        <section className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Grafik Tren Kunjungan Balita */}
          <div className="lg:col-span-8 bg-white rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col justify-between">
            <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
              <div>
                <h2 className="text-[17px] sm:text-[18px] font-bold text-[#1D3B58]">
                  Tren Kunjungan Balita
                </h2>
                <div className="flex items-center gap-2 mt-1.5 text-[12px] sm:text-[12.5px] font-medium text-[#475569]">
                  <span className="w-2 h-2 rounded-full bg-[#F3831E]" aria-hidden="true" />
                  <span>Jumlah balita hadir ke posyandu</span>
                </div>
              </div>

              {/* Filter Periode Grafik */}
              <div className="flex items-center gap-2">
                {['3 bulan', '6 bulan', '1 tahun'].map((period) => {
                  const isActive = chartPeriod === period;
                  return (
                    <button
                      key={period}
                      type="button"
                      onClick={() => setChartPeriod(period)}
                      className={`px-3.5 py-1 rounded-full text-[11.5px] font-semibold transition-all cursor-pointer ${
                        isActive
                          ? 'bg-[#2E5780] text-white shadow-xs'
                          : 'bg-white text-[#2E5780] border border-[#2E5780]/45 hover:bg-[#C5E3FA]/30'
                      }`}
                    >
                      {period}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="h-[195px] w-full">
              <Line data={chartData} options={chartOptions} plugins={[lineRevealPlugin, pointLabelPlugin]} />
            </div>
          </div>

          {/* Kartu Jadwal Kegiatan */}
          <div className="lg:col-span-4 bg-white rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col justify-between">
            <div>
              <h2 className="text-[17px] sm:text-[18px] font-bold text-[#1D3B58] mb-4">
                Jadwal Kegiatan
              </h2>

              <div className="space-y-3">
                {jadwalKegiatan.map((item) => (
                  <div key={item.id} className="flex items-stretch gap-2.5">
                    {/* Lencana Tanggal */}
                    <div className="w-[62px] rounded-[14px] bg-[#B5D5F0] py-2.5 flex flex-col items-center justify-center shrink-0 text-[#1D3B58]">
                      <span className="text-[20px] font-extrabold leading-none">
                        {item.tanggal}
                      </span>
                      <span className="mt-1 text-[13.5px] font-medium leading-none">
                        {item.bulan}
                      </span>
                    </div>

                    {/* Detail Kegiatan */}
                    <div className="flex-1 rounded-[14px] bg-[#EBF3FA] px-3.5 py-2.5 flex flex-col justify-center">
                      <p className="text-[13px] font-bold text-[#1D3B58] leading-snug">
                        {item.judul}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#475569] leading-tight">
                        {item.lokasi}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#475569] leading-tight">
                        {item.waktu}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <Link
              href="/kader/jadwal-kegiatan"
              className="mt-5 w-full bg-[#2E5780] hover:bg-[#234466] text-white text-[13px] font-semibold py-3 rounded-full inline-flex items-center justify-center gap-1.5 transition-colors shadow-xs"
            >
              <span>Lihat semua</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>

        {/* Bagian Bawah: Tabel Prioritas Pendampingan */}
        <section className="mt-6 bg-white rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
          <h2 className="text-[17px] sm:text-[18px] font-bold text-[#1D3B58] mb-4">
            Prioritas Pendampingan
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left border-collapse">
              <thead>
                <tr className="bg-[#E3EEF8] text-[#1D3B58] text-[13px] font-bold">
                  <th className="py-3 px-4 rounded-l-[10px]">Nama Anak</th>
                  <th className="py-3 px-4 text-center">Usia</th>
                  <th className="py-3 px-4 text-center">Kondisi</th>
                  <th className="py-3 px-4 text-center rounded-r-[10px]">
                    Tindakan
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 text-[13.5px] text-[#1E293B]">
                {prioritasPendampingan.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => router.visit('/kader/tindak-lanjut')}
                    className="hover:bg-slate-50/90 transition-colors cursor-pointer"
                  >
                    <td className="py-3.5 px-4 font-medium">{row.nama}</td>
                    <td className="py-3.5 px-4 text-center">{row.usia}</td>
                    <td className="py-3.5 px-4 text-center">{row.kondisi}</td>
                    <td className="py-3.5 px-4 text-center">{row.tindakan}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
};

export default DashboardKader;