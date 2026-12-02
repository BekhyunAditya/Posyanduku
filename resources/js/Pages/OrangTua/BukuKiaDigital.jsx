import OrtuFooter from '@/Components/layout/OrtuFooter';
import { Link } from '@inertiajs/react';
import NavbarOrtu from '@/Components/layout/NavbarOrtu';
import ChildSelector from '@/Components/common/ChildSelector';

function formatDate(value, options = { day: 'numeric', month: 'short', year: 'numeric' }) {
  if (!value) return 'Belum ada data';
  const [year, month, day] = String(value).slice(0, 10).split('-').map(Number);
  if (!year || !month || !day) return 'Belum ada data';
  return new Intl.DateTimeFormat('id-ID', options).format(new Date(year, month - 1, day));
}

function formatNumber(value) {
  return value === null || value === undefined
    ? '—'
    : Number(value).toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

export default function BukuKiaDigital({ selectedChild = null, timeline = [], summary = {} }) {
  const latestMeasurement = summary.latest_measurement;
  const BUKU_KIA_DATA = {
    namaPanggilan: selectedChild?.nickname || selectedChild?.name || 'anak',
    linimasa: timeline,
    ringkasan: {
      pengukuranTerakhir: latestMeasurement ? `${formatNumber(latestMeasurement.weight_kg)} kg` : 'Belum ada data',
      detailPengukuran: latestMeasurement
        ? `Panjang ${formatNumber(latestMeasurement.height_cm)} cm · ${formatDate(latestMeasurement.measured_at, { day: 'numeric', month: 'short' })}`
        : 'Belum ada data pengukuran',
      totalKunjungan: `${summary.visits_count ?? 0} kali`,
      periodeKunjungan: summary.visit_period_label || 'Belum ada kunjungan',
    },
  };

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
            Buku KIA pendamping {BUKU_KIA_DATA.namaPanggilan}
          </h1>
          <ChildSelector selectedChildId={selectedChild?.id} className="mt-3" />

          {/* Subjudul Bagian Tabel */}
          <h2 className="text-lg sm:text-[21px] font-semibold text-[#2E5780] tracking-tight mt-6">
            Linimasa kunjungan
          </h2>

          {/* Tabel Linimasa Kunjungan */}
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[620px] text-left border-collapse">
              <thead>
                <tr className="bg-[#FDF2E6] text-[#1E293B] text-xs font-bold">
                  <th className="py-3 px-4 rounded-l-xl">Tanggal</th>
                  <th className="py-3 px-4">Aktivitas</th>
                  <th className="py-3 px-4">Catatan</th>
                  <th className="py-3 px-4 rounded-r-xl">Status</th>
                </tr>
              </thead>
              <tbody className="text-xs text-[#1E293B]">
                {BUKU_KIA_DATA.linimasa.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-[#5C7B99]/75 hover:bg-slate-50/60 transition-colors"
                  >
                    <td className="py-3.5 px-4 font-medium whitespace-nowrap">
                      {item.tanggal}
                    </td>
                    <td className="py-3.5 px-4">{item.aktivitas}</td>
                    <td className="py-3.5 px-4">{item.catatan}</td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {item.status}
                    </td>
                  </tr>
                ))}
                {BUKU_KIA_DATA.linimasa.length === 0 && (
                  <tr>
                    <td colSpan="4" className="py-5 px-4 text-center text-slate-500">
                      Belum ada catatan di Buku KIA.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* 2 Kartu Ringkasan (Pengukuran Terakhir & Kunjungan) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-2xl mt-7">
            {/* Kartu Pengukuran Terakhir */}
            <div className="bg-white rounded-[20px] px-6 py-5 shadow-[0_4px_18px_rgba(0,0,0,0.06)] border border-slate-100/80">
              <p className="text-xs font-medium text-slate-600">
                Pengukuran terakhir
              </p>
              <p className="text-2xl sm:text-[28px] font-bold text-[#2E5780] mt-1.5">
                {BUKU_KIA_DATA.ringkasan.pengukuranTerakhir}
              </p>
              <p className="text-[11px] text-slate-500 mt-1.5">
                {BUKU_KIA_DATA.ringkasan.detailPengukuran}
              </p>
            </div>

            {/* Kartu Total Kunjungan */}
            <div className="bg-white rounded-[20px] px-6 py-5 shadow-[0_4px_18px_rgba(0,0,0,0.06)] border border-slate-100/80">
              <p className="text-xs font-medium text-slate-600">
                Kunjungan
              </p>
              <p className="text-2xl sm:text-[28px] font-bold text-[#2E5780] mt-1.5">
                {BUKU_KIA_DATA.ringkasan.totalKunjungan}
              </p>
              <p className="text-[11px] text-slate-500 mt-1.5">
                {BUKU_KIA_DATA.ringkasan.periodeKunjungan}
              </p>
            </div>
          </div>

          {/* Tombol Navigasi Bawah */}
          <div className="flex flex-wrap items-center gap-3.5 mt-7">
            <Link
              href="/ortu/pertumbuhan"
              className="bg-[#2E5780] hover:bg-[#234466] text-white text-xs sm:text-[13px] font-semibold px-6 py-2.5 rounded-full transition-colors"
            >
              Lihat Pertumbuhan
            </Link>

            <Link
              href="/ortu/imunisasi"
              className="border border-[#2E5780] text-[#2E5780] hover:bg-slate-50 text-xs sm:text-[13px] font-semibold px-7 py-2.5 rounded-full transition-colors"
            >
              Lihat Imunisasi
            </Link>
          </div>
        </section>
      </main>

      <OrtuFooter />
    </div>
  );
}
