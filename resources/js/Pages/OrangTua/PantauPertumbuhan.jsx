import { useState } from 'react';
import {
  Chart as ChartJS,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import NavbarOrtu from '@/Components/layout/NavbarOrtu';

ChartJS.register(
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

// Kurva referensi WHO yang digambar bersama data anak (beda gaya garis, bukan hanya warna)
const CURVE_STYLES = [
  { key: 'sd_minus_3', label: '-3 SD', color: '#9DB4CB', dash: [2, 4], width: 1.25 },
  { key: 'sd_minus_2', label: '-2 SD', color: '#5C7B99', dash: [6, 4], width: 1.25 },
  { key: 'median', label: 'Median WHO', color: '#2E5780', dash: [], width: 1.75 },
  { key: 'sd_plus_2', label: '+2 SD', color: '#5C7B99', dash: [6, 4], width: 1.25 },
  { key: 'sd_plus_3', label: '+3 SD', color: '#9DB4CB', dash: [2, 4], width: 1.25 },
];

const LEGEND_ITEMS = [
  { label: 'Pengukuran anak', color: '#F3831E', dash: '', width: 2.5 },
  { label: 'Median WHO', color: '#2E5780', dash: '', width: 1.75 },
  { label: '±2 SD', color: '#5C7B99', dash: '6 4', width: 1.25 },
  { label: '±3 SD', color: '#9DB4CB', dash: '2 4', width: 1.25 },
];

const MIN_AGE_WINDOW = 12;

// Langkah sumbu Y yang mudah dibaca (1, 2, 5, 10, ...)
function niceStep(rawStep) {
  const safeStep = Math.max(rawStep, 1);
  const magnitude = 10 ** Math.floor(Math.log10(safeStep));
  const fraction = safeStep / magnitude;
  const nice = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10;
  return nice * magnitude;
}
const AGE_PADDING = 6;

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

    const drawnBoxes = [];
    for (let index = meta.data.length - 1; index >= 0; index -= 1) {
      const point = meta.data[index];
      const rawValue = dataset.data[index]?.y;
      if (rawValue === null || rawValue === undefined) continue;

      const formattedText = `${rawValue.toFixed(1).replace('.', ',')} cm`;
      const width = ctx.measureText(formattedText).width;
      const isFirst = index === 0;
      const isLast = index === meta.data.length - 1;
      const left = isLast ? point.x - 8 - width : isFirst ? point.x + 8 : point.x - width / 2;
      const box = { left: left - 4, right: left + width + 4, y: point.y - 10 };

      // Lewati label yang menimpa label lain (titik pengukuran berdekatan)
      const overlaps = drawnBoxes.some(
        (other) => box.left < other.right && box.right > other.left && Math.abs(box.y - other.y) < 14,
      );
      if (overlaps) continue;
      drawnBoxes.push(box);

      ctx.textAlign = 'left';
      ctx.fillText(formattedText, left, box.y);
    }

    ctx.restore();
  },
};

