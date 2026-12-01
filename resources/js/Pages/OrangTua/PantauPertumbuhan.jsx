import OrtuFooter from '@/Components/layout/OrtuFooter';
import { useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { lineRevealPlugin, LINE_REVEAL_OPTIONS } from '@/utils/chartLineReveal';
import NavbarOrtu from '@/Components/layout/NavbarOrtu';
import ChildSelector from '@/Components/common/ChildSelector';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip
);

function formatDate(value, options = { day: 'numeric', month: 'short' }) {
  if (!value) return '—';
  const [year, month, day] = String(value).slice(0, 10).split('-').map(Number);
  if (!year || !month || !day) return '—';
  return new Intl.DateTimeFormat('id-ID', options).format(new Date(year, month - 1, day));
}

function formatNumber(value) {
  return value === null || value === undefined
    ? '—'
    : Number(value).toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

const POSITION_LABELS = { berbaring: 'Berbaring', berdiri: 'Berdiri' };

function formatPosition(value) {
  return POSITION_LABELS[value] ?? '—';
}

// Plugin khusus untuk menampilkan teks nilai di atas titik grafik Panjang/Tinggi
const pointLabelPlugin = {
  id: 'pointLabelPlugin',
  afterDatasetsDraw(chart) {
    const { ctx, data } = chart;
    const dataset = data.datasets[0];
    if (!dataset?.showPointLabels) return;

    const meta = chart.getDatasetMeta(0);
    ctx.save();
    ctx.font = "500 11px 'Plus Jakarta Sans', sans-serif";
    ctx.fillStyle = '#1D3B58';

    meta.data.forEach((point, index) => {
      const rawValue = dataset.data[index];
      const formattedText = `${rawValue.toFixed(1).replace('.', ',')} cm`;

      if (index === 0) {
        ctx.textAlign = 'left';
        ctx.fillText(formattedText, point.x + 8, point.y - 10);
      } else if (index === meta.data.length - 1) {
        ctx.textAlign = 'right';
        ctx.fillText(formattedText, point.x - 8, point.y - 10);
      } else {
        ctx.textAlign = 'center';
        ctx.fillText(formattedText, point.x, point.y - 10);
      }
    });

    ctx.restore();
  },
};

export default function PantauPertumbuhan({ growth = null, selectedChildId = null }) {
  const [activeMetric, setActiveMetric] = useState('tinggi'); // 'berat' | 'tinggi'
  const points = growth?.points ?? [];
  const history = growth?.history ?? [];
  const makeSeries = (key, unit, title, note, labels) => {
    const values = points.map((point) => point[key]).filter((value) => value !== null && value !== undefined);
    const low = values.length ? Math.floor(Math.min(...values)) : 0;
    const high = values.length ? Math.ceil(Math.max(...values)) : 1;

    return {
      judul: title,
      satuanLabel: note,
      unit,
      min: low - 1,
      max: high + 1,
      step: Math.max(1, Math.ceil((high - low + 2) / 4)),
      showPointLabels: unit === 'cm',
      labels: points.map((point) => formatDate(point.measured_at, { day: 'numeric', month: 'short' })),
      values: points.map((point) => point[key]),
    };
  };
  const GROWTH_DATA = {
    namaAnak: growth?.child?.nickname || growth?.child?.name || 'anak',
    beratBadan: makeSeries('weight_kg', 'kg', 'Berat badan menurut waktu', 'Satuan kg', 'weight_for_age'),
    panjangTinggi: makeSeries('height_cm', 'cm', 'Panjang/tinggi badan menurut waktu', 'Satuan cm', 'height_for_age'),
    riwayat: history.map((item) => ({
      id: item.id,
      tanggal: formatDate(item.measured_at, { day: 'numeric', month: 'short', year: 'numeric' }),
      usia: item.age_months === null ? '—' : `${item.age_months} bln`,
      berat: `${formatNumber(item.weight_kg)} kg`,
      panjang: `${formatNumber(item.height_cm)} cm`,
      caraPengukuran: formatPosition(item.measurement_position),
      pencatat: item.recorder || '—',
    })),
  };

  const currentSeries =
    activeMetric === 'berat' ? GROWTH_DATA.beratBadan : GROWTH_DATA.panjangTinggi;

  const chartData = {
    labels: currentSeries.labels,
    datasets: [
      {
        label: activeMetric === 'berat' ? 'Berat Badan' : 'Panjang / Tinggi',
        data: currentSeries.values,
        showPointLabels: currentSeries.showPointLabels,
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
    ...LINE_REVEAL_OPTIONS,
    responsive: true,
    maintainAspectRatio: false,
    layout: {
      padding: {
        top: 16,
        left: 6,
        right: 12,
      },
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1D3B58',
        padding: 10,
        cornerRadius: 8,
        callbacks: {
          label: (ctx) =>
            ` ${formatNumber(ctx.parsed.y)} ${currentSeries.unit}`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: {
          color: '#1E293B',
          font: {
            size: 11,
            weight: '500',
            family: "'Plus Jakarta Sans', sans-serif",
          },
          padding: 14,
        },
      },
      y: {
        min: currentSeries.min,
        max: currentSeries.max,
        border: { display: false },
        grid: {
          color: '#5C7B99',
          lineWidth: 1,
        },
        ticks: {
          stepSize: currentSeries.step,
          color: '#1E293B',
          font: {
            size: 11,
            weight: '500',
            family: "'Plus Jakarta Sans', sans-serif",
          },
          padding: 20,
        },
      },
    },
  };

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#1E293B] font-['Plus_Jakarta_Sans',sans-serif] flex flex-col">
      {/* Floating Navbar Orang Tua */}
      <NavbarOrtu />

      {/* Konten Utama */}
      <main className="flex-1 max-w-[1224px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        {/* Judul Halaman */}
        <h1 className="text-2xl sm:text-[32px] font-extrabold text-[#2E5780] tracking-tight">
          Detail pertumbuhan {GROWTH_DATA.namaAnak}
        </h1>
        <ChildSelector selectedChildId={selectedChildId} preserveState className="mt-3" />

        {/* Tab Pilihan Metrik (Berat Badan / Panjang/Tinggi) */}
        <div className="flex flex-wrap items-center gap-3 mt-4">
          <button
            type="button"
            onClick={() => setActiveMetric('berat')}
            className={`px-5 py-2 rounded-full text-xs sm:text-[13px] font-semibold transition-all cursor-pointer ${
              activeMetric === 'berat'
                ? 'bg-[#2E5780] text-white shadow-[0_2px_10px_rgba(46,87,128,0.2)]'
                : 'bg-white text-[#2E5780] shadow-[0_2px_10px_rgba(0,0,0,0.05)] hover:bg-slate-50'
            }`}
          >
            Berat Badan
          </button>

          <button
            type="button"
            onClick={() => setActiveMetric('tinggi')}
            className={`px-5 py-2 rounded-full text-xs sm:text-[13px] font-semibold transition-all cursor-pointer ${
              activeMetric === 'tinggi'
                ? 'bg-[#2E5780] text-white shadow-[0_2px_10px_rgba(46,87,128,0.2)]'
                : 'bg-white text-[#2E5780] shadow-[0_2px_10px_rgba(0,0,0,0.05)] hover:bg-slate-50'
            }`}
          >
            Panjang/Tinggi
          </button>
        </div>

        {/* Kartu Grafik Pertumbuhan */}
        <section className="bg-white rounded-[28px] p-7 sm:p-10 shadow-[0_4px_20px_rgba(0,0,0,0.03)] mt-6">
          <h2 className="text-xl sm:text-[26px] font-bold text-[#2E5780] tracking-tight">
            {currentSeries.judul}
          </h2>

          <div className="flex items-center gap-2 text-xs sm:text-[13px] font-medium text-[#1E293B] mt-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#1E293B]" />
            <span>{currentSeries.satuanLabel}</span>
          </div>

          {/* Area Grafik */}
          <div className="h-60 sm:h-72 w-full mt-7">
            <Line
              key={activeMetric}
              data={chartData}
              options={chartOptions}
              plugins={[lineRevealPlugin, pointLabelPlugin]}
            />
          </div>
        </section>

        {/* Kartu Tabel Riwayat Pengukuran */}
        <section className="bg-white rounded-[24px] p-6 sm:p-8 shadow-[0_4px_20px_rgba(0,0,0,0.03)] mt-6">
          <h2 className="text-lg sm:text-[20px] font-bold text-[#2E5780] tracking-tight">
            {activeMetric === 'berat' ? 'Riwayat pengukuran' : 'Riwayat panjang badan'}
          </h2>

          {GROWTH_DATA.riwayat.length === 0 ? (
            <p className="text-xs sm:text-sm text-slate-500 mt-4">
              Belum ada data pengukuran; tunggu catatan kader posyandu.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              {activeMetric === 'berat' ? (
                /* Tabel Mode Berat Badan (5 Kolom) */
                <table className="w-full min-w-[560px] text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F7F5F0] text-[#1E293B] text-xs font-bold">
                      <th className="py-3 px-4 rounded-l-xl">Tanggal</th>
                      <th className="py-3 px-4">Usia</th>
                      <th className="py-3 px-4">Berat</th>
                      <th className="py-3 px-4">Panjang / tinggi</th>
                      <th className="py-3 px-4 rounded-r-xl">Pencatat</th>
                    </tr>
                  </thead>
                  <tbody className="text-xs text-[#1E293B]">
                    {GROWTH_DATA.riwayat.map((item) => (
                      <tr
                        key={item.id}
                        className="border-b border-[#5C7B99]/75 hover:bg-slate-50/60 transition-colors"
                      >
                        <td className="py-3.5 px-4 font-medium">{item.tanggal}</td>
                        <td className="py-3.5 px-4">{item.usia}</td>
                        <td className="py-3.5 px-4">{item.berat}</td>
                        <td className="py-3.5 px-4">
                          {item.panjang}
                          {item.caraPengukuran !== '—' && ` · ${item.caraPengukuran.toLowerCase()}`}
                        </td>
                        <td className="py-3.5 px-4">{item.pencatat}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                /* Tabel Mode Panjang/Tinggi Badan (4 Kolom) */
                <table className="w-full min-w-[520px] text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F7F5F0] text-[#1E293B] text-xs font-bold">
                      <th className="py-3 px-4 rounded-l-xl">Tanggal</th>
                      <th className="py-3 px-4">Usia</th>
                      <th className="py-3 px-4">Panjang</th>
                      <th className="py-3 px-4 rounded-r-xl">Cara pengukuran</th>
                    </tr>
                  </thead>
                  <tbody className="text-xs text-[#1E293B]">
                    {GROWTH_DATA.riwayat.map((item) => (
                      <tr
                        key={item.id}
                        className="border-b border-[#5C7B99]/75 hover:bg-slate-50/60 transition-colors"
                      >
                        <td className="py-3.5 px-4 font-medium">{item.tanggal}</td>
                        <td className="py-3.5 px-4">{item.usia}</td>
                        <td className="py-3.5 px-4">{item.panjang}</td>
                        <td className="py-3.5 px-4">{item.caraPengukuran}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </section>
      </main>

      <OrtuFooter />
    </div>
  );
}
