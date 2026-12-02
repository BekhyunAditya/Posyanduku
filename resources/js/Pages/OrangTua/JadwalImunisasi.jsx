import OrtuFooter from '@/Components/layout/OrtuFooter';
import { Link } from '@inertiajs/react';
import NavbarOrtu from '@/Components/layout/NavbarOrtu';
import ChildSelector from '@/Components/common/ChildSelector';

function formatDate(value) {
  if (!value) return 'Belum dijadwalkan';
  const [year, month, day] = String(value).slice(0, 10).split('-').map(Number);
  if (!year || !month || !day) return 'Belum dijadwalkan';
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
    .format(new Date(year, month - 1, day));
}

export default function JadwalImunisasi({ immunization = null, selectedChildId = null }) {
  const catatan = (immunization?.history ?? []).map((item) => ({
    id: item.record_id,
    pelayanan: item.name,
    tanggal: formatDate(item.administered_at),
    status: item.status_label,
    verifikasi: item.verified_by_name
      ? `${item.verification_label} · ${item.verified_by_name}`
      : item.verification_label,
  }));
  const nextImmunization = immunization?.next_immunization;

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#1E293B] font-['Plus_Jakarta_Sans',sans-serif] flex flex-col">
      {/* Floating Navbar Orang Tua */}
      <NavbarOrtu />

      {/* Konten Utama */}
      <main className="flex-1 max-w-[1224px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        {/* Kartu Putih Utama */}
        <section className="bg-white rounded-[28px] p-7 sm:p-10 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
          {/* Judul Halaman */}
          <h1 className="text-2xl sm:text-[32px] font-extrabold text-[#2E5780] tracking-tight">
            Jadwal & riwayat imunisasi
          </h1>
          <ChildSelector selectedChildId={selectedChildId} className="mt-3" />

          {/* Subjudul Bagian Tabel */}
          <h2 className="text-lg sm:text-[21px] font-semibold text-[#2E5780] tracking-tight mt-6">
            Catatan Imunisasi
          </h2>

          {/* Tabel Catatan Imunisasi */}
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left border-collapse">
              <thead>
                <tr className="bg-[#F7F5F0] text-[#1E293B] text-xs font-bold">
                  <th className="py-3 px-4 rounded-l-xl">Pelayanan</th>
                  <th className="py-3 px-4">Tanggal</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 rounded-r-xl">Verifikasi</th>
                </tr>
              </thead>
              <tbody className="text-xs text-[#1E293B]">
                {catatan.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-[#5C7B99]/75 hover:bg-slate-50/60 transition-colors"
                  >
                    <td className="py-3.5 px-4 font-medium">
                      {item.pelayanan}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {item.tanggal}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {item.status}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {item.verifikasi}
                    </td>
                  </tr>
                ))}
                {catatan.length === 0 && (
                  <tr><td colSpan="4" className="py-5 px-4 text-center text-slate-500">Belum ada catatan imunisasi.</td></tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Kartu Konfirmasi Kunjungan Berikutnya */}
          <div className="max-w-sm mt-7">
            <div className="bg-white rounded-[20px] px-6 py-5 shadow-[0_4px_18px_rgba(0,0,0,0.06)] border border-slate-100/80">
              <p className="text-xs font-medium text-slate-600">
                {nextImmunization ? 'Jadwal imunisasi berikutnya' : 'Jadwal imunisasi'}
              </p>
              <p className="text-2xl sm:text-[26px] font-bold text-[#2E5780] tracking-tight mt-1.5">
                {nextImmunization ? formatDate(nextImmunization.scheduled_date ?? nextImmunization.estimated_due_date) : 'Belum tersedia'}
              </p>
              <p className="text-[11px] text-slate-600 leading-relaxed mt-2">
                {nextImmunization
                  ? `${nextImmunization.name} · ${nextImmunization.status_label}`
                  : (immunization?.reference_note || 'Belum ada jadwal imunisasi berikutnya.')}
              </p>
            </div>
          </div>

          {/* Tombol Navigasi Bawah */}
          <div className="flex flex-wrap items-center gap-3.5 mt-7">
            <Link
              href="/ortu/jadwal-posyandu"
              className="bg-[#2E5780] hover:bg-[#234466] text-white text-xs sm:text-[13px] font-semibold px-6 py-2.5 rounded-full transition-colors"
            >
              Lihat kalender posyandu
            </Link>

            <Link
              href="/ortu/buku-kia"
              className="border border-[#2E5780] text-[#2E5780] hover:bg-slate-50 text-xs sm:text-[13px] font-semibold px-7 py-2.5 rounded-full transition-colors"
            >
              Buka riwayat lengkap
            </Link>
          </div>
        </section>
      </main>

      <OrtuFooter />
    </div>
  );
}
