import { router } from '@inertiajs/react';
import NavbarOrtu from '@/Components/layout/NavbarOrtu';

function formatDate(value) {
  if (!value) return '—';
  const [year, month, day] = String(value).slice(0, 10).split('-').map(Number);
  if (!year || !month || !day) return '—';
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(year, month - 1, day));
}

function Detail({ label, value }) {
  return <div className="rounded-xl bg-[#F7F5F0] p-4"><p className="text-xs text-slate-600">{label}</p><p className="mt-1 text-sm font-semibold text-[#1D3B58]">{value || 'Belum diisi'}</p></div>;
}

export default function ProfilAnak({ children = [], selectedChild = null }) {
  const chooseChild = (event) => router.get(route('ortu.children.index'), { child_id: event.target.value }, { preserveScroll: true });
  const measurement = selectedChild?.latest_measurement;

  return (
    <div className="min-h-screen bg-[#F7F5F0] flex flex-col pb-14">
      <NavbarOrtu />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <section className="bg-white rounded-[28px] p-7 sm:p-10 shadow-[0_4px_24px_rgba(0,0,0,0.04)]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><p className="text-xs font-semibold text-[#F3831E]">Profil keluarga</p><h1 className="mt-1 text-2xl sm:text-[32px] font-bold text-[#2E5780] tracking-tight">Profil Anak</h1></div>
            <a href={route('ortu.children.create')} className="text-xs font-semibold text-white bg-[#2E5780] hover:bg-[#234466] px-5 py-2.5 rounded-full">+ Tambah Profil Anak</a>
          </div>

          {!selectedChild ? (
            <p className="mt-6 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">Belum ada profil anak. Tambahkan profil untuk mulai menggunakan layanan.</p>
          ) : (
            <>
              {children.length > 1 && <div className="mt-5 max-w-md"><label htmlFor="child-profile" className="mb-1.5 block text-xs font-bold text-[#1E293B]">Pilih profil anak</label><select id="child-profile" value={selectedChild.id} onChange={chooseChild} className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-[#1D3B58]">{children.map((child) => <option key={child.id} value={child.id}>{child.nickname || child.name}</option>)}</select></div>}

              <div className="mt-6 rounded-[24px] bg-[#2E5780] p-6 sm:p-8 text-white">
                <p className="text-xs font-medium text-white/80">{selectedChild.posyandu?.name || 'Posyandu belum ditentukan'}</p>
                <h2 className="mt-1 text-2xl sm:text-3xl font-bold">{selectedChild.name}</h2>
                <p className="mt-1 text-sm text-white/90">Nama panggilan: {selectedChild.nickname || 'Belum diisi'} · {selectedChild.age_label}</p>
              </div>

              <h2 className="mt-7 text-lg font-bold text-[#2E5780]">Data anak</h2>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <Detail label="Tanggal lahir" value={formatDate(selectedChild.birth_date)} />
                <Detail label="Jenis kelamin" value={selectedChild.gender_label} />
                <Detail label="Posyandu" value={selectedChild.posyandu?.name} />
                <Detail label="Berat lahir" value={selectedChild.birth_weight_kg ? `${selectedChild.birth_weight_kg} kg` : null} />
                <Detail label="Panjang lahir" value={selectedChild.birth_height_cm ? `${selectedChild.birth_height_cm} cm` : null} />
                <Detail label="Golongan darah" value={selectedChild.blood_type} />
              </div>
              {selectedChild.notes && <div className="mt-4 rounded-xl border border-slate-100 p-4"><p className="text-xs text-slate-600">Catatan keluarga</p><p className="mt-1 text-sm text-[#1D3B58]">{selectedChild.notes}</p></div>}

              <h2 className="mt-7 text-lg font-bold text-[#2E5780]">Pengukuran terakhir</h2>
              {measurement ? <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3"><Detail label="Tanggal ukur" value={formatDate(measurement.measured_at)} /><Detail label="Berat badan" value={`${measurement.weight_kg} kg`} /><Detail label="Panjang/tinggi" value={`${measurement.height_cm} cm`} /></div> : <p className="mt-3 text-sm text-slate-600">Belum ada data pengukuran untuk anak ini.</p>}
              <div className="mt-7 flex flex-wrap gap-3"><a href={route('ortu.growth.index', { child_id: selectedChild.id })} className="rounded-full bg-[#2E5780] px-6 py-2.5 text-xs font-semibold text-white">Pantau pertumbuhan</a><a href={route('ortu.dashboard', { child_id: selectedChild.id })} className="rounded-full border border-[#2E5780] px-6 py-2.5 text-xs font-semibold text-[#2E5780]">Kembali ke dashboard</a></div>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
