import React, { useState } from 'react';
import { Link, router } from '@inertiajs/react';
import { ArrowRight, Calendar } from 'lucide-react';
import SidebarKader from '../../Components/layout/SidebarKader';

const TambahKegiatan = ({ activityTypes = [] }) => {
  // null = tampilan form | 'published' = berhasil diterbitkan | 'draft' = draft tersimpan
  const [submitMode, setSubmitMode] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const [formData, setFormData] = useState({
    namaKegiatan: '',
    jenisKegiatan: activityTypes[0]?.value ?? 'penimbangan',
    tanggal: '',
    waktu: '08:00 - 11:00',
    lokasi: '',
    sasaran: '',
    catatanTambahan: '',
  });

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errorMsg) setErrorMsg('');
  };

  const saveKegiatan = (isPublished) => {
    const [startTime, endTime] = formData.waktu
      .split(/\s*[-–]\s*/)
      .map((time) => time.trim().replace('.', ':'));
    const description = [
      formData.sasaran.trim() ? `Sasaran: ${formData.sasaran.trim()}` : '',
      formData.catatanTambahan.trim(),
    ].filter(Boolean).join('\n');

    router.post('/kader/jadwal-kegiatan', {
      title: formData.namaKegiatan.trim(),
      activity_type: formData.jenisKegiatan,
      scheduled_date: formData.tanggal,
      start_time: startTime,
      end_time: endTime || null,
      location: formData.lokasi.trim(),
      description,
      is_published: isPublished,
    }, {
      onError: (errors) => setErrorMsg(Object.values(errors).join(' ')),
      onSuccess: () => setSubmitMode(isPublished ? 'published' : 'draft'),
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      !formData.namaKegiatan.trim() ||
      !formData.tanggal.trim() ||
      !formData.waktu.trim() ||
      !formData.lokasi.trim()
    ) {
      setErrorMsg(
        'Mohon lengkapi nama kegiatan, tanggal, waktu, dan lokasi kegiatan.'
      );
      return;
    }

    saveKegiatan(true);
  };

  const handleSaveDraft = () => {
    if (
      !formData.namaKegiatan.trim() ||
      !formData.tanggal.trim() ||
      !formData.waktu.trim() ||
      !formData.lokasi.trim()
    ) {
      setErrorMsg(
        'Mohon lengkapi nama kegiatan, tanggal, waktu, dan lokasi sebelum menyimpan draft.'
      );
      return;
    }

    saveKegiatan(false);
  };

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#1E293B] font-['Plus_Jakarta_Sans',sans-serif] flex flex-col lg:flex-row">
      {/* Sidebar Kiri (Menu "Jadwal Kegiatan" aktif) */}
      <SidebarKader />

      {/* Konten Utama Kanan */}
      <main className="flex-1 px-5 py-6 sm:px-8 lg:px-10 lg:py-8 max-w-[1280px]">
        {submitMode === null && (
          <>
            {/* Breadcrumb Form */}
            <nav
              aria-label="Breadcrumb"
              className="text-[12.5px] font-medium text-[#334155] flex flex-wrap items-center gap-1"
            >
              <Link
                href="/kader/dashboard"
                className="hover:text-[#2E5780] transition-colors"
              >
                Kader
              </Link>
              <span>/</span>
              <Link
                href="/kader/jadwal-kegiatan"
                className="hover:text-[#2E5780] transition-colors"
              >
                Jadwal kegiatan
              </Link>
              <span>/</span>
              <span className="text-[#1D3B58] font-semibold">
                Tambah kegiatan
              </span>
            </nav>

            <div className="mt-3">
              <h1 className="text-[30px] sm:text-[36px] font-extrabold text-[#1D3B58] tracking-tight leading-tight">
                Tambah Kegiatan
              </h1>
              <p className="mt-1 text-[14px] text-[#475569]">
                Buat jadwal dan pantau kunjungan
              </p>
            </div>

            <section className="mt-6 bg-white rounded-[24px] p-6 sm:p-8 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
              <h2 className="text-[17px] sm:text-[18px] font-bold text-[#1D3B58] mb-5">
                Detail Kegiatan
              </h2>

              {errorMsg && (
                <div className="mb-5 rounded-[14px] bg-orange-50 border border-[#F3831E]/40 px-4 py-3 text-[13.5px] font-medium text-[#9A3412]">
                  {errorMsg}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Nama Kegiatan */}
                <div>
                  <label
                    htmlFor="namaKegiatan"
                    className="block text-[13.5px] font-bold text-[#1D3B58] mb-2"
                  >
                    Nama Kegiatan
                  </label>
                  <input
                    id="namaKegiatan"
                    type="text"
                    value={formData.namaKegiatan}
                    onChange={(e) =>
                      handleChange('namaKegiatan', e.target.value)
                    }
                    placeholder="Masukkan nama kegiatan"
                    className="w-full bg-white border border-slate-300/90 focus:border-[#2E5780] focus:outline-none rounded-[14px] px-4 py-3 text-[14.5px] font-medium text-[#1E293B] placeholder:text-slate-400 transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="jenisKegiatan"
                    className="block text-[13.5px] font-bold text-[#1D3B58] mb-2"
                  >
                    Jenis kegiatan
                  </label>
                  <select
                    id="jenisKegiatan"
                    value={formData.jenisKegiatan}
                    onChange={(e) => handleChange('jenisKegiatan', e.target.value)}
                    className="w-full bg-white border border-slate-300/90 focus:border-[#2E5780] focus:outline-none rounded-[14px] px-4 py-3 text-[14.5px] font-medium text-[#1E293B] transition-colors"
                  >
                    {activityTypes.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Tanggal & Waktu */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="tanggalKegiatan"
                      className="block text-[13.5px] font-bold text-[#1D3B58] mb-2"
                    >
                      Tanggal
                    </label>
                    <div className="relative">
                      <input
                        id="tanggalKegiatan"
                        type="date"
                        value={formData.tanggal}
                        onChange={(e) =>
                          handleChange('tanggal', e.target.value)
                        }
                        placeholder="20 November 2026"
                        className="w-full bg-white border border-slate-300/90 focus:border-[#2E5780] focus:outline-none rounded-[14px] pl-4 pr-11 py-3 text-[14.5px] font-medium text-[#1E293B] placeholder:text-slate-400 transition-colors"
                      />
                      <Calendar className="w-5 h-5 text-[#475569] absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="waktuKegiatan"
                      className="block text-[13.5px] font-bold text-[#1D3B58] mb-2"
                    >
                      Waktu (WIB)
                    </label>
                    <input
                      id="waktuKegiatan"
                      type="text"
                      value={formData.waktu}
                      onChange={(e) => handleChange('waktu', e.target.value)}
                      placeholder="08.00 - 11.00"
                      className="w-full bg-white border border-slate-300/90 focus:border-[#2E5780] focus:outline-none rounded-[14px] px-4 py-3 text-[14.5px] font-medium text-[#1E293B] placeholder:text-slate-400 transition-colors"
                    />
                  </div>
                </div>

                {/* Lokasi */}
                <div>
                  <label
                    htmlFor="lokasiKegiatan"
                    className="block text-[13.5px] font-bold text-[#1D3B58] mb-2"
                  >
                    Lokasi
                  </label>
                  <input
                    id="lokasiKegiatan"
                    type="text"
                    value={formData.lokasi}
                    onChange={(e) => handleChange('lokasi', e.target.value)}
                    placeholder="Posyandu Melati 01, Balai RW.03"
                    className="w-full bg-white border border-slate-300/90 focus:border-[#2E5780] focus:outline-none rounded-[14px] px-4 py-3 text-[14.5px] font-medium text-[#1E293B] placeholder:text-slate-400 transition-colors"
                  />
                </div>

                {/* Sasaran */}
                <div>
                  <label
                    htmlFor="sasaranKegiatan"
                    className="block text-[13.5px] font-bold text-[#1D3B58] mb-2"
                  >
                    Sasaran
                  </label>
                  <input
                    id="sasaranKegiatan"
                    type="text"
                    value={formData.sasaran}
                    onChange={(e) => handleChange('sasaran', e.target.value)}
                    placeholder="Orang tua balita"
                    className="w-full bg-white border border-slate-300/90 focus:border-[#2E5780] focus:outline-none rounded-[14px] px-4 py-3 text-[14.5px] font-medium text-[#1E293B] placeholder:text-slate-400 transition-colors"
                  />
                </div>

                {/* Catatan Tambahan */}
                <div>
                  <label
                    htmlFor="catatanTambahan"
                    className="block text-[13.5px] font-bold text-[#1D3B58] mb-2"
                  >
                    Catatan tambahan
                  </label>
                  <input
                    id="catatanTambahan"
                    type="text"
                    value={formData.catatanTambahan}
                    onChange={(e) =>
                      handleChange('catatanTambahan', e.target.value)
                    }
                    placeholder="Tambahkan catatan persiapan untuk orang tua"
                    className="w-full bg-white border border-slate-300/90 focus:border-[#2E5780] focus:outline-none rounded-[14px] px-4 py-3 text-[14.5px] font-medium text-[#1E293B] placeholder:text-slate-400 transition-colors"
                  />
                </div>

                {/* Tombol Aksi: Tambah kegiatan & Draft */}
                <div className="pt-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    type="submit"
                    className="w-full bg-[#2E5780] hover:bg-[#234466] text-white text-[15px] font-bold py-3.5 px-6 rounded-full shadow-xs transition-colors duration-200 cursor-pointer"
                  >
                    Tambah kegiatan
                  </button>

                  <button
                    type="button"
                    onClick={handleSaveDraft}
                    className="w-full bg-white hover:bg-slate-50 text-[#1D3B58] text-[15px] font-bold py-3.5 px-6 rounded-full border border-[#2E5780]/70 transition-colors duration-200 cursor-pointer"
                  >
                    Draft
                  </button>
                </div>
              </form>
            </section>
          </>
        )}

        {/* ================= STATE 2: KEGIATAN BERHASIL DITERBITKAN ================= */}
        {submitMode === 'published' && (
          <div>
            <nav
              aria-label="Breadcrumb"
              className="text-[12.5px] font-medium text-[#334155] flex flex-wrap items-center gap-1"
            >
              <Link
                href="/kader/dashboard"
                className="hover:text-[#2E5780] transition-colors"
              >
                Kader
              </Link>
              <span>/</span>
              <Link
                href="/kader/jadwal-kegiatan"
                className="hover:text-[#2E5780] transition-colors"
              >
                Jadwal Kegiatan
              </Link>
              <span>/</span>
              <span className="text-[#1D3B58] font-semibold">
                Tambah kegiatan
              </span>
            </nav>

            <div className="mt-3">
              <h1 className="text-[30px] sm:text-[36px] font-extrabold text-[#1D3B58] tracking-tight leading-tight">
                Kegiatan berhasil ditambahkan.
              </h1>
              <p className="mt-2 text-[14.5px] text-[#334155]">
                Jadwal akan tampil pada kalender keluarga yang terhubung.
              </p>

              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => router.visit('/kader/jadwal-kegiatan')}
                  className="bg-[#2E5780] hover:bg-[#234466] text-white text-[15px] font-bold px-8 py-3.5 rounded-full inline-flex items-center gap-2.5 shadow-sm transition-all duration-200 cursor-pointer group"
                >
                  <span>Lihat jadwal kegiatan</span>
                  <ArrowRight className="w-4 h-4 stroke-[2.5] transition-transform duration-200 group-hover:translate-x-1" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================= STATE 3: DRAFT KEGIATAN TERSIMPAN ================= */}
        {submitMode === 'draft' && (
          <div>
            <nav
              aria-label="Breadcrumb"
              className="text-[12.5px] font-medium text-[#334155] flex flex-wrap items-center gap-1"
            >
              <Link
                href="/kader/dashboard"
                className="hover:text-[#2E5780] transition-colors"
              >
                Kader
              </Link>
              <span>/</span>
              <Link
                href="/kader/jadwal-kegiatan"
                className="hover:text-[#2E5780] transition-colors"
              >
                Jadwal kegiatan
              </Link>
              <span>/</span>
              <span className="text-[#1D3B58] font-semibold">
                Draft Kegiatan tersimpan
              </span>
            </nav>

            <div className="mt-3">
              <h1 className="text-[30px] sm:text-[36px] font-extrabold text-[#1D3B58] tracking-tight leading-tight">
                Draft kegiatan tersimpan
              </h1>
            </div>

            {/* Banner Biru Muda */}
            <div className="mt-5 bg-[#B5D5F0] rounded-[16px] px-6 py-5 shadow-[0_4px_16px_rgba(0,0,0,0.04)] text-[#1D3B58] min-h-[84px] flex flex-col justify-center">
              <p className="text-[13px] font-semibold">Simulasi prototipe</p>
            </div>

            {/* Tombol Kembali ke Pengelolaan */}
            <div className="mt-6">
              <button
                type="button"
                onClick={() => router.visit('/kader/jadwal-kegiatan')}
                className="bg-[#2E5780] hover:bg-[#234466] text-white text-[15px] font-bold px-8 py-3.5 rounded-full inline-flex items-center gap-2.5 shadow-sm transition-all duration-200 cursor-pointer group"
              >
                <span>Kembali ke pengelolaan</span>
                <ArrowRight className="w-4 h-4 stroke-[2.5] transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default TambahKegiatan;