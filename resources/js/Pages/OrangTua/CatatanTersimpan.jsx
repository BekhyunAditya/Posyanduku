import { Link, usePage } from '@inertiajs/react';
import { ArrowRight, Check } from 'lucide-react';
import NavbarOrtu from '@/Components/layout/NavbarOrtu';

function formatDate(value) {
  if (!value) return 'Tanggal belum tersedia';
  const key = String(value).slice(0, 10);
  const [year, month, day] = key.split('-').map(Number);
  if (!year || !month || !day) return 'Tanggal belum tersedia';

  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(year, month - 1, day));
}

export default function CatatanTersimpan({ savedNote = null }) {
  const { flash = {} } = usePage().props;
  const childName = savedNote?.child?.nickname || savedNote?.child?.name;

  return (
    <div className="min-h-screen bg-[#F7F5F0] flex flex-col pb-14">
      <NavbarOrtu />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 mt-10 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <section className="lg:col-span-6">
            <span className="inline-block bg-[#CBE5FA] text-[#1E4E79] text-xs font-semibold px-4 py-1.5 rounded-full">
              Catatan keluarga
            </span>

            <h1 className="text-3xl sm:text-[34px] font-bold text-[#2E5780] tracking-tight mt-4 leading-tight">
              {savedNote ? 'Catatan konsultasi tersimpan' : 'Belum ada catatan tersimpan'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-700 mt-2">
              {savedNote
                ? 'Catatan ini tersimpan pada akun keluarga dan bisa dibuka kembali.'
                : 'Buat catatan untuk menyiapkan pertanyaan saat kunjungan berikutnya.'}
            </p>

            {flash.status && (
              <p role="status" className="mt-4 text-sm font-medium text-green-800">
                {flash.status}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3.5 mt-6">
              <Link
                href={route('ortu.visit-guide.index')}
                className="bg-[#2E5780] hover:bg-[#234466] text-white text-xs sm:text-[13px] font-semibold px-7 py-3 rounded-xl transition-colors"
              >
                Kembali ke panduan
              </Link>
              <Link
                href={route('ortu.consultation-notes.create')}
                className="bg-white hover:bg-slate-50 border border-[#2E5780] text-[#2E5780] text-xs sm:text-[13px] font-semibold px-7 py-3 rounded-xl transition-colors"
              >
                Buat catatan lain
              </Link>
            </div>

            {savedNote && (
              <div className="flex flex-wrap items-center gap-3 mt-5">
                <div className="inline-flex items-center gap-2 border border-[#BAE0FD] bg-white/70 rounded-full px-3.5 py-1.5">
                  <span className="w-5 h-5 rounded-full bg-[#2E5780] text-white flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3 stroke-[3]" aria-hidden="true" />
                  </span>
                  <span className="text-[11px] font-medium text-slate-700">
                    Dicatat pada {formatDate(savedNote.noted_at)}
                  </span>
                </div>
                {childName && (
                  <div className="inline-flex items-center gap-2 border border-[#BAE0FD] bg-white/70 rounded-full px-3.5 py-1.5">
                    <span className="text-[11px] font-medium text-slate-700">Profil anak: {childName}</span>
                  </div>
                )}
              </div>
            )}

            <p className="text-[11px] text-slate-500 mt-4">
              Catatan ini untuk pendampingan, bukan pengganti arahan tenaga kesehatan.
            </p>
          </section>

          <aside className="lg:col-span-6 bg-[#C5E3FA] rounded-[24px] p-7 sm:p-9 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-[#2E5780] text-white flex items-center justify-center shrink-0">
                <Check className="w-4 h-4 stroke-[2.75]" aria-hidden="true" />
              </span>
              <span className="text-xs sm:text-sm font-bold text-[#2E5780]">
                {savedNote ? 'Tersimpan di akun Anda' : 'Catatan konsultasi keluarga'}
              </span>
            </div>

            <h2 className="text-lg sm:text-[20px] font-bold text-[#1E293B] tracking-tight mt-6">
              {savedNote?.title || 'Ringkasan catatan'}
            </h2>
            {savedNote?.schedule && (
              <p className="mt-1 text-sm text-slate-700">
                {savedNote.schedule.title} · {formatDate(savedNote.schedule.scheduled_date)}
              </p>
            )}
            <hr className="border-t border-[#93BFE3] my-4" />

            {savedNote ? (
              <div className="space-y-4">
                {savedNote.eating_pattern_notes && (
                  <div>
                    <h3 className="text-sm font-bold text-[#2E5780]">Hal yang ingin dibahas</h3>
                    <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-[#1E293B]">
                      {savedNote.eating_pattern_notes}
                    </p>
                  </div>
                )}
                <div>
                  <h3 className="text-sm font-bold text-[#2E5780]">Pertanyaan untuk petugas</h3>
                  <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-[#1E293B]">
                    {savedNote.questions}
                  </p>
                </div>
                {savedNote.follow_up_plan && (
                  <div>
                    <h3 className="text-sm font-bold text-[#2E5780]">Rencana tindak lanjut</h3>
                    <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-[#1E293B]">
                      {savedNote.follow_up_plan}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm leading-relaxed text-slate-700">
                Catatan yang kamu simpan akan tampil di sini dan terhubung dengan profil anak.
              </p>
            )}

            <Link
              href={route('ortu.consultation-notes.create')}
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#2E5780] hover:underline"
            >
              Buka catatan konsultasi
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </aside>
        </div>
      </main>
    </div>
  );
}
