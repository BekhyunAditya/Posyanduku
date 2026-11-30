import React, { useState, useEffect, useRef } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { ChevronDown, ArrowRight, X } from 'lucide-react';
import SidebarAdmin from '../../Components/layout/SidebarAdmin';

const MONTH_OPTIONS = ['November 2026', 'Oktober 2026', 'September 2026'];

const EMPTY_ARTICLE_FORM = {
    education_category_id: '',
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    thumbnail_url: '',
    min_age_months: 0,
    max_age_months: 60,
    reading_time_minutes: 3,
    is_featured: false,
    is_published: false,
};

const EMPTY_CATEGORY_FORM = { name: '', description: '', sort_order: 0 };

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

const formatDate = (value) => {
    if (!value) return 'Belum diterbitkan';
    const [year, month, day] = String(value).slice(0, 10).split('-').map(Number);
    return year && month && day ? `${day} ${MONTH_NAMES[month - 1]} ${year}` : 'Belum diterbitkan';
};

const inputClass =
    'w-full rounded-[14px] bg-[#F4F2EC] px-4 py-3 text-[13px] text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#B5D5F0]';

const FieldError = ({ message }) =>
    message ? <p className="mt-1.5 text-[11px] text-red-600">{message}</p> : null;

const ModalShell = ({ title, onClose, children }) => (
    <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 px-4 py-8"
    >
        <div className="w-full max-w-xl rounded-[24px] bg-white p-6 sm:p-7 shadow-xl">
            <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-[18px] font-bold text-[#1E293B]">{title}</h2>
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Tutup"
                    className="rounded-full p-1.5 text-[#475569] hover:bg-slate-100 cursor-pointer"
                >
                    <X className="h-4 w-4" />
                </button>
            </div>
            {children}
        </div>
    </div>
);

const KelolaEdukasi = ({ articles = { data: [], links: [] }, categories = [], filters = {} }) => {
    const { flash } = usePage().props;
    const [selectedMonth, setSelectedMonth] = useState('November 2026');
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);

    const [articleModal, setArticleModal] = useState(null); // null | { article: object | null }
    const [articleForm, setArticleForm] = useState(EMPTY_ARTICLE_FORM);
    const [categoryModalOpen, setCategoryModalOpen] = useState(false);
    const [categoryForm, setCategoryForm] = useState(EMPTY_CATEGORY_FORM);
    const [editingCategory, setEditingCategory] = useState(null);
    const [errors, setErrors] = useState({});
    const [processing, setProcessing] = useState(false);
    const [search, setSearch] = useState(filters.search ?? '');

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const requestOptions = (onDone) => ({
        preserveScroll: true,
        onStart: () => setProcessing(true),
        onError: (formErrors) => setErrors(formErrors),
        onSuccess: () => {
            setErrors({});
            onDone?.();
        },
        onFinish: () => setProcessing(false),
    });

    const applyFilters = (next) => {
        router.get(
            route('admin.education.index'),
            { ...filters, ...next },
            { preserveState: true, preserveScroll: true, replace: true }
        );
    };

    const openArticleModal = (article = null) => {
        setErrors({});
        setArticleForm(
            article
                ? {
                      education_category_id: article.education_category_id,
                      title: article.title,
                      slug: article.slug,
                      excerpt: article.excerpt ?? '',
                      content: article.content ?? '',
                      thumbnail_url: article.thumbnail_url ?? '',
                      min_age_months: article.min_age_months,
                      max_age_months: article.max_age_months,
                      reading_time_minutes: article.reading_time_minutes,
                      is_featured: Boolean(article.is_featured),
                      is_published: Boolean(article.is_published),
                  }
                : { ...EMPTY_ARTICLE_FORM, education_category_id: categories[0]?.id ?? '' }
        );
        setArticleModal({ article });
    };

    const closeArticleModal = () => {
        setArticleModal(null);
        setErrors({});
    };

    const setArticleField = (name, value) => setArticleForm((prev) => ({ ...prev, [name]: value }));

    const submitArticle = (e) => {
        e.preventDefault();
        const editing = articleModal?.article;
        const payload = { ...articleForm, slug: articleForm.slug || null };

        if (editing) {
            router.put(
                route('admin.education.articles.update', editing.id),
                payload,
                requestOptions(closeArticleModal)
            );
        } else {
            router.post(route('admin.education.articles.store'), payload, requestOptions(closeArticleModal));
        }
    };

    const deleteArticle = (article) => {
        if (!window.confirm(`Hapus artikel "${article.title}"?`)) return;
        router.delete(route('admin.education.articles.destroy', article.id), { preserveScroll: true });
    };

    const submitCategory = (e) => {
        e.preventDefault();
        const reset = () => {
            setCategoryForm(EMPTY_CATEGORY_FORM);
            setEditingCategory(null);
        };

        if (editingCategory) {
            router.put(
                route('admin.education.categories.update', editingCategory.id),
                { ...categoryForm, slug: editingCategory.slug },
                requestOptions(reset)
            );
        } else {
            router.post(route('admin.education.categories.store'), categoryForm, requestOptions(reset));
        }
    };

    const startEditCategory = (category) => {
        setErrors({});
        setEditingCategory(category);
        setCategoryForm({
            name: category.name,
            description: category.description ?? '',
            sort_order: category.sort_order ?? 0,
        });
    };

    const deleteCategory = (category) => {
        if (!window.confirm(`Hapus kategori "${category.name}"?`)) return;
        router.delete(route('admin.education.categories.destroy', category.id), {
            preserveScroll: true,
            onError: (formErrors) => setErrors(formErrors),
        });
    };

    const closeCategoryModal = () => {
        setCategoryModalOpen(false);
        setEditingCategory(null);
        setCategoryForm(EMPTY_CATEGORY_FORM);
        setErrors({});
    };

    return (
        <div className="min-h-screen bg-[#F7F5F0] text-[#1E293B] font-['Plus_Jakarta_Sans',sans-serif] flex flex-col lg:flex-row">
            <Head title="Artikel & Edukasi" />

            <SidebarAdmin activeMenu="edukasi" />

            <main className="flex-1 px-5 py-6 sm:px-8 lg:px-10 lg:py-8 max-w-[1280px]">
                {/* Breadcrumb */}
                <p className="text-xs font-medium text-[#475569] mb-3">
                    Admin/Artikel &amp; edukasi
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
                        Pengetahuan yang mudah ditemukan.
                    </h1>
                    <p className="text-sm sm:text-[15px] text-[#475569] mt-1.5">
                        Kelola artikel, sumber, dan status peninjauan sebelum publikasi.
                    </p>
                </header>

                {flash?.status && (
                    <p role="status" className="mb-4 rounded-[14px] bg-[#E3EEF8] px-4 py-3 text-[13px] font-medium text-[#1D3B58]">
                        {flash.status}
                    </p>
                )}

                {/* Tombol Pill Navigasi (Kelola Kategori & + Tulis artikel) */}
                <div className="flex flex-wrap items-center gap-3 mb-6">
                    <button
                        type="button"
                        onClick={() => setCategoryModalOpen(true)}
                        className="inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-white hover:bg-slate-50 text-[#1D3B58] text-[13px] font-semibold transition-colors cursor-pointer shadow-[0_2px_10px_rgba(0,0,0,0.04)] border border-slate-200/70"
                    >
                        Kelola Kategori
                    </button>

                    <button
                        type="button"
                        onClick={() => openArticleModal()}
                        disabled={categories.length === 0}
                        title={categories.length === 0 ? 'Buat kategori terlebih dahulu' : undefined}
                        className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-white hover:bg-slate-50 disabled:opacity-60 text-[#1D3B58] text-[13px] font-semibold transition-colors cursor-pointer shadow-[0_2px_10px_rgba(0,0,0,0.04)] border border-slate-200/70"
                    >
                        + Tulis artikel
                    </button>
                </div>

                {/* Filter */}
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        applyFilters({ search, page: undefined });
                    }}
                    className="flex flex-wrap items-center gap-3 mb-5"
                >
                    <input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari judul atau ringkasan"
                        aria-label="Cari artikel"
                        className="w-full sm:w-72 rounded-full bg-white px-5 py-2.5 text-[13px] border border-slate-200/70 focus:outline-none focus:ring-2 focus:ring-[#B5D5F0]"
                    />
                    <select
                        value={filters.status ?? ''}
                        onChange={(e) => applyFilters({ status: e.target.value || undefined, page: undefined })}
                        aria-label="Filter status"
                        className="rounded-full bg-white px-4 py-2.5 text-[13px] border border-slate-200/70 cursor-pointer"
                    >
                        <option value="">Semua status</option>
                        <option value="published">Terbit</option>
                        <option value="draft">Draft</option>
                    </select>
                    <select
                        value={filters.category_id ?? ''}
                        onChange={(e) => applyFilters({ category_id: e.target.value || undefined, page: undefined })}
                        aria-label="Filter kategori"
                        className="rounded-full bg-white px-4 py-2.5 text-[13px] border border-slate-200/70 cursor-pointer"
                    >
                        <option value="">Semua kategori</option>
                        {categories.map((category) => (
                            <option key={category.id} value={category.id}>
                                {category.name}
                            </option>
                        ))}
                    </select>
                </form>

                {/* Kartu Tabel Konten Edukasi */}
                <section className="bg-white rounded-[24px] p-5 sm:p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
                    <h2 className="text-[18px] font-bold text-[#1E293B] mb-4">
                        Konten edukasi
                    </h2>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[680px] border-collapse text-left">
                            <thead>
                                <tr className="bg-[#FDEBD3] text-[#1E293B] text-xs font-semibold">
                                    <th className="py-3 px-4 rounded-l-[10px]">
                                        Judul
                                    </th>
                                    <th className="py-3 px-4">Kategori</th>
                                    <th className="py-3 px-4">Status</th>
                                    <th className="py-3 px-4">Diterbitkan</th>
                                    <th className="py-3 px-4 rounded-r-[10px]">
                                        Tindakan
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="text-[13px] text-[#334155]">
                                {articles.data.length === 0 && (
                                    <tr>
                                        <td colSpan={5} className="py-6 px-4 text-center text-[#64748B]">
                                            Belum ada artikel yang sesuai.
                                        </td>
                                    </tr>
                                )}
                                {articles.data.map((article) => (
                                    <tr
                                        key={article.id}
                                        className="border-b border-[#7B9EC0]/60 hover:bg-[#F8FAFC] transition-colors"
                                    >
                                        <td className="py-3.5 px-4 font-medium text-[#1E293B]">
                                            {article.title}
                                        </td>
                                        <td className="py-3.5 px-4 text-[#1E293B]">
                                            {article.category?.name ?? '—'}
                                        </td>
                                        <td className="py-3.5 px-4 text-[#1E293B]">
                                            {article.is_published ? 'Terbit' : 'Draft'}
                                        </td>
                                        <td className="py-3.5 px-4 text-[#1E293B]">
                                            {formatDate(article.published_at)}
                                        </td>
                                        <td className="py-3.5 px-4">
                                            <div className="flex items-center gap-4">
                                                <button
                                                    type="button"
                                                    onClick={() => openArticleModal(article)}
                                                    className="inline-flex items-center gap-1 text-[#1E293B] hover:text-[#2E5780] font-medium transition-colors cursor-pointer"
                                                >
                                                    <span>Sunting</span>
                                                    <ArrowRight className="w-3.5 h-3.5" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => deleteArticle(article)}
                                                    className="text-red-600 hover:underline font-medium cursor-pointer"
                                                >
                                                    Hapus
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Paginasi */}
                    {articles.links?.length > 3 && (
                        <nav aria-label="Paginasi artikel" className="mt-5 flex flex-wrap gap-2">
                            {articles.links.map((link, index) =>
                                link.url ? (
                                    <Link
                                        key={index}
                                        href={link.url}
                                        preserveState
                                        preserveScroll
                                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                                            link.active
                                                ? 'bg-[#2E5780] text-white'
                                                : 'bg-[#E6EFF8] text-[#2E5780] hover:bg-[#d8e7f4]'
                                        }`}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                    />
                                ) : (
                                    <span
                                        key={index}
                                        className="rounded-full px-3.5 py-1.5 text-xs text-slate-400"
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                    />
                                )
                            )}
                        </nav>
                    )}
                </section>
            </main>

            {/* Modal Artikel */}
            {articleModal && (
                <ModalShell
                    title={articleModal.article ? 'Sunting artikel' : 'Tulis artikel'}
                    onClose={closeArticleModal}
                >
                    <form onSubmit={submitArticle} className="space-y-4">
                        <div>
                            <label htmlFor="article-category" className="block text-xs font-semibold mb-2">Kategori</label>
                            <select
                                id="article-category"
                                value={articleForm.education_category_id}
                                onChange={(e) => setArticleField('education_category_id', e.target.value)}
                                className={`${inputClass} cursor-pointer`}
                            >
                                {categories.map((category) => (
                                    <option key={category.id} value={category.id}>
                                        {category.name}
                                    </option>
                                ))}
                            </select>
                            <FieldError message={errors.education_category_id} />
                        </div>

                        <div>
                            <label htmlFor="article-title" className="block text-xs font-semibold mb-2">Judul</label>
                            <input
                                id="article-title"
                                value={articleForm.title}
                                onChange={(e) => setArticleField('title', e.target.value)}
                                className={inputClass}
                            />
                            <FieldError message={errors.title} />
                        </div>

                        <div>
                            <label htmlFor="article-excerpt" className="block text-xs font-semibold mb-2">Ringkasan</label>
                            <textarea
                                id="article-excerpt"
                                rows={2}
                                value={articleForm.excerpt}
                                onChange={(e) => setArticleField('excerpt', e.target.value)}
                                className={inputClass}
                            />
                            <FieldError message={errors.excerpt} />
                        </div>

                        <div>
                            <label htmlFor="article-content" className="block text-xs font-semibold mb-2">Isi materi</label>
                            <textarea
                                id="article-content"
                                rows={6}
                                value={articleForm.content}
                                onChange={(e) => setArticleField('content', e.target.value)}
                                className={inputClass}
                            />
                            <FieldError message={errors.content} />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div>
                                <label htmlFor="article-min-age" className="block text-xs font-semibold mb-2">Usia min (bulan)</label>
                                <input
                                    id="article-min-age"
                                    type="number"
                                    min={0}
                                    max={60}
                                    value={articleForm.min_age_months}
                                    onChange={(e) => setArticleField('min_age_months', e.target.value)}
                                    className={inputClass}
                                />
                                <FieldError message={errors.min_age_months} />
                            </div>
                            <div>
                                <label htmlFor="article-max-age" className="block text-xs font-semibold mb-2">Usia maks (bulan)</label>
                                <input
                                    id="article-max-age"
                                    type="number"
                                    min={0}
                                    max={60}
                                    value={articleForm.max_age_months}
                                    onChange={(e) => setArticleField('max_age_months', e.target.value)}
                                    className={inputClass}
                                />
                                <FieldError message={errors.max_age_months} />
                            </div>
                            <div>
                                <label htmlFor="article-reading-time" className="block text-xs font-semibold mb-2">Waktu baca (menit)</label>
                                <input
                                    id="article-reading-time"
                                    type="number"
                                    min={1}
                                    max={60}
                                    value={articleForm.reading_time_minutes}
                                    onChange={(e) => setArticleField('reading_time_minutes', e.target.value)}
                                    className={inputClass}
                                />
                                <FieldError message={errors.reading_time_minutes} />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="article-thumbnail" className="block text-xs font-semibold mb-2">URL gambar (opsional)</label>
                            <input
                                id="article-thumbnail"
                                value={articleForm.thumbnail_url}
                                onChange={(e) => setArticleField('thumbnail_url', e.target.value)}
                                className={inputClass}
                            />
                            <FieldError message={errors.thumbnail_url} />
                        </div>

                        <div className="flex flex-wrap gap-6 text-[13px]">
                            <label className="inline-flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={articleForm.is_published}
                                    onChange={(e) => setArticleField('is_published', e.target.checked)}
                                />
                                Terbitkan
                            </label>
                            <label className="inline-flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={articleForm.is_featured}
                                    onChange={(e) => setArticleField('is_featured', e.target.checked)}
                                />
                                Artikel unggulan
                            </label>
                        </div>

                        <div className="flex items-center gap-3 pt-2">
                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex items-center justify-center px-8 py-3 rounded-full bg-[#2E5780] hover:bg-[#234466] disabled:opacity-60 text-white text-[12px] font-semibold transition-colors cursor-pointer"
                            >
                                {processing ? 'Menyimpan…' : 'Simpan artikel'}
                            </button>
                            <button
                                type="button"
                                onClick={closeArticleModal}
                                className="text-[12px] font-semibold text-[#475569] hover:underline cursor-pointer"
                            >
                                Batal
                            </button>
                        </div>
                    </form>
                </ModalShell>
            )}

            {/* Modal Kategori */}
            {categoryModalOpen && (
                <ModalShell title="Kelola kategori" onClose={closeCategoryModal}>
                    <ul className="mb-5 divide-y divide-[#7B9EC0]/40">
                        {categories.length === 0 && (
                            <li className="py-3 text-[13px] text-[#64748B]">Belum ada kategori.</li>
                        )}
                        {categories.map((category) => (
                            <li key={category.id} className="flex items-center justify-between gap-3 py-3 text-[13px]">
                                <span>
                                    <span className="font-medium text-[#1E293B]">{category.name}</span>
                                    <span className="ml-2 text-[#64748B]">{category.articles_count ?? 0} artikel</span>
                                </span>
                                <span className="flex items-center gap-4">
                                    <button
                                        type="button"
                                        onClick={() => startEditCategory(category)}
                                        className="font-medium text-[#2E5780] hover:underline cursor-pointer"
                                    >
                                        Ubah
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => deleteCategory(category)}
                                        className="font-medium text-red-600 hover:underline cursor-pointer"
                                    >
                                        Hapus
                                    </button>
                                </span>
                            </li>
                        ))}
                    </ul>
                    <FieldError message={errors.category} />

                    <form onSubmit={submitCategory} className="space-y-4 border-t border-[#7B9EC0]/40 pt-5">
                        <h3 className="text-[14px] font-bold text-[#1E293B]">
                            {editingCategory ? `Ubah kategori: ${editingCategory.name}` : 'Tambah kategori'}
                        </h3>
                        <div>
                            <label htmlFor="category-name" className="block text-xs font-semibold mb-2">Nama kategori</label>
                            <input
                                id="category-name"
                                value={categoryForm.name}
                                onChange={(e) => setCategoryForm((prev) => ({ ...prev, name: e.target.value }))}
                                className={inputClass}
                            />
                            <FieldError message={errors.name} />
                        </div>
                        <div>
                            <label htmlFor="category-description" className="block text-xs font-semibold mb-2">Deskripsi (opsional)</label>
                            <textarea
                                id="category-description"
                                rows={2}
                                value={categoryForm.description}
                                onChange={(e) => setCategoryForm((prev) => ({ ...prev, description: e.target.value }))}
                                className={inputClass}
                            />
                            <FieldError message={errors.description} />
                        </div>
                        <div className="flex items-center gap-3">
                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex items-center justify-center px-8 py-3 rounded-full bg-[#2E5780] hover:bg-[#234466] disabled:opacity-60 text-white text-[12px] font-semibold transition-colors cursor-pointer"
                            >
                                {processing ? 'Menyimpan…' : editingCategory ? 'Simpan perubahan' : 'Tambah kategori'}
                            </button>
                            {editingCategory && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setEditingCategory(null);
                                        setCategoryForm(EMPTY_CATEGORY_FORM);
                                    }}
                                    className="text-[12px] font-semibold text-[#475569] hover:underline cursor-pointer"
                                >
                                    Batal ubah
                                </button>
                            )}
                        </div>
                    </form>
                </ModalShell>
            )}
        </div>
    );
};

export default KelolaEdukasi;
