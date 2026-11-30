import React, { useMemo, useState } from 'react';
import { Link, router } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import SidebarKader from '../../Components/layout/SidebarKader';

const MONTHS = Array.from({ length: 12 }, (_, index) =>
  new Intl.DateTimeFormat('id-ID', { month: 'long' }).format(new Date(2026, index, 1))
);

const formatDate = (date) => {
  if (!date) return '—';

  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${String(date).slice(0, 10)}T00:00:00`));
};

const HasilKunjungan = ({ visits = {}, summary = {}, filters = {} }) => {
  const parsedDate = String(filters.date ?? '').slice(0, 10);
  const initialDate = /^\d{4}-\d{2}-\d{2}$/.test(parsedDate)
    ? parsedDate
    : new Date().toISOString().slice(0, 10);
  const [selectedDate, setSelectedDate] = useState(initialDate);
  const dateParts = selectedDate.split('-');
  const selectedYear = dateParts[0];
  const selectedMonth = dateParts[1];
  const selectedDay = dateParts[2];
  const rows = useMemo(() => (visits.data ?? []).map((visit) => ({
    id: visit.id,
    namaAnak: visit.child?.name ?? 'Balita',
    wali: visit.child?.parent?.name ?? '—',
    kehadiran: visit.attendance_status === 'hadir'
      ? 'Hadir'
      : visit.attendance_status === 'izin' ? 'Izin' : 'Tidak hadir',
    pelayanan: (visit.services_provided ?? []).join(', ') || '—',
    tanggal: formatDate(visit.visited_at),
  })), [visits.data]);
  const currentPage = visits.current_page ?? 1;
  const totalPages = visits.last_page ?? 1;
  const pageNumbers = useMemo(() => {
    if (totalPages <= 5) return Array.from({ length: totalPages }, (_, index) => index + 1);
    if (currentPage <= 3) return [1, 2, 3, '...', totalPages];
    if (currentPage >= totalPages - 2) return [1, '...', totalPages - 2, totalPages - 1, totalPages];
    return [1, '...', currentPage, '...', totalPages];
  }, [currentPage, totalPages]);

  const updateDate = (part, value) => {
    const updatedParts = [...dateParts];
    updatedParts[part] = value;
    const lastDay = new Date(Number(updatedParts[0]), Number(updatedParts[1]), 0).getDate();
    updatedParts[2] = String(Math.min(Number(updatedParts[2]), lastDay)).padStart(2, '0');
    const nextDate = updatedParts.join('-');
    setSelectedDate(nextDate);
    router.get('/kader/jadwal-kegiatan/kunjungan', {
      date: nextDate,
      posyandu_schedule_id: filters.posyandu_schedule_id,
    }, { preserveState: true, preserveScroll: true, replace: true });
  };

  const changePage = (page) => {
    router.get('/kader/jadwal-kegiatan/kunjungan', {
      date: selectedDate,
      posyandu_schedule_id: filters.posyandu_schedule_id,
      page,
    }, { preserveState: true, preserveScroll: true });
  };

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#1E293B] font-['Plus_Jakarta_Sans',sans-serif] flex flex-col lg:flex-row">
      <SidebarKader />
      <main className="flex-1 px-5 py-6 sm:px-8 lg:px-10 lg:py-8 max-w-[1280px]">
        <nav aria-label="Breadcrumb" className="text-[12.5px] font-medium text-[#334155] flex flex-wrap items-center gap-1">
          <Link href="/kader/dashboard" className="hover:text-[#2E5780] transition-colors">Kader</Link>
          <span>/</span>
          <Link href="/kader/jadwal-kegiatan" className="hover:text-[#2E5780] transition-colors">Jadwal kegiatan</Link>
          <span>/</span>
          <span className="text-[#1D3B58] font-semibold">Kunjungan</span>
        </nav>

        <div className="mt-3">
          <h1 className="text-[30px] sm:text-[36px] font-extrabold text-[#1D3B58] tracking-tight leading-tight">Hasil Kunjungan</h1>
          <p className="mt-1 text-[14px] text-[#475569]">Pantau kunjungan berdasarkan tanggal.</p>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <select aria-label="Tanggal" value={selectedDay} onChange={(event) => updateDate(2, event.target.value)} className="min-w-[82px] bg-white border border-slate-300/90 rounded-full px-4 py-1.5 text-[14px] font-semibold text-[#1E293B]">
            {Array.from({ length: 31 }, (_, index) => String(index + 1).padStart(2, '0')).map((day) => <option key={day} value={day}>{day}</option>)}
          </select>
          <select aria-label="Bulan" value={selectedMonth} onChange={(event) => updateDate(1, event.target.value)} className="min-w-[148px] bg-white border border-slate-300/90 rounded-full px-5 py-1.5 text-[14px] font-semibold text-[#1E293B]">
            {MONTHS.map((month, index) => <option key={month} value={String(index + 1).padStart(2, '0')}>{month}</option>)}
          </select>
          <select aria-label="Tahun" value={selectedYear} onChange={(event) => updateDate(0, event.target.value)} className="min-w-[112px] bg-white border border-slate-300/90 rounded-full px-5 py-1.5 text-[14px] font-semibold text-[#1E293B]">
            {[...new Set([String(new Date().getFullYear()), selectedYear, '2025'])].sort().reverse().map((year) => <option key={year} value={year}>{year}</option>)}
          </select>
        </div>

        <section className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
          <div className="bg-white rounded-[20px] px-6 py-5 shadow-[0_4px_18px_rgba(0,0,0,0.04)] flex flex-col justify-center min-h-[116px]">
            <p className="text-[32px] font-extrabold text-[#1D3B58] leading-none">{summary.total_registered ?? 0}</p>
            <p className="mt-2.5 text-[14px] font-medium text-[#1D3B58]">Total balita terdaftar</p>
          </div>
          <div className="bg-white rounded-[20px] px-6 py-5 shadow-[0_4px_18px_rgba(0,0,0,0.04)] flex flex-col justify-center min-h-[116px]">
            <p className="text-[32px] font-extrabold text-[#1D3B58] leading-none">{summary.present ?? 0}</p>
            <p className="mt-2.5 text-[14px] font-medium text-[#1D3B58]">Hadir</p>
          </div>
          <div className="bg-[#F3831E] rounded-[20px] px-6 py-5 shadow-[0_4px_18px_rgba(243,131,30,0.22)] flex flex-col justify-center min-h-[116px]">
            <p className="text-[32px] font-extrabold text-[#1D3B58] leading-none">{summary.absent ?? 0}</p>
            <p className="mt-2.5 text-[14px] font-medium text-[#1D3B58]">Izin / tidak hadir</p>
          </div>
        </section>

        <section className="mt-6 bg-white rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
          <h2 className="text-[17px] sm:text-[18px] font-bold text-[#1D3B58] mb-4">Daftar Kehadiran</h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left border-collapse">
              <thead>
                <tr className="bg-[#E3EEF8] text-[#1D3B58] text-[13px] font-bold">
                  <th className="py-3 px-4 rounded-l-[10px]">Nama Anak</th>
                  <th className="py-3 px-4 text-center">Wali</th>
                  <th className="py-3 px-4 text-center">Kehadiran</th>
                  <th className="py-3 px-4 text-center rounded-r-[10px]">Pelayanan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 text-[13.5px] text-[#1E293B]">
                {rows.length ? rows.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/90 transition-colors">
                    <td className="py-3 px-4 font-medium whitespace-nowrap">{row.namaAnak}</td>
                    <td className="py-3 px-4 text-center whitespace-nowrap">{row.wali}</td>
                    <td className="py-3 px-4 text-center whitespace-nowrap">{row.kehadiran}</td>
                    <td className="py-3 px-4 text-center whitespace-nowrap">{row.pelayanan}</td>
                  </tr>
                )) : (
                  <tr><td colSpan={4} className="py-10 text-center text-sm text-slate-500">Belum ada kunjungan pada tanggal {formatDate(selectedDate)}.</td></tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="mt-5 pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 text-[13.5px] font-semibold text-[#1E293B]">
            <p>Menampilkan {visits.from ?? 0}–{visits.to ?? 0} dari {visits.total ?? 0} data</p>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => changePage(Math.max(1, currentPage - 1))} disabled={currentPage === 1} className="p-1.5 rounded-full text-[#1E293B] hover:bg-slate-100 disabled:opacity-35 disabled:hover:bg-transparent transition-colors cursor-pointer" aria-label="Halaman Sebelumnya"><ChevronLeft className="w-4 h-4 stroke-[2.5]" /></button>
              {pageNumbers.map((page, index) => page === '...' ? <span key={`ellipsis-${index}`} className="px-1.5 select-none">...</span> : <button key={page} type="button" onClick={() => changePage(page)} className={`w-7 h-7 rounded-full text-[13px] flex items-center justify-center transition-colors cursor-pointer ${currentPage === page ? 'bg-[#2E5780] text-white font-bold shadow-xs' : 'text-[#1E293B] font-semibold hover:bg-slate-100'}`}>{page}</button>)}
              <button type="button" onClick={() => changePage(Math.min(totalPages, currentPage + 1))} disabled={currentPage === totalPages} className="p-1.5 rounded-full text-[#1E293B] hover:bg-slate-100 disabled:opacity-35 disabled:hover:bg-transparent transition-colors cursor-pointer" aria-label="Halaman Berikutnya"><ChevronRight className="w-4 h-4 stroke-[2.5]" /></button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default HasilKunjungan;
