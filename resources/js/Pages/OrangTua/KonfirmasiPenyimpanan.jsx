import { Link } from '@inertiajs/react';
import { Check, ChevronRight } from 'lucide-react';
import NavbarOrtu from '@/Components/layout/NavbarOrtu';

export default function KonfirmasiPenyimpanan({ savedChild = null, flash = {} }) {
  const nextActions = [
    { title: 'Lihat grafik pertumbuhan', subtitle: 'Pantau perubahan berat dan tinggi badan anak', href: route('ortu.growth.index') },
    { title: 'Cek jadwal imunisasi', subtitle: 'Lihat jadwal imunisasi anak', href: route('ortu.immunizations.index') },
    { title: 'Lihat jadwal Posyandu', subtitle: 'Cek kegiatan mendatang di Posyandu', href: route('ortu.schedules.index') },
  ];

  return (
    <div className="min-h-screen bg-[#F7F5F0] flex flex-col pb-14">
      <NavbarOrtu />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <p className="text-xs font-semibold text-[#2E5780]">Profil anak</p>
        <h1 className="text-2xl sm:text-[34px] font-bold text-[#2E5780] tracking-tight mt-1">{savedChild ? 'Profil berhasil disimpan' : 'Profil belum tersedia'}</h1>
        <p className="text-xs sm:text-sm text-slate-700 mt-1.5">{flash.status || (savedChild ? 'Data profil anak sudah tersimpan.' : 'Tambahkan profil anak untuk melanjutkan.')}</p>

        {!savedChild ? (
          <Link href={route('ortu.children.create')} className="mt-6 inline-flex rounded-xl bg-[#2E5780] px-6 py-3 text-sm font-semibold text-white">Tambah profil anak</Link>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 mt-6 items-start">
            <section className="lg:col-span-5 bg-[#C5E3FA] rounded-[24px] p-7 sm:p-8 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
              <div className="flex items-center gap-2.5"><span className="w-7 h-7 rounded-full bg-[#2E5780] text-white flex items-center justify-center"><Check className="w-4 h-4 stroke-[2.75]" /></span><span className="text-sm font-bold text-[#2E5780]">Tersimpan</span></div>
              <h2 className="text-2xl sm:text-[26px] font-bold text-[#1E293B] tracking-tight mt-4">{savedChild.name}</h2>
              <p className="text-xs sm:text-[13px] font-medium text-[#1E293B] mt-1">{savedChild.nickname || savedChild.name} · {savedChild.age_label || 'Usia belum tersedia'}</p>
              <p className="text-xs sm:text-[13px] text-[#1E293B] mt-1">{savedChild.posyandu?.name || 'Posyandu belum ditentukan'}</p>
              <p className="text-xs sm:text-[13px] text-[#1E293B] leading-relaxed mt-5">Profil anak kini tersimpan di akun keluarga.</p>
              <div className="flex flex-wrap items-center gap-3 mt-6">
                <Link href={route('ortu.dashboard')} className="text-center bg-[#2E5780] hover:bg-[#234466] text-white text-xs font-semibold px-6 py-3 rounded-xl">Kembali ke beranda</Link>
                <Link href={route('ortu.children.index', { child_id: savedChild.id })} className="text-center bg-white border border-[#2E5780] text-[#2E5780] text-xs font-semibold px-8 py-3 rounded-xl">Lihat profil</Link>
              </div>
            </section>

            <aside className="lg:col-span-7 bg-white rounded-[24px] p-7 sm:p-8 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
              <h2 className="text-lg sm:text-[20px] font-bold text-[#1E293B] tracking-tight">Langkah berikutnya</h2>
              <div className="mt-4 space-y-3">{nextActions.map((item) => <Link key={item.href} href={item.href} className="bg-[#F7F5F0] hover:bg-[#EFECE4] rounded-xl px-5 py-3.5 flex items-center justify-between gap-4 group"><div><p className="text-xs sm:text-[13px] font-bold text-[#1E293B]">{item.title}</p><p className="text-[11px] text-slate-600 mt-0.5">{item.subtitle}</p></div><ChevronRight className="w-4 h-4 text-[#2E5780] shrink-0 group-hover:translate-x-0.5 transition-transform" /></Link>)}</div>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
