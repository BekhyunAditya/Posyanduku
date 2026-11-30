import PublicFooter from "@/Components/layout/PublicFooter";
import OrtuFooter from "@/Components/layout/OrtuFooter";
import { Link, router, usePage } from "@inertiajs/react";
import Navbar from "@/Components/layout/Navbar";
import NavbarOrtu from "@/Components/layout/NavbarOrtu";
import fallbackImage from "@/Assets/images/ibu-anak-login.png";

const ALL_TOPICS = "Semua Topik";

export default function DetailEdukasi({
    article,
    relatedArticles = [],
    categories = [],
}) {
    const { auth } = usePage().props;
    const isParent = auth?.user?.role === "orang_tua";
    const basePath = isParent ? "/ortu/edukasi" : "/edukasi";

    const handleCategoryClick = (category) => {
        router.visit(
            category.slug === ALL_TOPICS
                ? basePath
                : `${basePath}?topik=${encodeURIComponent(category.slug)}`,
        );
    };

    const contentParagraphs = (article.content || "")
        .split(/\r?\n\s*\r?\n/)
        .filter((paragraph) => paragraph.trim() !== "");

    return (
        <div className="min-h-screen bg-[#F7F5F0] text-[#1E293B] font-['Plus_Jakarta_Sans',sans-serif] flex flex-col">
            {isParent ? <NavbarOrtu /> : (
                <div className="w-full [&>header>div]:max-w-[1224px] [&>div]:max-w-[1224px] [&_nav]:max-w-[1224px]">
                    <Navbar />
                </div>
            )}

            <main className="flex-1 max-w-[1224px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
                <h1 className="text-2xl sm:text-[32px] font-extrabold text-[#2E5780] tracking-tight">
                    Edukasi untuk si kecil
                </h1>

                <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 mt-4">
                    {[{ name: ALL_TOPICS, slug: ALL_TOPICS }, ...categories].map(
                        (category) => {
                            const isActive =
                                category.slug === article.category?.slug;

                            return (
                                <button
                                    key={category.slug}
                                    type="button"
                                    onClick={() =>
                                        handleCategoryClick(category)
                                    }
                                    className={`px-5 py-2 rounded-full text-xs sm:text-[13px] font-semibold transition-all cursor-pointer ${
                                        isActive
                                            ? "bg-[#2E5780] text-white shadow-[0_2px_10px_rgba(46,87,128,0.2)]"
                                            : "bg-white text-[#1D3B58] shadow-[0_2px_10px_rgba(0,0,0,0.04)] hover:bg-slate-50"
                                    }`}
                                >
                                    {category.name}
                                </button>
                            );
                        },
                    )}
                </div>

                <article className="bg-white rounded-[28px] p-6 sm:p-10 shadow-[0_4px_20px_rgba(0,0,0,0.03)] mt-6">
                    <div className="w-full h-56 sm:h-72 lg:h-[320px] rounded-2xl bg-[#E8F1F8] overflow-hidden">
                        <img
                            src={article.thumbnail_url || fallbackImage}
                            alt={article.title}
                            onError={(event) => {
                                event.currentTarget.src = fallbackImage;
                            }}
                            className="w-full h-full object-cover object-[center_25%] select-none"
                        />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8 items-stretch">
                        <div className="lg:col-span-5 flex flex-col justify-between">
                            <div>
                                <span className="text-xs sm:text-sm font-bold text-[#F3831E]">
                                    {article.category?.name}
                                </span>
                                <h2 className="text-2xl sm:text-[28px] font-bold text-[#2E5780] leading-[1.26] tracking-tight mt-2">
                                    {article.title}
                                </h2>
                                {article.excerpt && (
                                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed mt-3">
                                        {article.excerpt}
                                    </p>
                                )}
                                <p className="mt-4 text-xs text-slate-500">
                                    Waktu baca: {article.reading_time_minutes} menit
                                </p>
                            </div>
                            <div className="mt-8 lg:mt-10">
                                <Link
                                    href={basePath}
                                    className="inline-flex items-center justify-center bg-[#2E5780] hover:bg-[#234466] text-white text-xs sm:text-[13px] font-semibold px-10 py-2.5 rounded-full transition-colors"
                                >
                                    Kembali
                                </Link>
                            </div>
                        </div>

                        <div className="lg:col-span-7 space-y-4">
                            {contentParagraphs.map((paragraph, index) => (
                                <p
                                    key={index}
                                    className="rounded-2xl border border-slate-100/90 bg-white p-5 text-xs leading-relaxed text-slate-700 shadow-[0_4px_18px_rgba(0,0,0,0.05)] sm:p-6 sm:text-[13px]"
                                >
                                    {paragraph}
                                </p>
                            ))}
                        </div>
                    </div>
                </article>

                {relatedArticles.length > 0 && (
                    <section className="mt-10">
                        <h2 className="text-xl font-bold text-[#2E5780]">
                            Artikel terkait
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-4">
                            {relatedArticles.map((relatedArticle) => (
                                <article
                                    key={relatedArticle.id}
                                    className="rounded-[24px] bg-white p-5 sm:p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)]"
                                >
                                    <h3 className="font-bold text-[#2E5780]">
                                        {relatedArticle.title}
                                    </h3>
                                    {relatedArticle.excerpt && (
                                        <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                                            {relatedArticle.excerpt}
                                        </p>
                                    )}
                                    <Link
                                        href={`${basePath}/${relatedArticle.slug}`}
                                        className="mt-4 inline-flex text-xs font-semibold text-[#2E5780] hover:underline"
                                    >
                                        Baca artikel →
                                    </Link>
                                </article>
                            ))}
                        </div>
                    </section>
                )}
            </main>

            {isParent ? <OrtuFooter /> : <PublicFooter />}
        </div>
    );
}
