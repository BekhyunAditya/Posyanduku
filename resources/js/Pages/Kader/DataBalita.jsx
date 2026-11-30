import React, { useEffect, useMemo, useState } from 'react';
import { Link, router } from '@inertiajs/react';
import { Search, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import SidebarKader from '@/Components/layout/SidebarKader';

const formatBirthDate = (value) => {
  if (!value) return '—';
  const date = String(value).slice(0, 10);
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${date}T00:00:00`));
};

const buildQuery = ({ search, gender, ageGroup, page }) => ({
  search: search.trim() || undefined,
  gender: gender === 'all' ? undefined : gender,
  age_group: ageGroup === 'all' ? undefined : ageGroup,
  page: page === 1 ? undefined : page,
});

const USIA_OPTIONS = [
  { label: 'Semua usia', value: 'all' },
  { label: '0 - 12 bulan', value: '0-12' },
  { label: '13 - 24 bulan', value: '13-24' },
  { label: '> 24 bulan', value: '25+' },
];

const GENDER_OPTIONS = [
  { label: 'Jenis kelamin', value: 'all' },
  { label: 'Laki-laki', value: 'L' },
  { label: 'Perempuan', value: 'P' },
];

const DataBalita = ({ children = {}, stats = {}, filters = {} }) => {
  const [searchQuery, setSearchQuery] = useState(filters.search ?? '');
  const [selectedUsia, setSelectedUsia] = useState(filters.age_group || 'all');
  const [selectedGender, setSelectedGender] = useState(filters.gender || 'all');
  const [usiaDropdownOpen, setUsiaDropdownOpen] = useState(false);
  const [genderDropdownOpen, setGenderDropdownOpen] = useState(false);
  const rows = Array.isArray(children) ? children : (children.data ?? []);
  const totalPages = Math.max(1, children.last_page ?? 1);
  const safeCurrentPage = children.current_page ?? 1;
  const startItem = children.from ?? (rows.length > 0 ? 1 : 0);
  const endItem = children.to ?? rows.length;
  const totalItems = children.total ?? rows.length;

  useEffect(() => {
    setSearchQuery(filters.search ?? '');
    setSelectedUsia(filters.age_group || 'all');
    setSelectedGender(filters.gender || 'all');
  }, [filters.search, filters.age_group, filters.gender]);

  useEffect(() => {
    if (searchQuery.trim() === (filters.search ?? '')) return undefined;

    const timer = window.setTimeout(() => {
      router.get(
        '/kader/data-balita',
        buildQuery({ search: searchQuery, gender: selectedGender, ageGroup: selectedUsia, page: 1 }),
        { preserveState: true, preserveScroll: true, replace: true },
      );
    }, 300);

    return () => window.clearTimeout(timer);
  }, [searchQuery, selectedGender, selectedUsia, filters.search]);

  const changeFilters = (gender, ageGroup) => {
    router.get(
      '/kader/data-balita',
      buildQuery({ search: searchQuery, gender, ageGroup, page: 1 }),
      { preserveState: true, preserveScroll: true, replace: true },
    );
  };

  const changePage = (page) => {
    router.get(
      '/kader/data-balita',
      buildQuery({ search: searchQuery, gender: selectedGender, ageGroup: selectedUsia, page }),
      { preserveState: true, preserveScroll: true, replace: true },
    );
  };

  // Susun tombol nomor halaman (1, 2, 3, ..., 16)
  const pageNumbers = useMemo(() => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, idx) => idx + 1);
    }

    if (safeCurrentPage <= 3) {
      return [1, 2, 3, '...', totalPages];
    }

    if (safeCurrentPage >= totalPages - 2) {
      return [1, '...', totalPages - 2, totalPages - 1, totalPages];
    }

    return [1, '...', safeCurrentPage, '...', totalPages];
  }, [safeCurrentPage, totalPages]);

  const activeUsiaLabel =
    USIA_OPTIONS.find((opt) => opt.value === selectedUsia)?.label ||
    'Semua usia';
  const activeGenderLabel =
    GENDER_OPTIONS.find((opt) => opt.value === selectedGender)?.label ||
    'Jenis kelamin';

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#1E293B] font-['Plus_Jakarta_Sans',sans-serif] flex flex-col lg:flex-row">
      {/* Sidebar Kiri */}
      <SidebarKader />

      {/* Konten Utama Kanan */}
      <main className="flex-1 px-5 py-6 sm:px-8 lg:px-10 lg:py-8 max-w-[1280px]">
        {/* Breadcrumb */}
        <p className="text-[12.5px] font-medium text-[#334155]">
          Kader/Data balita
        </p>

        {/* Judul Halaman */}
        <h1 className="mt-3 text-[30px] sm:text-[36px] font-extrabold text-[#1D3B58] tracking-tight leading-tight">
          Data balita binaan
        </h1>

        {/* 3 Kartu Ringkasan */}
        <section className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
          {/* Kartu Total Balita */}
          <div className="bg-[#B5D5F0] rounded-[20px] px-6 py-5 shadow-[0_4px_18px_rgba(0,0,0,0.04)] flex flex-col justify-center min-h-[116px]">
            <p className="text-[32px] font-extrabold text-[#1D3B58] leading-none">
              {stats.total ?? 0}
            </p>
            <p className="mt-2.5 text-[14px] font-medium text-[#1D3B58]">
              Total balita terdaftar
            </p>
          </div>

          {/* Kartu Laki-laki */}
          <div className="bg-white rounded-[20px] px-6 py-5 shadow-[0_4px_18px_rgba(0,0,0,0.04)] flex flex-col justify-center min-h-[116px]">
            <p className="text-[32px] font-extrabold text-[#1D3B58] leading-none">
              {stats.male ?? 0}
            </p>
            <p className="mt-2.5 text-[14px] font-medium text-[#1D3B58]">
              Laki-laki
            </p>
          </div>

          {/* Kartu Perempuan */}
          <div className="bg-white rounded-[20px] px-6 py-5 shadow-[0_4px_18px_rgba(0,0,0,0.04)] flex flex-col justify-center min-h-[116px]">
            <p className="text-[32px] font-extrabold text-[#1D3B58] leading-none">
              {stats.female ?? 0}
            </p>
            <p className="mt-2.5 text-[14px] font-medium text-[#1D3B58]">
              Perempuan
            </p>
          </div>
        </section>

        {/* Baris Pencarian & Filter */}
        <section className="mt-5 flex flex-col md:flex-row items-stretch md:items-center gap-3">
          {/* Input Pencarian */}
          <div className="relative min-w-0 flex-1">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
              }}
              placeholder="Cari nama anak...."
              className="w-full bg-white border border-slate-300/80 focus:border-[#2E5780] focus:outline-none rounded-full pl-5 pr-11 py-2.5 text-[14px] text-[#1E293B] placeholder:text-slate-400 transition-colors"
            />
            <Search className="w-5 h-5 text-[#475569] absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Dropdown Filter Usia */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setUsiaDropdownOpen((prev) => !prev);
                setGenderDropdownOpen(false);
              }}
              className="w-full md:w-auto min-w-[168px] bg-white border border-slate-300/90 hover:border-[#2E5780]/60 rounded-full px-5 py-2.5 text-[14px] font-semibold text-[#1E293B] inline-flex items-center justify-between gap-3 transition-colors cursor-pointer"
            >
              <span>{activeUsiaLabel}</span>
              <ChevronDown
                className={`w-4 h-4 stroke-[2.2] transition-transform duration-200 ${
                  usiaDropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {usiaDropdownOpen && (
              <div className="absolute right-0 mt-1.5 w-48 bg-white rounded-[16px] shadow-[0_10px_28px_rgba(0,0,0,0.08)] border border-slate-100 py-1.5 z-20">
                {USIA_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => {
                      setSelectedUsia(option.value);
                      setUsiaDropdownOpen(false);
                      changeFilters(selectedGender, option.value);
                    }}
                    className={`w-full text-left px-4 py-2 text-[13.5px] font-semibold transition-colors ${
                      selectedUsia === option.value
                        ? 'bg-[#C5E3FA]/60 text-[#1D3B58]'
                        : 'text-[#475569] hover:bg-slate-50'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Dropdown Filter Jenis Kelamin */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setGenderDropdownOpen((prev) => !prev);
                setUsiaDropdownOpen(false);
              }}
              className="w-full md:w-auto min-w-[168px] bg-white border border-slate-300/90 hover:border-[#2E5780]/60 rounded-full px-5 py-2.5 text-[14px] font-semibold text-[#1E293B] inline-flex items-center justify-between gap-3 transition-colors cursor-pointer"
            >
              <span>{activeGenderLabel}</span>
              <ChevronDown
                className={`w-4 h-4 stroke-[2.2] transition-transform duration-200 ${
                  genderDropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {genderDropdownOpen && (
              <div className="absolute right-0 mt-1.5 w-48 bg-white rounded-[16px] shadow-[0_10px_28px_rgba(0,0,0,0.08)] border border-slate-100 py-1.5 z-20">
                {GENDER_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => {
                      setSelectedGender(option.value);
                      setGenderDropdownOpen(false);
                      changeFilters(option.value, selectedUsia);
                    }}
                    className={`w-full text-left px-4 py-2 text-[13.5px] font-semibold transition-colors ${
                      selectedGender === option.value
                        ? 'bg-[#C5E3FA]/60 text-[#1D3B58]'
                        : 'text-[#475569] hover:bg-slate-50'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Kartu Tabel Daftar Balita */}
        <section className="mt-5 bg-white rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
          <h2 className="text-[17px] sm:text-[18px] font-bold text-[#1D3B58] mb-4">
            Daftar Balita
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left border-collapse">
              <thead>
                <tr className="bg-[#E3EEF8] text-[#1D3B58] text-[13px] font-bold">
                  <th className="py-3 px-4 rounded-l-[10px]">Nama Anak</th>
                  <th className="py-3 px-4 text-center">Tanggal Lahir</th>
                  <th className="py-3 px-4 text-center">Usia</th>
                  <th className="py-3 px-4 text-center">Jenis Kelamin</th>
                  <th className="py-3 px-4 text-center">Orang tua</th>
                  <th className="py-3 px-4 text-center rounded-r-[10px]">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 text-[13.5px] text-[#1E293B]">
                {rows.length > 0 ? (
                  rows.map((row) => (
                    <tr
                      key={row.id}
                      className="hover:bg-[#E3EEF8]/40 transition-colors"
                    >
                      <td className="py-3.5 px-4 font-semibold text-[#1D3B58] whitespace-nowrap">
                        <Link href={`/kader/balita/${row.id}`}>{row.name}</Link>
                      </td>
                      <td className="py-3.5 px-4 text-center whitespace-nowrap">
                        {formatBirthDate(row.birth_date)}
                      </td>
                      <td className="py-3.5 px-4 text-center whitespace-nowrap">
                        {row.age_months} bulan
                      </td>
                      <td className="py-3.5 px-4 text-center whitespace-nowrap">
                        {row.gender_label}
                      </td>
                      <td className="py-3.5 px-4 text-center whitespace-nowrap">
                        {row.parent?.name ?? '—'}
                      </td>
                      <td className="py-3.5 px-4 text-center whitespace-nowrap">
                        <span
                          className={`inline-block leading-tight ${
                            row.latest_measurement === null
                              ? 'max-w-[78px] font-medium text-[#1E293B]'
                              : 'text-[#1E293B]'
                          }`}
                        >
                          {row.latest_measurement ? 'Sudah diukur' : 'Belum diukur'}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-10 text-center text-sm text-slate-500"
                    >
                      Data balita tidak ditemukan sesuai filter yang dipilih.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Footer Paginasi */}
          <div className="mt-5 pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 text-[13.5px] font-semibold text-[#1E293B]">
            <p>
              Menampilkan {startItem}–{endItem} dari {totalItems} balita
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => changePage(Math.max(1, safeCurrentPage - 1))}
                disabled={safeCurrentPage === 1}
                className="p-1.5 rounded-full text-[#1E293B] hover:bg-slate-100 disabled:opacity-35 disabled:hover:bg-transparent transition-colors cursor-pointer"
                aria-label="Halaman Sebelumnya"
              >
                <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
              </button>

              {pageNumbers.map((page, index) =>
                page === '...' ? (
                  <span
                    key={`ellipsis-${index}`}
                    className="px-1.5 text-[#1E293B] select-none"
                  >
                    ...
                  </span>
                ) : (
                  <button
                    key={page}
                    type="button"
                    onClick={() => changePage(page)}
                    className={`w-7 h-7 rounded-full text-[13px] flex items-center justify-center transition-colors cursor-pointer ${
                      safeCurrentPage === page
                        ? 'bg-[#2E5780] text-white font-bold shadow-xs'
                        : 'text-[#1E293B] font-semibold hover:bg-slate-100'
                    }`}
                  >
                    {page}
                  </button>
                )
              )}

              <button
                type="button"
                onClick={() => changePage(Math.min(totalPages, safeCurrentPage + 1))}
                disabled={safeCurrentPage === totalPages}
                className="p-1.5 rounded-full text-[#1E293B] hover:bg-slate-100 disabled:opacity-35 disabled:hover:bg-transparent transition-colors cursor-pointer"
                aria-label="Halaman Berikutnya"
              >
                <ChevronRight className="w-4 h-4 stroke-[2.5]" />
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default DataBalita;