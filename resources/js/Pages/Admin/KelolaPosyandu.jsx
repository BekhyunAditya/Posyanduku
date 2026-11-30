import React, { useState, useEffect, useRef } from 'react';
import { Head, router } from '@inertiajs/react';
import { ChevronDown, ArrowRight } from 'lucide-react';
import SidebarAdmin from '../../Components/layout/SidebarAdmin';

const MONTH_OPTIONS = ['November 2026', 'Oktober 2026', 'September 2026'];

const EMPTY_FORM = { name: '', code: '', address: '', village: '', district: '', city: '', phone: '', routine_schedule: '', description: '', is_active: true };

const KelolaPosyandu = ({ posyandus = { data: [] } }) => {
    const [selectedMonth, setSelectedMonth] = useState(() =>
        new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(new Date())
    );
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [formOpen, setFormOpen] = useState(false);
    const [form, setForm] = useState(EMPTY_FORM);
    const [formErrors, setFormErrors] = useState({});
    const dropdownRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleTambah = () => {
        setEditing(null);
        setForm(EMPTY_FORM);
        setFormErrors({});
        setFormOpen(true);
    };

    const handleUbahData = (item) => {
        setEditing(item);
        setForm({ ...EMPTY_FORM, ...item });
        setFormErrors({});
        setFormOpen(true);
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        const options = { onSuccess: () => setFormOpen(false), onError: setFormErrors };
        if (editing) router.put(`/admin/posyandu/${editing.id}`, form, options);
        else router.post('/admin/posyandu', form, options);
    };

    const handleDelete = () => {
        if (!editing || !window.confirm('Hapus data Posyandu ini?')) return;
        router.delete(`/admin/posyandu/${editing.id}`, { onSuccess: () => setFormOpen(false) });
    };

    const posyanduList = (posyandus.data ?? []).map((item) => ({
        ...item,
        nama: item.name,
        wilayah: [item.village, item.district, item.city].filter(Boolean).join(' · ') || item.address,
        kader: `${item.kaders_count ?? 0} petugas`,
        status: item.is_active ? 'Aktif' : 'Nonaktif',
    }));

    return (
        <div className="min-h-screen bg-[#F7F5F0] text-[#1E293B] font-['Plus_Jakarta_Sans',sans-serif] flex flex-col lg:flex-row">
            <Head title="Data Posyandu - Posyanduku" />

            <SidebarAdmin activeMenu="posyandu" />

            <main className="flex-1 px-5 py-6 sm:px-8 lg:px-10 lg:py-8 max-w-[1280px]">
                {/* Breadcrumb */}
                <p className="text-xs font-medium text-[#475569] mb-3">
                    Admin/Data posyandu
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
                <header className="mb-5">
                    <h1 className="text-3xl sm:text-[36px] font-bold text-[#1E293B] tracking-tight leading-tight">
                        Kelola ruang pelayanan keluarga.
                    </h1>
                    <p className="text-sm sm:text-[15px] text-[#475569] mt-1.5">
                        Pastikan alamat, jadwal operasional, dan penanggung jawab selalu
                        tepat.
                    </p>
                </header>

                {/* Tombol Tambah Posyandu */}
                <div className="mb-6">
                    <button
                        type="button"
                        onClick={handleTambah}
                        className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#2E5780] hover:bg-[#234466] text-white text-[13px] font-semibold transition-colors cursor-pointer shadow-2xs"
                    >
                        + Tambah Posyandu
                    </button>
                </div>

                {/* Kartu Tabel Posyandu Terdaftar */}
                <section className="bg-white rounded-[24px] p-5 sm:p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
                    <h2 className="text-[18px] font-bold text-[#1E293B] mb-4">
                        Posyandu terdaftar
                    </h2>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[640px] border-collapse text-left">
                            <thead>
                                <tr className="bg-[#FDEBD3] text-[#1E293B] text-xs font-semibold">
                                    <th className="py-3 px-4 rounded-l-[10px]">
                                        Nama posyandu
                                    </th>
                                    <th className="py-3 px-4">Wilayah</th>
                                    <th className="py-3 px-4">Kader</th>
                                    <th className="py-3 px-4">Status</th>
                                    <th className="py-3 px-4 rounded-r-[10px]">
                                        Tindakan
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="text-[13px] text-[#334155]">
                                {posyanduList.map((item) => (
                                    <tr
                                        key={item.id}
                                        className="border-b border-[#7B9EC0]/60 hover:bg-[#F8FAFC] transition-colors"
                                    >
                                        <td className="py-3.5 px-4 font-medium text-[#1E293B]">
                                            {item.nama}
                                        </td>
                                        <td className="py-3.5 px-4 text-[#1E293B]">
                                            {item.wilayah}
                                        </td>
                                        <td className="py-3.5 px-4 text-[#1E293B]">
                                            {item.kader}
                                        </td>
                                        <td className="py-3.5 px-4 font-medium text-[#1E293B]">
                                            {item.status}
                                        </td>
                                        <td className="py-3.5 px-4">
                                            <button
                                                type="button"
                                                onClick={() => handleUbahData(item)}
                                                className="inline-flex items-center gap-1 text-[#1E293B] hover:text-[#2E5780] font-medium transition-colors cursor-pointer"
                                            >
                                                <span>Ubah data</span>
                                                <ArrowRight className="w-3.5 h-3.5" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            </main>
            {formOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-xs px-4 py-6 overflow-y-auto">
                    <div className="bg-white rounded-[24px] w-full max-w-xl p-6 shadow-xl border border-slate-100 my-auto">
                        <div className="flex items-start justify-between mb-4">
                            <div><h3 className="text-lg font-bold text-[#1E293B]">{editing ? 'Ubah data Posyandu' : 'Tambah Posyandu'}</h3><p className="text-xs text-[#64748B] mt-0.5">Data digunakan untuk menghubungkan keluarga dan kader.</p></div>
                            <button type="button" onClick={() => setFormOpen(false)} className="p-1.5 rounded-full text-slate-400 hover:bg-slate-100"><span aria-hidden="true">×</span></button>
                        </div>
                        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {[
                                ['name', 'Nama Posyandu', true], ['code', 'Kode Posyandu', false], ['address', 'Alamat', true],
                                ['village', 'Desa/Kelurahan', false], ['district', 'Kecamatan', false], ['city', 'Kota/Kabupaten', false],
                                ['phone', 'Telepon', false], ['routine_schedule', 'Jadwal rutin', false],
                            ].map(([key, label, required]) => <label key={key} className={key === 'address' ? 'sm:col-span-2 text-xs font-semibold text-[#1E293B]' : 'text-xs font-semibold text-[#1E293B]'}>{label}<input required={required} value={form[key] ?? ''} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="mt-1 w-full rounded-[14px] border border-[#2E5780]/50 px-4 py-2.5 text-sm font-normal" /></label>)}
                            <label className="sm:col-span-2 text-xs font-semibold text-[#1E293B]">Keterangan<textarea value={form.description ?? ''} onChange={(e) => setForm({ ...form, description: e.target.value })} className="mt-1 w-full rounded-[14px] border border-[#2E5780]/50 px-4 py-2.5 text-sm font-normal" /></label>
                            <label className="sm:col-span-2 flex items-center gap-2 text-sm text-[#334155]"><input type="checkbox" checked={Boolean(form.is_active)} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />Posyandu aktif</label>
                            {Object.values(formErrors).length > 0 && <p className="sm:col-span-2 text-xs text-red-600">{Object.values(formErrors)[0]}</p>}
                            <div className="sm:col-span-2 flex justify-between gap-2 pt-3 border-t border-slate-100">
                                {editing && <button type="button" onClick={handleDelete} className="px-4 py-2 rounded-full text-xs font-semibold text-red-600 hover:bg-red-50">Hapus Posyandu</button>}
                                <div className="ml-auto flex gap-2"><button type="button" onClick={() => setFormOpen(false)} className="px-4 py-2 rounded-full text-xs font-semibold text-[#475569] hover:bg-slate-100">Batal</button><button type="submit" className="px-5 py-2 rounded-full bg-[#2E5780] hover:bg-[#234466] text-white text-xs font-semibold">Simpan</button></div>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default KelolaPosyandu;