export default function PantauPertumbuhan({ growth = null }) {
  const [activeMetric, setActiveMetric] = useState('tinggi'); // 'berat' | 'tinggi'
  const points = growth?.points ?? [];
  const history = growth?.history ?? [];

  const makeSeries = (key, unit, title, note, curveKey) => {
    const measured = points.filter(
      (point) =>
        point[key] !== null && point[key] !== undefined &&
        point.age_months !== null && point.age_months !== undefined,
    );
    const ages = measured.map((point) => point.age_months);
    const curveRows = growth?.who_curves?.[curveKey] ?? [];
    const maxCurveAge = curveRows.length ? Math.max(...curveRows.map((row) => row.age_months)) : 60;

    // Sumbu X: jendela usia di sekitar pengukuran anak, bukan seluruh 0-60 bulan
    const firstAge = ages.length ? Math.min(...ages) : 0;
    const lastAge = ages.length ? Math.max(...ages) : MIN_AGE_WINDOW;
    let xMin = Math.max(0, firstAge - AGE_PADDING);
    let xMax = Math.max(lastAge, Math.min(maxCurveAge, lastAge + AGE_PADDING));
    if (xMax - xMin < MIN_AGE_WINDOW) xMin = Math.max(0, xMax - MIN_AGE_WINDOW);
    if (xMax - xMin < MIN_AGE_WINDOW) xMax = xMin + MIN_AGE_WINDOW;
    const xStep = xMax - xMin <= 24 ? 3 : 6;
    xMin = Math.floor(xMin / xStep) * xStep;
    xMax = Math.ceil(xMax / xStep) * xStep;

    // Sertakan satu titik kurva di luar jendela agar garis menyambung sampai tepi grafik
    const visibleRows = curveRows.filter(
      (row) => row.age_months >= xMin - AGE_PADDING && row.age_months <= xMax + AGE_PADDING,
    );

    const yValues = [
      ...measured.map((point) => point[key]),
      ...visibleRows.flatMap((row) => [row.sd_minus_3, row.sd_plus_3]),
    ];
    const rawLow = yValues.length ? Math.min(...yValues) : 0;
    const rawHigh = yValues.length ? Math.max(...yValues) : 1;
    const step = niceStep((rawHigh - rawLow) / 6);
    const low = Math.floor(rawLow / step) * step;
    const high = Math.max(low + step, Math.ceil(rawHigh / step) * step);

    return {
      judul: title,
      satuanLabel: note,
      unit,
      min: low,
      max: high,
      step,
      xMin,
      xMax,
      xStep,
      showPointLabels: unit === 'cm',
      values: measured.map((point) => ({ x: point.age_months, y: point[key] })),
      tooltipTitles: measured.map(
        (point) =>
          `${formatDate(point.measured_at, { day: 'numeric', month: 'short', year: 'numeric' })} · usia ${point.age_months} bln`,
      ),
      curves: CURVE_STYLES.map((style) => ({
        ...style,
        data: visibleRows.map((row) => ({ x: row.age_months, y: row[style.key] })),
      })),
    };
  };
  const GROWTH_DATA = {
    namaAnak: growth?.child?.nickname || growth?.child?.name || 'anak',
    beratBadan: makeSeries('weight_kg', 'kg', 'Berat badan menurut usia', 'Satuan kg', 'weight_for_age'),
    panjangTinggi: makeSeries('height_cm', 'cm', 'Panjang/tinggi badan menurut usia', 'Satuan cm', 'height_for_age'),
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
      ...currentSeries.curves.map((curve) => ({
        label: curve.label,
        data: curve.data,
        borderColor: curve.color,
        borderWidth: curve.width,
        borderDash: curve.dash,
        tension: 0,
        pointRadius: 0,
        pointHoverRadius: 0,
        pointHitRadius: 0,
      })),
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'nearest', intersect: true },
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
        // Hanya titik pengukuran anak yang bisa di-hover, bukan kurva referensi
        filter: (item) => item.datasetIndex === 0,
        backgroundColor: '#1D3B58',
        padding: 10,
        cornerRadius: 8,
        callbacks: {
          title: (items) => currentSeries.tooltipTitles[items[0]?.dataIndex] ?? '',
          label: (ctx) =>
            ` ${formatNumber(ctx.parsed.y)} ${currentSeries.unit}`,
        },
      },
    },
    scales: {
      x: {
        type: 'linear',
        min: currentSeries.xMin,
        max: currentSeries.xMax,
        title: {
          display: true,
          text: 'Usia (bulan)',
          color: '#1E293B',
          font: { size: 11, weight: '500', family: "'Plus Jakarta Sans', sans-serif" },
        },
        grid: { display: false },
        border: { display: false },
        ticks: {
          precision: 0,
          stepSize: currentSeries.xStep,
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
    <div className="min-h-screen bg-[#F7F5F0] flex flex-col pb-14">
      {/* Floating Navbar Orang Tua */}
      <NavbarOrtu />

      {/* Konten Utama */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {/* Judul Halaman */}
        <h1 className="text-2xl sm:text-[32px] font-bold text-[#2E5780] tracking-tight">
          Detail pertumbuhan {GROWTH_DATA.namaAnak}
        </h1>

        {/* Tab Pilihan Metrik (Berat Badan / Panjang/Tinggi) */}
        <div className="flex items-center gap-3 mt-4">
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
              plugins={[pointLabelPlugin]}
            />
          </div>

          <ul className="flex flex-wrap gap-x-5 gap-y-2 mt-5 text-[11px] sm:text-xs font-medium text-[#1E293B]">
            {LEGEND_ITEMS.map((item) => (
              <li key={item.label} className="flex items-center gap-2">
                <svg width="28" height="8" aria-hidden="true">
                  <line
                    x1="0"
                    y1="4"
                    x2="28"
                    y2="4"
                    stroke={item.color}
                    strokeWidth={item.width}
                    strokeDasharray={item.dash || undefined}
                  />
                </svg>
                <span>{item.label}</span>
              </li>
            ))}
          </ul>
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
    </div>
  );
}
