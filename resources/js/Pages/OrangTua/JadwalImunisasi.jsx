import { router } from '@inertiajs/react';
import NavbarOrtu from '@/Components/layout/NavbarOrtu';

function formatDate(value) {
  if (!value) return 'Belum dijadwalkan';
  const key = String(value).slice(0, 10);
  const [year, month, day] = key.split('-').map(Number);
  if (!year || !month || !day) return 'Belum dijadwalkan';

  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(year, month - 1, day));
}

function statusClass(status) {
  if (status === 'recorded') return 'bg-green-50 text-green-800';
  if (status === 'overdue' || status === 'missed') return 'bg-amber-50 text-amber-900';
  if (status === 'due') return 'bg-blue-50 text-blue-900';
  return 'bg-slate-100 text-slate-700';
}

export default function JadwalImunisasi({
  children = [],
  selectedChildId = null,
  immunization = null,
}) {
  const history = immunization?.history ?? [];
  const summary = immunization?.summary;
  const nextImmunization = immunization?.next_immunization;

  const handleChildChange = (event) => {
    router.get(
      route('ortu.immunizations.index'),
      { child_id: event.target.value },
      { preserveScroll: true },
    );
  };

  return (
    <div className="min-h-screen bg-[#F7F5F0] flex flex-col pb-14">
      <NavbarOrtu />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <section className="bg-white rounded-[28px] p-7 sm:p-10 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
          <h1 className="text-2xl sm:text-[32px] font-bold text-[#2E5780] tracking-tight">
            Jadwal &amp; riwayat imunisasi
          </h1>

          {children.length > 0 && (
            <div className="mt-5 max-w-md">
              <label htmlFor="child_id" className="mb-1.5 block text-xs font-bold text-[#1E293B]">
                Profil anak
              </label>
              <select
                id="child_id"
                value={selectedChildId ?? ''}
                onChange={handleChildChange}
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-[#1D3B58] focus:border-[#2E5780] focus:outline-none"
              >
                {children.map((child) => (
                  <option key={child.id} value={child.id}>
                    {child.nickname || child.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {!children.length ? (
            <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              Tambahkan profil anak terlebih dahulu untuk melihat jadwal imunisasi.
              <a href={route('ortu.children.create')} className="ml-1 font-semibold underline">
                Tambah profil anak
              </a>
            </div>
          ) : (
            <>
              {summary && (
                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[
                    ['Total jadwal', summary.total_schedules],
                    ['Tercatat', summary.recorded_count],
                    ['Terverifikasi', summary.verified_count],
                    ['Menunggu', summary.pending_verification_count],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-2xl bg-[#F7F5F0] p-4">
                      <p className="text-xs text-slate-600">{label}</p>
                      <p className="mt-1 text-2xl font-bold text-[#2E5780]">{value}</p>
                    </div>
                  ))}
                </div>
              )}

              <h2 className="text-lg sm:text-[21px] font-semibold text-[#2E5780] tracking-tight mt-7">
                Catatan imunisasi
              </h2>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[680px] text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F7F5F0] text-[#1E293B] text-xs font-bold">
                      <th className="py-3 px-4 rounded-l-xl">Imunisasi</th>
                      <th className="py-3 px-4">Tanggal</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 rounded-r-xl">Verifikasi</th>
                    </tr>
                  </thead>
                  <tbody className="text-xs text-[#1E293B]">
                    {history.length > 0 ? history.map((item) => (
                      <tr key={item.record_id} className="border-b border-[#5C7B99]/30 hover:bg-slate-50/60 transition-colors">
                        <td className="py-3.5 px-4 font-medium">
                          <span className="block">{item.name}</span>
                          <span className="mt-1 block text-[11px] text-slate-500">{item.code}</span>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">{formatDate(item.administered_at)}</td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className={`inline-block rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusClass(item.status)}`}>
                            {item.status_label}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="block">{item.verification_label}</span>
                          {item.verified_by_name && <span className="mt-1 block text-[11px] text-slate-500">{item.verified_by_name}</span>}
                        </td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan="4" className="py-6 px-4 text-center text-sm text-slate-600">
                          Belum ada riwayat imunisasi yang tercatat untuk profil ini.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {nextImmunization ? (
                <div className="max-w-lg mt-7 rounded-[20px] px-6 py-5 bg-[#F7F5F0] border border-slate-100">
                  <p className="text-xs font-medium text-slate-600">Jadwal imunisasi berikutnya</p>
                  <p className="mt-1.5 text-xl sm:text-[24px] font-bold text-[#2E5780] tracking-tight">
                    {nextImmunization.name}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#F3831E]">
                    {nextImmunization.age_label} · {formatDate(nextImmunization.estimated_due_date)}
                  </p>
                  <p className="mt-2 text-xs font-semibold text-[#2E5780]">{nextImmunization.status_label}</p>
                  {nextImmunization.description && (
                    <p className="mt-2 text-[11px] leading-relaxed text-slate-600">{nextImmunization.description}</p>
                  )}
                </div>
              ) : (
                <p className="mt-6 text-sm font-medium text-[#2E5780]">
                  Semua jadwal imunisasi dalam daftar sudah tercatat.
                </p>
              )}

              {immunization?.reference_note && (
                <p className="mt-5 text-xs leading-relaxed text-slate-600">{immunization.reference_note}</p>
              )}

              <div className="flex flex-wrap items-center gap-3.5 mt-7">
                <a
                  href={route('ortu.schedules.index')}
                  className="bg-[#2E5780] hover:bg-[#234466] text-white text-xs sm:text-[13px] font-semibold px-6 py-2.5 rounded-full transition-colors"
                >
                  Lihat kalender Posyandu
                </a>
                <a
                  href={route('ortu.buku-kia.show')}
                  className="border border-[#2E5780] text-[#2E5780] hover:bg-slate-50 text-xs sm:text-[13px] font-semibold px-7 py-2.5 rounded-full transition-colors"
                >
                  Buka Buku KIA
                </a>
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
