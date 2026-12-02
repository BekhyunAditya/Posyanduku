import React, { useState } from 'react';
import { Link, router } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import SidebarKader from '../../Components/layout/SidebarKader';

const formatDate = (date) => {
  if (!date) return '—';

  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${String(date).slice(0, 10)}T00:00:00`));
};

const TambahTindakLanjut = ({ children = [], schedules = [], kaderName = '' }) => {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [formData, setFormData] = useState({
    childId: String(children[0]?.id ?? ''),
    scheduleId: '',
    attendanceStatus: 'hadir',
    kondisi: '',
    rencana: '',
    tanggal: new Date().toISOString().slice(0, 10),
    catatan: '',
  });

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!formData.childId || !formData.kondisi.trim() || !formData.rencana.trim()) {
      setErrorMsg('Pilih balita serta lengkapi kondisi dan rencana tindak lanjut.');
      return;
    }

    router.post(`/kader/balita/${formData.childId}/kunjungan`, {
      posyandu_schedule_id: formData.scheduleId || null,
      visited_at: formData.tanggal,
      attendance_status: formData.attendanceStatus,
      services_provided: [],
      service_notes: formData.catatan,
      needs_follow_up: true,
      follow_up_notes: `${formData.kondisi.trim()}: ${formData.rencana.trim()}`,
    }, {
      onError: (errors) => setErrorMsg(Object.values(errors).join(' ')),
      onSuccess: () => setIsSubmitted(true),
    });
  };

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#1E293B] font-['Plus_Jakarta_Sans',sans-serif] flex flex-col lg:flex-row">
      <SidebarKader />
      <main className="flex-1 px-5 py-6 sm:px-8 lg:px-10 lg:py-8 max-w-[1280px]">
        <nav aria-label="Breadcrumb" className="text-[12.5px] font-medium text-[#334155] flex flex-wrap items-center gap-1">
          <Link href="/kader/dashboard" className="hover:text-[#2E5780] transition-colors">Kader</Link>
          <span>/</span>
          <Link href="/kader/tindak-lanjut" className="hover:text-[#2E5780] transition-colors">Tindak Lanjut</Link>
          <span>/</span>
          <span className="text-[#1D3B58] font-semibold">Tambah Pendampingan</span>
        </nav>

        {!isSubmitted ? (
          <>
            <div className="mt-3">
              <h1 className="text-[30px] sm:text-[36px] font-extrabold text-[#1D3B58] tracking-tight leading-tight">Tambah Pendampingan</h1>
              <p className="mt-1 text-[14px] text-[#475569]">Catat kunjungan dan tindak lanjut balita.</p>
            </div>
            <section className="mt-6 bg-white rounded-[24px] p-6 sm:p-8 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
              <h2 className="text-[17px] sm:text-[18px] font-bold text-[#1D3B58] mb-5">Detail Tindak Lanjut</h2>
              {errorMsg && <div role="alert" className="mb-5 rounded-[14px] bg-orange-50 border border-[#F3831E]/40 px-4 py-3 text-[13.5px] font-medium text-[#9A3412]">{errorMsg}</div>}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="namaAnak" className="block text-[13.5px] font-bold text-[#1D3B58] mb-2">Nama Anak</label>
                  <select id="namaAnak" value={formData.childId} onChange={(event) => setFormData((previous) => ({ ...previous, childId: event.target.value }))} className="w-full bg-white border border-slate-300/90 focus:border-[#2E5780] focus:outline-none rounded-[14px] px-4 py-3 text-[14.5px] font-medium text-[#1E293B] placeholder:text-slate-400 transition-colors">
                    <option value="">Pilih balita</option>
                    {children.map((child) => <option key={child.id} value={String(child.id)}>{child.name}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="kondisi" className="block text-[13.5px] font-bold text-[#1D3B58] mb-2">Kondisi</label>
                  <input id="kondisi" type="text" value={formData.kondisi} onChange={(event) => setFormData((previous) => ({ ...previous, kondisi: event.target.value }))} placeholder="Contoh: Berat badan belum naik" className="w-full bg-white border border-slate-300/90 focus:border-[#2E5780] focus:outline-none rounded-[14px] px-4 py-3 text-[14.5px] font-medium text-[#1E293B] placeholder:text-slate-400 transition-colors" />
                </div>
                <div>
                  <label htmlFor="rencana" className="block text-[13.5px] font-bold text-[#1D3B58] mb-2">Rencana tindak lanjut</label>
                  <textarea id="rencana" rows={3} value={formData.rencana} onChange={(event) => setFormData((previous) => ({ ...previous, rencana: event.target.value }))} placeholder="Tuliskan rencana pendampingan..." className="w-full bg-white border border-slate-300/90 focus:border-[#2E5780] focus:outline-none rounded-[14px] px-4 py-3 text-[14.5px] font-medium text-[#1E293B] placeholder:text-slate-400 resize-none transition-colors" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="tanggal" className="block text-[13.5px] font-bold text-[#1D3B58] mb-2">Tanggal kunjungan</label>
                    <input id="tanggal" type="date" value={formData.tanggal} onChange={(event) => setFormData((previous) => ({ ...previous, tanggal: event.target.value }))} className="w-full bg-white border border-slate-300/90 focus:border-[#2E5780] focus:outline-none rounded-[14px] px-4 py-3 text-[14.5px] font-medium text-[#1E293B] placeholder:text-slate-400 transition-colors" />
                  </div>
                  <div>
                    <label htmlFor="jadwal" className="block text-[13.5px] font-bold text-[#1D3B58] mb-2">Jadwal Posyandu (opsional)</label>
                    <select id="jadwal" value={formData.scheduleId} onChange={(event) => setFormData((previous) => ({ ...previous, scheduleId: event.target.value }))} className="w-full bg-white border border-slate-300/90 focus:border-[#2E5780] focus:outline-none rounded-[14px] px-4 py-3 text-[14.5px] font-medium text-[#1E293B] placeholder:text-slate-400 transition-colors">
                      <option value="">Tanpa jadwal</option>
                      {schedules.map((schedule) => <option key={schedule.id} value={String(schedule.id)}>{schedule.title} · {formatDate(schedule.scheduled_date)}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label htmlFor="statusKehadiran" className="block text-[13.5px] font-bold text-[#1D3B58] mb-2">Status kehadiran</label>
                  <select id="statusKehadiran" value={formData.attendanceStatus} onChange={(event) => setFormData((previous) => ({ ...previous, attendanceStatus: event.target.value }))} className="w-full bg-white border border-slate-300/90 focus:border-[#2E5780] focus:outline-none rounded-[14px] px-4 py-3 text-[14.5px] font-medium text-[#1E293B] placeholder:text-slate-400 transition-colors">
                    <option value="hadir">Hadir</option>
                    <option value="izin">Izin</option>
                    <option value="tidak_hadir">Tidak hadir</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="petugas" className="block text-[13.5px] font-bold text-[#1D3B58] mb-2">Petugas</label>
                  <input id="petugas" value={kaderName} readOnly className="w-full bg-white border border-slate-300/90 rounded-[14px] px-4 py-3 text-[14.5px] font-medium text-[#1E293B]" />
                </div>
                <div>
                  <label htmlFor="catatan" className="block text-[13.5px] font-bold text-[#1D3B58] mb-2">Catatan kunjungan (opsional)</label>
                  <textarea id="catatan" rows={3} value={formData.catatan} onChange={(event) => setFormData((previous) => ({ ...previous, catatan: event.target.value }))} className="w-full bg-white border border-slate-300/90 focus:border-[#2E5780] focus:outline-none rounded-[14px] px-4 py-3 text-[14.5px] font-medium text-[#1E293B] placeholder:text-slate-400 resize-none transition-colors" />
                </div>
                <div className="pt-3">
                  <button type="submit" className="w-full sm:w-auto bg-[#2E5780] hover:bg-[#234466] text-white text-[15px] font-bold py-3.5 px-8 rounded-full shadow-xs transition-colors duration-200 cursor-pointer">
                    Simpan tindak lanjut
                  </button>
                </div>
              </form>
            </section>
          </>
        ) : (
          <div className="mt-3">
            <h1 className="text-[30px] sm:text-[36px] font-extrabold text-[#1D3B58] tracking-tight leading-tight">Tindak lanjut berhasil dicatat.</h1>
            <div className="mt-6">
              <Link href="/kader/tindak-lanjut" className="bg-[#2E5780] hover:bg-[#234466] text-white text-[15px] font-bold px-8 py-3.5 rounded-full inline-flex items-center gap-2.5 shadow-sm transition-all duration-200 cursor-pointer group">
                <span>Lihat tindak lanjut</span>
                <ArrowRight className="w-4 h-4 stroke-[2.5] transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default TambahTindakLanjut;
