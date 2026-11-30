import React, { useState } from 'react';
import { Link, router } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import SidebarKader from '../../Components/layout/SidebarKader';

const formatDate = (date) => {
  if (!date) return '—';

  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${String(date).slice(0, 10)}T00:00:00`));
};

const DetailTindakLanjut = ({ visit = {}, ageLabel = '' }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [formData, setFormData] = useState({
    followUpNotes: visit.follow_up_notes ?? '',
  });
  const child = visit.child ?? {};

  const handleSave = (resolve = false) => {
    const payload = {
      posyandu_schedule_id: visit.posyandu_schedule_id,
      visited_at: String(visit.visited_at).slice(0, 10),
      attendance_status: visit.attendance_status,
      services_provided: visit.services_provided ?? [],
      service_notes: visit.service_notes ?? '',
      needs_follow_up: true,
      follow_up_notes: formData.followUpNotes,
    };
    if (resolve) payload.resolve_follow_up = true;

    router.put(`/kader/balita/${visit.child_id}/kunjungan/${visit.id}`, payload, {
      onError: (errors) => setErrorMsg(Object.values(errors).join(' ')),
      onSuccess: () => setIsEditing(false),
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
          <span className="text-[#1D3B58] font-semibold">{child.name ?? 'Detail'}</span>
        </nav>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[30px] sm:text-[36px] font-extrabold text-[#1D3B58] tracking-tight leading-tight">
              Rencana tindak lanjut
            </h1>
            <p className="mt-1 text-[14px] text-[#475569]">
              {child.name ?? 'Balita'} · {ageLabel || 'Usia tidak tersedia'}
            </p>
          </div>
          {isEditing && <span className="bg-[#D6E8F8] text-[#1D3B58] text-[12.5px] font-bold px-4 py-1.5 rounded-full">Mode Edit Aktif</span>}
        </div>

        <section className="mt-6 bg-white rounded-[24px] p-6 sm:p-8 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
          <h2 className="text-[17px] sm:text-[18px] font-bold text-[#1D3B58] mb-5">Tindak Lanjut</h2>
          {errorMsg && <div role="alert" className="mb-5 rounded-[14px] bg-orange-50 border border-[#F3831E]/40 px-4 py-3 text-[13.5px] font-medium text-[#9A3412]">{errorMsg}</div>}

          <div className="space-y-4">
            <div>
              <label className="block text-[13.5px] font-bold text-[#1D3B58] mb-2">Nama Anak</label>
              <input value={child.name ?? ''} readOnly className="w-full border rounded-[14px] px-4 py-3 text-[14.5px] font-medium bg-white border-slate-300/90 text-[#1E293B]" />
            </div>
            <div>
              <label htmlFor="detailRencana" className="block text-[13.5px] font-bold text-[#1D3B58] mb-2">Catatan kondisi dan tindak lanjut</label>
              <textarea id="detailRencana" rows={4} readOnly={!isEditing} value={formData.followUpNotes} onChange={(event) => setFormData({ followUpNotes: event.target.value })} className={`w-full border rounded-[14px] px-4 py-3 text-[14.5px] font-medium resize-none transition-colors ${isEditing ? 'bg-white border-[#2E5780] text-[#1E293B] focus:outline-none' : 'bg-white border-slate-300/90 text-[#1E293B]'}`} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[13.5px] font-bold text-[#1D3B58] mb-2">Tanggal kunjungan</label>
                <input value={formatDate(visit.visited_at)} readOnly className="w-full border rounded-[14px] px-4 py-3 text-[14.5px] font-medium bg-white border-slate-300/90 text-[#1E293B]" />
              </div>
              <div>
                <label className="block text-[13.5px] font-bold text-[#1D3B58] mb-2">Petugas</label>
                <input value={visit.kader?.name ?? '—'} readOnly className="w-full border rounded-[14px] px-4 py-3 text-[14.5px] font-medium bg-white border-slate-300/90 text-[#1E293B]" />
              </div>
            </div>
            <div>
              <label className="block text-[13.5px] font-bold text-[#1D3B58] mb-2">Catatan pelayanan</label>
              <textarea rows={3} value={visit.service_notes ?? ''} readOnly className="w-full border rounded-[14px] px-4 py-3 text-[14.5px] font-medium resize-none bg-white border-slate-300/90 text-[#1E293B]" />
            </div>

            <div className="pt-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button type="button" onClick={() => setIsEditing((previous) => !previous)} className="w-full bg-white hover:bg-slate-50 text-[#1D3B58] text-[15px] font-bold py-3.5 px-6 rounded-full border border-[#2E5780]/70 transition-colors duration-200 cursor-pointer">
                {isEditing ? 'Batal edit' : 'Edit'}
              </button>
              {isEditing ? (
                <button type="button" onClick={() => handleSave()} className="w-full bg-[#2E5780] hover:bg-[#234466] text-white text-[15px] font-bold py-3.5 px-6 rounded-full shadow-xs transition-colors duration-200 cursor-pointer">
                  Simpan data
                </button>
              ) : !visit.follow_up_resolved_at ? (
                <button type="button" onClick={() => handleSave(true)} className="w-full bg-[#2E5780] hover:bg-[#234466] text-white text-[15px] font-bold py-3.5 px-6 rounded-full shadow-xs transition-colors duration-200 cursor-pointer">
                  Tandai selesai
                </button>
              ) : (
                <span className="w-full flex items-center justify-center bg-[#D7F7CC] text-[#1D3B58] text-[15px] font-bold py-3.5 px-6 rounded-full">
                  Tindak lanjut selesai
                </span>
              )}
            </div>
          </div>
        </section>

        <div className="mt-6">
          <Link href="/kader/tindak-lanjut" className="bg-[#2E5780] hover:bg-[#234466] text-white text-[15px] font-bold px-8 py-3.5 rounded-full inline-flex items-center gap-2.5 shadow-sm transition-all duration-200 cursor-pointer group">
            <span>Kembali ke tindak lanjut</span>
            <ArrowRight className="w-4 h-4 stroke-[2.5] transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </div>
      </main>
    </div>
  );
};

export default DetailTindakLanjut;
