import React from 'react';
import { Link } from '@inertiajs/react';
import SidebarKader from '../../Components/layout/SidebarKader';

const formatDate = (value) => {
  if (!value) return '—';

  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${String(value).slice(0, 10)}T00:00:00`));
};

const formatMeasurement = (value, unit) => (
  value === null || value === undefined ? '—' : `${Number(value).toFixed(1)} ${unit}`
);

const DetailBalita = ({ child = {} }) => {
  const measurements = child.growth_measurements ?? [];
  const visits = child.visits ?? [];
  const latestMeasurement = measurements[0];
  const latestVisit = visits[0];
  const history = measurements.map((measurement) => ({
    id: measurement.id,
    date: measurement.measured_at,
    weight: measurement.weight_kg,
    height: measurement.height_cm,
    staff: measurement.kader?.name ?? '—',
    notes: measurement.notes ?? '—',
  }));

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#1E293B] font-['Plus_Jakarta_Sans',sans-serif] flex flex-col lg:flex-row">
      <SidebarKader />

      <main className="flex-1 px-5 py-6 sm:px-8 lg:px-10 lg:py-8 max-w-[1280px]">
        <nav
          aria-label="Breadcrumb"
          className="text-[12.5px] font-medium text-[#334155] flex flex-wrap items-center gap-1"
        >
          <Link href="/kader/dashboard" className="hover:text-[#2E5780] transition-colors">
            Kader
          </Link>
          <span>/</span>
          <Link href="/kader/data-balita" className="hover:text-[#2E5780] transition-colors">
            Data balita
          </Link>
          <span>/</span>
          <span className="text-[#1D3B58] font-semibold">{child.name ?? 'Detail balita'}</span>
        </nav>

        <div className="mt-3">
          <h1 className="text-[30px] sm:text-[36px] font-extrabold text-[#1D3B58] tracking-tight leading-tight">
            {child.name ?? 'Detail balita'}
          </h1>
          <p className="mt-1 text-[14px] font-medium text-[#334155]">
            {child.age_label ?? 'Usia tidak tersedia'} · {child.gender_label ?? 'Jenis kelamin tidak tersedia'} · Wali: {child.parent?.name ?? '—'}
          </p>
        </div>

        <section className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
          <div className="bg-[#B5D5F0] rounded-[20px] px-6 py-5 shadow-[0_4px_18px_rgba(0,0,0,0.04)] flex flex-col justify-between min-h-[128px]">
            <p className="text-[13.5px] font-medium text-[#1D3B58]">Berat terakhir</p>
            <p className="my-1.5 text-[30px] sm:text-[32px] font-extrabold text-[#1D3B58] leading-none">
              {formatMeasurement(latestMeasurement?.weight_kg, 'kg')}
            </p>
            <p className="text-[12.5px] font-medium text-[#1D3B58]/85">
              {formatDate(latestMeasurement?.measured_at)}
            </p>
          </div>

          <div className="bg-white rounded-[20px] px-6 py-5 shadow-[0_4px_18px_rgba(0,0,0,0.04)] flex flex-col justify-between min-h-[128px]">
            <p className="text-[13.5px] font-medium text-[#334155]">Tinggi terakhir</p>
            <p className="my-1.5 text-[30px] sm:text-[32px] font-extrabold text-[#1D3B58] leading-none">
              {formatMeasurement(latestMeasurement?.height_cm, 'cm')}
            </p>
            <p className="text-[12.5px] font-medium text-[#475569]">Pengukuran terbaru</p>
          </div>

          <div className="bg-white rounded-[20px] px-6 py-5 shadow-[0_4px_18px_rgba(0,0,0,0.04)] flex flex-col justify-between min-h-[128px]">
            <p className="text-[13.5px] font-medium text-[#334155]">Riwayat kunjungan</p>
            <p className="my-1.5 text-[30px] sm:text-[32px] font-extrabold text-[#1D3B58] leading-none">
              {visits.length} kali
            </p>
            <p className="text-[12.5px] font-medium text-[#475569]">
              {latestVisit?.visited_at ? new Date(latestVisit.visited_at).getFullYear() : 'Belum ada kunjungan'}
            </p>
          </div>
        </section>

        <section className="mt-6 bg-white rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
          <h2 className="text-[17px] sm:text-[18px] font-bold text-[#1D3B58] mb-4">
            Riwayat &amp; pendampingan
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left border-collapse">
              <thead>
                <tr className="bg-[#E3EEF8] text-[#1D3B58] text-[13px] font-bold">
                  <th className="py-3 px-4 rounded-l-[10px]">Tanggal</th>
                  <th className="py-3 px-4 text-center">Berat (kg)</th>
                  <th className="py-3 px-4 text-center">Tinggi (cm)</th>
                  <th className="py-3 px-4 text-center">Petugas</th>
                  <th className="py-3 px-4 text-center rounded-r-[10px]">Catatan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 text-[13.5px] text-[#1E293B]">
                {history.length > 0 ? history.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/90 transition-colors">
                    <td className="py-3.5 px-4 font-medium whitespace-nowrap">{formatDate(item.date)}</td>
                    <td className="py-3.5 px-4 text-center">{item.weight ?? '—'}</td>
                    <td className="py-3.5 px-4 text-center">{item.height ?? '—'}</td>
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">{item.staff}</td>
                    <td className="py-3.5 px-4 text-center">{item.notes}</td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-sm text-slate-500">
                      Belum ada riwayat pengukuran untuk balita ini.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
};

export default DetailBalita;
