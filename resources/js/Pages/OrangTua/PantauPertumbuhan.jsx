import { useMemo, useState } from 'react';
import { router } from '@inertiajs/react';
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

function formatDate(value) {
  if (!value) return '—';
  const [year, month, day] = String(value).slice(0, 10).split('-').map(Number);
  if (!year || !month || !day) return '—';
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(year, month - 1, day));
}

function formatNumber(value, digits = 1) {
  return value === null || value === undefined
    ? '—'
    : Number(value).toLocaleString('id-ID', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

export default function PantauPertumbuhan({ children = [], selectedChildId = null, growth = null }) {
  const [activeMetric, setActiveMetric] = useState('height');
  const points = growth?.points ?? [];
  const history = growth?.history ?? [];
  const metric = activeMetric === 'weight'
    ? { key: 'weight_kg', label: 'Berat badan', unit: 'kg', curve: 'weight_for_age' }
    : { key: 'height_cm', label: 'Panjang/tinggi badan', unit: 'cm', curve: 'height_for_age' };

  const chartData = useMemo(() => ({
    labels: points.map((point) => formatDate(point.measured_at)),
    datasets: [{
      label: metric.label,
      data: points.map((point) => point[metric.key]),
      borderColor: '#F3831E',
      backgroundColor: '#F3831E',
      borderWidth: 2.5,
      tension: 0.15,
      pointRadius: 4,
      pointHoverRadius: 6,
      spanGaps: true,
    }],
  }), [metric, points]);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1D3B58',
        padding: 10,
        callbacks: {
          label: (context) => ` ${formatNumber(context.parsed.y)} ${metric.unit}`,
        },
      },
    },
    scales: {
      x: { grid: { display: false }, border: { display: false } },
      y: { border: { display: false }, grid: { color: '#D7E0E8' } },
    },
  };

  const changeChild = (event) => router.get(
    route('ortu.growth.index'),
    { child_id: event.target.value },
    { preserveScroll: true },
  );

  return (
    <div className="min-h-screen bg-[#F7F5F0] flex flex-col pb-14">
      <NavbarOrtu />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <h1 className="text-2xl sm:text-[32px] font-bold text-[#2E5780] tracking-tight">
          Pantau pertumbuhan{growth?.child?.nickname ? ` ${growth.child.nickname}` : ''}
        </h1>

        {children.length > 0 && (
          <div className="mt-5 max-w-md">
            <label htmlFor="growth-child" className="mb-1.5 block text-xs font-bold text-[#1E293B]">Profil anak</label>
            <select id="growth-child" value={selectedChildId ?? ''} onChange={changeChild} className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-[#1D3B58]">
              {children.map((child) => <option key={child.id} value={child.id}>{child.nickname || child.name}</option>)}
            </select>
          </div>
        )}

        {!children.length ? (
          <section className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
            Tambahkan profil anak untuk melihat catatan pertumbuhan. <a href={route('ortu.children.create')} className="font-semibold underline">Tambah profil anak</a>
          </section>
        ) : (
          <>
            <div className="flex items-center gap-3 mt-5">
              {[
                ['weight', 'Berat badan'],
                ['height', 'Panjang/Tinggi'],
              ].map(([key, label]) => (
                <button key={key} type="button" onClick={() => setActiveMetric(key)} className={`px-5 py-2 rounded-full text-xs sm:text-[13px] font-semibold transition-all ${activeMetric === key ? 'bg-[#2E5780] text-white' : 'bg-white text-[#2E5780]'}`}>
                  {label}
                </button>
              ))}
            </div>

            <section className="bg-white rounded-[28px] p-7 sm:p-10 shadow-[0_4px_20px_rgba(0,0,0,0.03)] mt-6">
              <h2 className="text-xl sm:text-[26px] font-bold text-[#2E5780] tracking-tight">{metric.label} menurut waktu</h2>
              {points.length ? (
                <div className="h-60 sm:h-72 w-full mt-7">
                  <Line data={chartData} options={chartOptions} />
                </div>
              ) : (
                <p className="mt-4 rounded-xl bg-[#F7F5F0] p-4 text-sm text-slate-600">Belum ada pengukuran untuk profil anak ini. Catatan akan tampil setelah kader mencatat pengukuran di Posyandu.</p>
              )}
            </section>

            {growth?.comparison?.summary_message && (
              <section className="mt-6 rounded-2xl border border-blue-100 bg-blue-50 p-5 text-sm leading-relaxed text-[#1D3B58]">
                <h2 className="font-semibold">Ringkasan pengukuran</h2>
                <p className="mt-1">{growth.comparison.summary_message}</p>
                <p className="mt-2 text-xs text-slate-600">Ringkasan ini untuk pemantauan awal, bukan diagnosis medis.</p>
              </section>
            )}

            <section className="bg-white rounded-[24px] p-6 sm:p-8 shadow-[0_4px_20px_rgba(0,0,0,0.03)] mt-6">
              <h2 className="text-lg sm:text-[20px] font-bold text-[#2E5780] tracking-tight">Riwayat pengukuran</h2>
              {history.length === 0 ? (
                <p className="text-sm text-slate-500 mt-4">Belum ada data pengukuran.</p>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[620px] text-left border-collapse">
                    <thead><tr className="bg-[#F7F5F0] text-[#1E293B] text-xs font-bold">
                      <th className="py-3 px-4 rounded-l-xl">Tanggal</th><th className="py-3 px-4">Usia</th><th className="py-3 px-4">Berat</th><th className="py-3 px-4">Panjang/tinggi</th><th className="py-3 px-4 rounded-r-xl">Pencatat</th>
                    </tr></thead>
                    <tbody className="text-xs text-[#1E293B]">
                      {history.map((item) => (
                        <tr key={item.id} className="border-b border-[#5C7B99]/30">
                          <td className="py-3.5 px-4 font-medium">{formatDate(item.measured_at)}</td>
                          <td className="py-3.5 px-4">{item.age_months ?? '—'} bln</td>
                          <td className="py-3.5 px-4">{formatNumber(item.weight_kg)} kg</td>
                          <td className="py-3.5 px-4">{formatNumber(item.height_cm)} cm</td>
                          <td className="py-3.5 px-4">{item.recorder || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {growth?.disclaimer && <p className="mt-5 text-xs leading-relaxed text-slate-600">{growth.disclaimer}</p>}
          </>
        )}
      </main>
    </div>
  );
}
