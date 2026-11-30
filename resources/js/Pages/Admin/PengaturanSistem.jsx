import React, { useState, useEffect, useRef } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import { ChevronDown } from 'lucide-react';
import SidebarAdmin from '../../Components/layout/SidebarAdmin';

const REFERENCE_ROWS = [
    {
        konfigurasi: 'Kurva pertumbuhan',
        sumber: 'Standar WHO + acuan nasional sesuai kebutuhan',
        status: 'Belum dikonfigurasi',
    },
    {
        konfigurasi: 'Jadwal imunisasi',
        sumber: 'Panduan Kemenkes yang berlaku',
        status: 'Menunggu verifikasi',
    },
    {
        konfigurasi: 'Pencatatan perubahan',
        sumber: 'Akun, waktu, aksi, dan objek yang berubah',
        status: 'Dirancang untuk implementasi',
    },
];

const MONTH_OPTIONS = ['November 2026', 'Oktober 2026', 'September 2026'];

const buildInitialValues = (settings) =>
    Object.fromEntries(settings.map((setting) => [setting.key, setting.value ?? '']));

const isBooleanTrue = (value) => ['true', '1', 'on', 'yes'].includes(String(value).toLowerCase());

const PengaturanSistem = ({ settings = [] }) => {
    const { flash } = usePage().props;
    const [selectedMonth, setSelectedMonth] = useState('November 2026');
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [values, setValues] = useState(() => buildInitialValues(settings));
    const [errors, setErrors] = useState({});
    const [processing, setProcessing] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        setValues(buildInitialValues(settings));
    }, [settings]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleChange = (key, value) => {
        setValues((prev) => ({ ...prev, [key]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        router.patch(
            route('admin.settings.update'),
            {
                settings: settings.map((setting) => ({
                    key: setting.key,
                    value: values[setting.key] ?? '',
                })),
            },
            {
                preserveScroll: true,
                onStart: () => setProcessing(true),
                onError: (formErrors) => setErrors(formErrors),
                onSuccess: () => setErrors({}),
                onFinish: () => setProcessing(false),
            }
        );
    };

    return (
        <div className="min-h-screen bg-[#F7F5F0] text-[#1E293B] font-['Plus_Jakarta_Sans',sans-serif] flex flex-col lg:flex-row">
            <Head title="Pengaturan Sistem" />

            <SidebarAdmin activeMenu="pengaturan" />

            <main className="flex-1 px-5 py-6 sm:px-8 lg:px-10 lg:py-8 max-w-[1280px]">
                {/* Breadcrumb */}
                <p className="text-xs font-medium text-[#475569] mb-3">
                    Admin/Pengaturan
                </p>

                {/* Dropdown Filter Bulan */}
                <div className="relative inline-block mb-6" ref={dropdownRef}>
                    <button
                        type="button"
                        onClick={() => setDropdownOpen((prev) => !prev)}
                        className="inline-flex items-center gap-2.5 bg-[#B5D5F0] hover:bg-[#A6CBEB] text-[#1D3B58] font-semibold text-sm sm:text-[15px] px-5 py-2.5 rounded-full transition-colors cursor-pointer shadow-2xs"
                    >
                        <span>{selectedMonth}</span>
                        <ChevronDown
                            className={`w-4 h-4 stroke-[2.5] transition-transform duration-200 ${
                                dropdownOpen ? 'rotate-180' : ''
                            }`}
                        />
                    </button>

                    {dropdownOpen && (
                        <div className="absolute left-0 mt-2 w-48 bg-white rounded-2xl shadow-lg border border-slate-100 py-1.5 z-20">
                            {MONTH_OPTIONS.map((month) => (
                                <button
                                    key={month}
                                    type="button"
                                    onClick={() => {
                                        setSelectedMonth(month);
                                        setDropdownOpen(false);
                                    }}
                                    className={`w-full text-left px-4 py-2 text-sm transition-colors cursor-pointer ${
                                        selectedMonth === month
                                            ? 'bg-[#E3EEF8] text-[#1D3B58] font-semibold'
                                            : 'text-[#334155] hover:bg-slate-50'
                                    }`}
                                >
                                    {month}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Header Judul */}
                <header className="mb-6">
                    <h1 className="text-3xl sm:text-[36px] font-bold text-[#1E293B] tracking-tight leading-tight">
                        Pengaturan sistem posyanduku
                    </h1>
                    <p className="text-sm sm:text-[15px] text-[#475569] mt-1.5">
                        Kelola pengingat, akses, dan acuan yang digunakan sistem.
                    </p>
                </header>

                {/* Bagian Atas: 2 Kolom (Notifikasi & Akses + Pengembangan Berikutnya) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start mb-6">
                    {/* Kartu Kiri: Notifikasi & akses */}
                    <section className="lg:col-span-8 bg-white rounded-[24px] p-6 sm:p-7 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
                        <h2 className="text-[18px] font-bold text-[#1E293B] mb-5">
                            Notifikasi &amp; akses
                        </h2>

                        {flash?.status && (
                            <p role="status" className="mb-4 rounded-[14px] bg-[#E3EEF8] px-4 py-3 text-[13px] font-medium text-[#1D3B58]">
                                {flash.status}
                            </p>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            {settings.length === 0 && (
                                <p className="text-[13px] text-[#475569]">
                                    Belum ada pengaturan yang tersedia.
                                </p>
                            )}

                            {settings.map((setting) => {
                                const fieldId = `setting-${setting.key}`;
                                const fieldClass =
                                    'w-full rounded-[14px] bg-[#F4F2EC] px-4 py-3 text-[13px] text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#B5D5F0]';
                                const value = values[setting.key] ?? '';
                                const fieldError = Object.entries(errors).find(([name]) =>
                                    name.includes(`.${settings.indexOf(setting)}.`)
                                )?.[1];

                                return (
                                    <div key={setting.key}>
                                        <label
                                            htmlFor={fieldId}
                                            className="block text-xs font-semibold text-[#1E293B] mb-2"
                                        >
                                            {setting.label || setting.key}
                                        </label>

                                        {setting.type === 'boolean' ? (
                                            <select
                                                id={fieldId}
                                                value={isBooleanTrue(value) ? 'true' : 'false'}
                                                onChange={(e) => handleChange(setting.key, e.target.value)}
                                                className={`${fieldClass} appearance-none cursor-pointer`}
                                            >
                                                <option value="true">Aktif</option>
                                                <option value="false">Nonaktif</option>
                                            </select>
                                        ) : String(value).length > 80 ? (
                                            <textarea
                                                id={fieldId}
                                                rows={3}
                                                value={value}
                                                onChange={(e) => handleChange(setting.key, e.target.value)}
                                                className={fieldClass}
                                            />
                                        ) : (
                                            <input
                                                id={fieldId}
                                                type={setting.type === 'integer' ? 'number' : 'text'}
                                                value={value}
                                                onChange={(e) => handleChange(setting.key, e.target.value)}
                                                className={fieldClass}
                                            />
                                        )}

                                        {setting.description && (
                                            <p className="mt-1.5 text-[11px] text-[#64748B]">{setting.description}</p>
                                        )}
                                        {fieldError && (
                                            <p className="mt-1.5 text-[11px] text-red-600">{fieldError}</p>
                                        )}
                                    </div>
                                );
                            })}

                            {/* Tombol Simpan Pengaturan */}
                            <div className="pt-2">
                                <button
                                    type="submit"
                                    disabled={processing || settings.length === 0}
                                    className="inline-flex items-center justify-center px-10 py-3 rounded-full bg-[#2E5780] hover:bg-[#234466] disabled:opacity-60 text-white text-[12px] font-semibold transition-colors cursor-pointer shadow-2xs"
                                >
                                    {processing ? 'Menyimpan…' : 'Simpan pengaturan'}
                                </button>
                            </div>
                        </form>
                    </section>

                    {/* Kartu Kanan: Pengembangan berikutnya */}
                    <aside className="lg:col-span-4 bg-white rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
                        <h2 className="text-[17px] font-bold text-[#1E293B] mb-4">
                            Pengembangan berikutnya
                        </h2>

                        <div>
                            <h3 className="text-[15px] font-bold text-[#F3831E]">
                                WhatsApp / email
                            </h3>
                            <p className="text-xs text-[#475569] mt-1.5 leading-relaxed">
                                Belum diaktifkan. Memerlukan penyedia layanan dan
                                persetujuan penerima.
                            </p>
                        </div>

                        <hr className="border-t border-[#7B9EC0]/60 my-4" />

                        <div>
                            <h3 className="text-[15px] font-bold text-[#F3831E]">
                                Integrasi nasional
                            </h3>
                            <p className="text-xs text-[#475569] mt-1.5 leading-relaxed">
                                Belum terhubung. Hanya dikembangkan setelah izin dan
                                akses resmi tersedia.
                            </p>
                        </div>
                    </aside>
                </div>

                {/* Bagian Bawah: Tabel Acuan kesehatan & jejak perubahan */}
                <section className="bg-white rounded-[24px] p-5 sm:p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
                    <h2 className="text-[18px] font-bold text-[#1E293B] mb-4">
                        Acuan kesehatan &amp; jejak perubahan
                    </h2>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[640px] border-collapse text-left">
                            <thead>
                                <tr className="bg-[#FDEBD3] text-[#1E293B] text-xs font-semibold">
                                    <th className="py-3 px-4 rounded-l-[10px]">
                                        Konfigurasi
                                    </th>
                                    <th className="py-3 px-4">
                                        Sumber yang diperlukan
                                    </th>
                                    <th className="py-3 px-4 rounded-r-[10px]">
                                        Status
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="text-[13px] text-[#334155]">
                                {REFERENCE_ROWS.map((row) => (
                                    <tr
                                        key={row.konfigurasi}
                                        className="border-b border-[#7B9EC0]/60 hover:bg-[#F8FAFC] transition-colors"
                                    >
                                        <td className="py-3.5 px-4 font-medium text-[#1E293B]">
                                            {row.konfigurasi}
                                        </td>
                                        <td className="py-3.5 px-4 text-[#1E293B]">
                                            {row.sumber}
                                        </td>
                                        <td className="py-3.5 px-4 text-[#1E293B]">
                                            {row.status}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            </main>
        </div>
    );
};

export default PengaturanSistem;
