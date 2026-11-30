import React, { useMemo, useState } from 'react';
import { Link, router } from '@inertiajs/react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import SidebarKader from '../../Components/layout/SidebarKader';

const formatDate = (date) => {
  if (!date) return '—';

  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${String(date).slice(0, 10)}T00:00:00`));
};

const attendanceLabel = (status) => ({
  hadir: 'Hadir',
  izin: 'Izin',
  tidak_hadir: 'Tidak hadir',
}[status] ?? '—');

const getStatusBadgeStyle = (status) => {
  if (status === 'Hadir') return 'bg-[#D7F7CC] text-[#1E293B]';
  if (status === 'Tidak hadir') return 'bg-[#F6D7BC] text-[#1E293B]';
  return 'bg-[#D6E8F8] text-[#1D3B58]';
};

const PelayananVerifikasi = ({ visits = {}, children = [] }) => {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [formData, setFormData] = useState({
    childId: String(children[0]?.id ?? ''),
    tanggal: new Date().toISOString().slice(0, 10),
    jenisPelayanan: 'penimbangan',
    catatan: '',
  });
  const rows = useMemo(() => (visits.data ?? []).map((visit) => ({
    id: visit.id,
    namaAnak: visit.child?.name ?? 'Balita',
    jenisLayanan: (visit.services_provided ?? []).join(', ') || 'Pelayanan posyandu',
    tanggal: formatDate(visit.visited_at),
    status: attendanceLabel(visit.attendance_status),
    verifikator: visit.kader?.name ?? '—',
    catatan: visit.service_notes ?? '—',
  })), [visits.data]);
  const currentPage = visits.current_page ?? 1;
  const totalPages = visits.last_page ?? 1;
  const pageNumbers = Array.from({ length: Math.min(totalPages, 5) }, (_, index) => index + 1);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!formData.childId) {
      setErrorMsg('Pilih balita yang menerima pelayanan.');
      return;
    }

    router.post(`/kader/balita/${formData.childId}/kunjungan`, {
      visited_at: formData.tanggal,
      attendance_status: 'hadir',
      services_provided: [formData.jenisPelayanan],
      service_notes: formData.catatan,
    }, {
      onError: (errors) => setErrorMsg(Object.values(errors).join(' ')),
      onSuccess: () => setIsSubmitted(true),
    });
  };

  const changePage = (page) => {
    router.get('/kader/pelayanan', { page }, {
      preserveState: true,
      preserveScroll: true,
    });
  };

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#1E293B] font-['Plus_Jakarta_Sans',sans-serif] flex flex-col lg:flex-row">
      <SidebarKader />
      <main className="flex-1 px-5 py-6 sm:px-8 lg:px-10 lg:py-8 max-w-[1280px]">
        <p className="text-[12.5px] font-medium text-[#334155]">Kader/Pelayanan</p>

        {!isSubmitted ? (
          <>
            <h1 className="mt-3 text-[30px] sm:text-[36px] font-extrabold text-[#1D3B58] tracking-tight leading-tight">
              Catatan pelayanan
            </h1>

            <section className="mt-6 bg-white rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
              <h2 className="text-[17px] sm:text-[18px] font-bold text-[#1D3B58] mb-4">
                Riwayat pelayanan
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] text-left border-collapse">
                  <thead>
                    <tr className="bg-[#E3EEF8] text-[#1D3B58] text-[13px] font-bold">
                      <th className="py-3 px-4 rounded-l-[10px]">Nama Anak</th>
                      <th className="py-3 px-4 text-center">Jenis layanan</th>
                      <th className="py-3 px-4 text-center">Tanggal</th>
                      <th className="py-3 px-4 text-center">Status</th>
                      <th className="py-3 px-4 text-center rounded-r-[10px]">Petugas</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/80 text-[13.5px] text-[#1E293B]">
                    {rows.length ? rows.map((row) => (
                      <tr key={row.id} className="hover:bg-slate-50/90 transition-colors">
                        <td className="py-3.5 px-4 font-medium whitespace-nowrap">{row.namaAnak}</td>
                        <td className="py-3.5 px-4 text-center whitespace-nowrap">{row.jenisLayanan}</td>
                        <td className="py-3.5 px-4 text-center whitespace-nowrap">{row.tanggal}</td>
                        <td className="py-3.5 px-4 text-center whitespace-nowrap">
                          <span className={`inline-block min-w-[120px] px-3.5 py-1 rounded-full text-[12.5px] font-medium ${getStatusBadgeStyle(row.status)}`}>
                            {row.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-center whitespace-nowrap">{row.verifikator}</td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan={5} className="py-10 text-center text-sm text-slate-500">
                          Belum ada catatan pelayanan.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className="mt-5 pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 text-[13.5px] font-semibold text-[#1E293B]">
                <p>Menampilkan {visits.from ?? 0}–{visits.to ?? 0} dari {visits.total ?? 0} riwayat</p>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => changePage(Math.max(1, currentPage - 1))} disabled={currentPage === 1} className="p-1.5 rounded-full text-[#1E293B] hover:bg-slate-100 disabled:opacity-35 disabled:hover:bg-transparent transition-colors cursor-pointer" aria-label="Halaman Sebelumnya">
                    <ChevronLeft className="w-4 h-4 stroke-[2.5] transition-transform duration-200 group-hover:translate-x-1" />
                  </button>
                  {pageNumbers.map((page) => (
                    <button key={page} type="button" onClick={() => changePage(page)} className={`w-7 h-7 rounded-full text-[13px] flex items-center justify-center transition-colors cursor-pointer ${currentPage === page ? 'bg-[#2E5780] text-white font-bold shadow-xs' : 'text-[#1E293B] font-semibold hover:bg-slate-100'}`}>
                      {page}
                    </button>
                  ))}
                  <button type="button" onClick={() => changePage(Math.min(totalPages, currentPage + 1))} disabled={currentPage === totalPages} className="p-1.5 rounded-full text-[#1E293B] hover:bg-slate-100 disabled:opacity-35 disabled:hover:bg-transparent transition-colors cursor-pointer" aria-label="Halaman Berikutnya">
                    <ChevronRight className="w-4 h-4 stroke-[2.5] transition-transform duration-200 group-hover:translate-x-1" />
                  </button>
                </div>
              </div>
            </section>

            <section className="mt-6 bg-white rounded-[24px] p-6 sm:p-7 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
              <h2 className="text-[17px] sm:text-[18px] font-bold text-[#1D3B58] mb-5">
                Tambah catatan pelayanan
              </h2>
              {errorMsg && <div role="alert" className="mb-4 rounded-[14px] bg-orange-50 border border-[#F3831E]/40 px-4 py-3 text-[13.5px] font-medium text-[#9A3412]">{errorMsg}</div>}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="tanggalPelayanan" className="block text-[13.5px] font-bold text-[#1D3B58] mb-2">Tanggal</label>
                    <input id="tanggalPelayanan" type="date" value={formData.tanggal} onChange={(event) => setFormData((previous) => ({ ...previous, tanggal: event.target.value }))} className="w-full bg-white border border-slate-300/90 focus:border-[#2E5780] focus:outline-none rounded-[14px] px-4 py-3 text-[14.5px] font-medium text-[#1E293B] placeholder:text-slate-400 transition-colors" />
                  </div>
                  <div>
                    <label htmlFor="jenisPelayanan" className="block text-[13.5px] font-bold text-[#1D3B58] mb-2">Jenis pelayanan</label>
                    <select id="jenisPelayanan" value={formData.jenisPelayanan} onChange={(event) => setFormData((previous) => ({ ...previous, jenisPelayanan: event.target.value }))} className="w-full bg-white border border-slate-300/90 focus:border-[#2E5780] focus:outline-none rounded-[14px] px-4 py-3 text-[14.5px] font-medium text-[#1E293B] placeholder:text-slate-400 transition-colors">
                      <option value="penimbangan">Penimbangan</option>
                      <option value="imunisasi">Imunisasi</option>
                      <option value="pemeriksaan">Pemeriksaan</option>
                      <option value="konseling_gizi">Konseling gizi</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label htmlFor="namaAnakPelayanan" className="block text-[13.5px] font-bold text-[#1D3B58] mb-2">Nama anak</label>
                  <select id="namaAnakPelayanan" value={formData.childId} onChange={(event) => setFormData((previous) => ({ ...previous, childId: event.target.value }))} className="w-full bg-white border border-slate-300/90 focus:border-[#2E5780] focus:outline-none rounded-[14px] px-4 py-3 text-[14.5px] font-medium text-[#1E293B] placeholder:text-slate-400 transition-colors">
                    <option value="">Pilih balita</option>
                    {children.map((child) => <option key={child.id} value={String(child.id)}>{child.name}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="catatanPelayanan" className="block text-[13.5px] font-bold text-[#1D3B58] mb-2">Catatan</label>
                  <textarea id="catatanPelayanan" rows={3} value={formData.catatan} onChange={(event) => setFormData((previous) => ({ ...previous, catatan: event.target.value }))} placeholder="Tambahkan catatan pelayanan..." className="w-full bg-white border border-slate-300/90 focus:border-[#2E5780] focus:outline-none rounded-[14px] px-4 py-3 text-[14px] text-[#1E293B] placeholder:text-slate-400 resize-none transition-colors" />
                </div>
                <div className="pt-2">
                  <button type="submit" className="bg-[#2E5780] hover:bg-[#234466] text-white text-[15px] font-bold px-8 py-3.5 rounded-full shadow-xs transition-colors duration-200 cursor-pointer">
                    Simpan pelayanan
                  </button>
                </div>
              </form>
            </section>
          </>
        ) : (
          <div className="mt-3">
            <h1 className="text-[30px] sm:text-[36px] font-extrabold text-[#1D3B58] tracking-tight leading-tight">
              Catatan pelayanan tersimpan.
            </h1>
            <div className="mt-6">
              <Link href="/kader/pelayanan" className="bg-[#2E5780] hover:bg-[#234466] text-white text-[15px] font-bold px-8 py-3.5 rounded-full inline-flex items-center gap-2.5 shadow-sm transition-all duration-200 cursor-pointer group">
                <span>Kembali ke Pelayanan</span>
                <ArrowRight className="w-4 h-4 stroke-[2.5] transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default PelayananVerifikasi;
