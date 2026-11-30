import React from 'react';
import { Link, router } from '@inertiajs/react';
import { ArrowRight, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import SidebarKader from '../../Components/layout/SidebarKader';

const formatDate = (date) => {
  if (!date) return '—';

  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${String(date).slice(0, 10)}T00:00:00`));
};

const TindakLanjut = ({ followUps = {}, filters = {}, summary = {} }) => {
  const rows = (followUps.data ?? []).map((visit) => ({
    id: visit.id,
    childId: visit.child_id,
    namaAnak: visit.child?.name ?? 'Balita',
    rencana: visit.follow_up_notes ?? 'Perlu tindak lanjut',
    jadwal: formatDate(visit.visited_at),
  }));
  const currentPage = followUps.current_page ?? 1;
  const lastPage = followUps.last_page ?? 1;

  const updateFilter = (status, page = 1) => {
    router.get('/kader/tindak-lanjut', { status, page }, {
      preserveScroll: true,
      preserveState: true,
    });
  };

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#1E293B] font-['Plus_Jakarta_Sans',sans-serif] flex flex-col lg:flex-row">
      <SidebarKader />

      <main className="flex-1 px-5 py-6 sm:px-8 lg:px-10 lg:py-8 max-w-[1280px]">
        <nav
          aria-label="Breadcrumb"
          className="text-[12.5px] font-medium text-[#334155] flex items-center gap-1"
        >
          <Link href="/kader/dashboard" className="hover:text-[#2E5780] transition-colors">
            Kader
          </Link>
          <span>/</span>
          <span className="text-[#1D3B58] font-semibold">Tindak Lanjut</span>
        </nav>

        <div className="mt-3">
          <h1 className="text-[30px] sm:text-[36px] font-extrabold text-[#1D3B58] tracking-tight leading-tight">
            Rencana tindak lanjut
          </h1>
          <p className="mt-1 text-[14px] text-[#475569]">
            Pantau kebutuhan dan tindak lanjut balita.
          </p>
        </div>

        <section className="mt-6 bg-white rounded-[24px] p-6 sm:p-8 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[17px] sm:text-[18px] font-bold text-[#1D3B58]">Daftar Pendampingan</h2>
            <select aria-label="Status tindak lanjut" value={filters.status ?? 'open'} onChange={(event) => updateFilter(event.target.value)} className="bg-white border border-slate-300/90 rounded-full px-4 py-2 text-[13px] font-semibold text-[#1E293B]">
              <option value="open">Belum selesai ({summary.open_count ?? 0})</option>
              <option value="resolved">Selesai ({summary.resolved_count ?? 0})</option>
            </select>
          </div>

          <div className="relative overflow-x-auto">
            <table className="w-full min-w-[740px] text-left border-collapse">
              <thead>
                <tr className="bg-[#E3EEF8] text-[#1D3B58] text-[13px] font-bold">
                  <th className="py-3 px-4 rounded-l-[10px]">Nama Anak</th>
                  <th className="py-3 px-4 text-center">Kondisi</th>
                  <th className="py-3 px-4 text-center">Tindak Lanjut</th>
                  <th className="py-3 px-4 text-center">Tanggal Kunjungan</th>
                  <th className="py-3 px-4 text-center rounded-r-[10px]">
                    <span className="sr-only">Aksi</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 text-[13.5px] text-[#1E293B]">
                {rows.length > 0 ? rows.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/90 transition-colors">
                    <td className="py-3.5 px-4 font-medium whitespace-nowrap">{row.namaAnak}</td>
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <span className={`inline-block min-w-[146px] px-3.5 py-1 rounded-full text-[12px] font-medium ${filters.status === 'resolved' ? 'bg-[#D7F7CC] text-[#1E293B]' : 'bg-[#F6D7BC] text-[#1E293B]'}`}>
                        {filters.status === 'resolved' ? 'Selesai' : 'Perlu tindak lanjut'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="inline-block max-w-[205px] leading-snug">{row.rencana}</span>
                    </td>
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">{row.jadwal}</td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <Link
                        href={`/kader/tindak-lanjut/${row.id}`}
                        className="inline-flex items-center gap-1.5 bg-[#2E5780] hover:bg-[#234466] text-white text-[12px] font-semibold px-4 py-1.5 rounded-full transition-colors duration-200"
                      >
                        <span>Lihat detail</span>
                        <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
                      </Link>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-sm text-slate-500">
                      {filters.status === 'resolved' ? 'Belum ada tindak lanjut yang selesai.' : 'Belum ada tindak lanjut terbuka.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="mt-5 flex items-center justify-between gap-3 text-[13px] font-semibold text-[#1E293B]">
            <p>Menampilkan {followUps.from ?? 0}–{followUps.to ?? 0} dari {followUps.total ?? 0} data</p>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => updateFilter(filters.status ?? 'open', Math.max(1, currentPage - 1))} disabled={currentPage === 1} className="p-1.5 rounded-full hover:bg-slate-100 disabled:opacity-35" aria-label="Halaman sebelumnya">
                <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
              </button>
              <span>{currentPage} / {lastPage}</span>
              <button type="button" onClick={() => updateFilter(filters.status ?? 'open', Math.min(lastPage, currentPage + 1))} disabled={currentPage === lastPage} className="p-1.5 rounded-full hover:bg-slate-100 disabled:opacity-35" aria-label="Halaman berikutnya">
                <ChevronRight className="w-4 h-4 stroke-[2.5]" />
              </button>
            </div>
          </div>

          <div className="mt-6 pt-1">
            <Link
              href="/kader/tindak-lanjut/tambah"
              className="inline-flex items-center gap-2 bg-[#2E5780] hover:bg-[#234466] text-white text-[15px] font-bold px-7 py-3 rounded-full shadow-xs transition-colors duration-200"
            >
              <Plus className="w-4 h-4 stroke-[2.8]" />
              <span>Tambah pendampingan</span>
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
};

export default TindakLanjut;
