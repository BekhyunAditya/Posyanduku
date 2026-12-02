import PublicFooter from "@/Components/layout/PublicFooter";
import OrtuFooter from "@/Components/layout/OrtuFooter";
import { Link, router, usePage } from "@inertiajs/react";
import Navbar from "@/Components/layout/Navbar";
import NavbarOrtu from "@/Components/layout/NavbarOrtu";
import fallbackImage from "@/Assets/images/ibu-dan-anak.png";

const ALL_TOPICS = "Semua Topik";

export default function EdukasiArtikel({
    articles = [],
    featuredArticle,
    categories = [],
    filters = {},
}) {
    const { auth } = usePage().props;
    const isParent = auth?.user?.role === "orang_tua";
    const basePath = isParent ? "/ortu/edukasi" : "/edukasi";

    const selectedTopic = filters.topik || ALL_TOPICS;
    const visibleFeaturedArticle =
        selectedTopic === ALL_TOPICS ? featuredArticle : null;
    const gridArticles = visibleFeaturedArticle
        ? articles.filter((article) => article.id !== visibleFeaturedArticle.id)
        : articles;

    const handleSelectTopic = (topic) => {
        router.get(
            basePath,
            topic === ALL_TOPICS ? {} : { topik: topic },
            { preserveScroll: true },
        );
    };

    const renderArticleImage = (article, className) => (
        <img
            src={article.thumbnail_url || fallbackImage}
            alt={article.title}
            onError={(event) => {
                event.currentTarget.src = fallbackImage;
            }}
            className={className}
        />
    );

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
                                selectedTopic === category.slug ||
                                selectedTopic.toLowerCase() ===
                                    category.name.toLowerCase();

                            return (
                                <button
                                    key={category.slug}
                                    type="button"
                                    onClick={() =>
                                        handleSelectTopic(category.slug)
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

                {visibleFeaturedArticle && (
                    <article className="bg-white rounded-[28px] p-6 sm:p-8 shadow-[0_4px_20px_rgba(0,0,0,0.03)] mt-6 flex flex-col md:flex-row items-center gap-6 sm:gap-9">
                        <div className="w-full md:w-[310px] lg:w-[340px] h-56 sm:h-64 rounded-2xl bg-[#E8F1F8] overflow-hidden shrink-0">
                            {renderArticleImage(
                                visibleFeaturedArticle,
                                "w-full h-full object-cover object-center select-none",
                            )}
                        </div>

                        <div className="flex-1 flex flex-col justify-center">
                            <span className="text-xs sm:text-sm font-bold text-[#F3831E]">
                                {visibleFeaturedArticle.category?.name}
                            </span>
                            <h2 className="text-2xl sm:text-[28px] font-bold text-[#2E5780] leading-[1.25] tracking-tight mt-2">
                                {visibleFeaturedArticle.title}
                            </h2>
                            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed mt-3 max-w-md">
                                {visibleFeaturedArticle.excerpt}
                            </p>
                            <div className="mt-6">
                                <Link
                                    href={`${basePath}/${visibleFeaturedArticle.slug}`}
                                    className="inline-flex items-center justify-center bg-[#2E5780] hover:bg-[#234466] text-white text-xs sm:text-[13px] font-semibold px-7 py-2.5 rounded-full transition-colors"
                                >
                                    Baca artikel →
                                </Link>
                            </div>
                        </div>
                    </article>
                )}

                {gridArticles.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                        {gridArticles.map((article) => (
                            <article
                                key={article.id}
                                className="bg-white rounded-[24px] p-5 sm:p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col sm:flex-row md:flex-col lg:flex-row items-center gap-5"
                            >
                                <div className="w-full sm:w-36 md:w-full lg:w-36 h-44 sm:h-48 rounded-2xl bg-[#E8F1F8] overflow-hidden shrink-0">
                                    {renderArticleImage(
                                        article,
                                        "w-full h-full object-cover object-center select-none",
                                    )}
                                </div>

                                <div className="flex-1 flex flex-col justify-between min-h-[168px]">
                                    <div>
                                        <span className="text-xs font-bold text-[#F3831E]">
                                            {article.category?.name}
                                        </span>
                                        <h2 className="text-lg sm:text-[20px] font-bold text-[#2E5780] leading-snug tracking-tight mt-1.5">
                                            {article.title}
                                        </h2>
                                        <p className="text-[11px] sm:text-xs text-slate-600 leading-relaxed mt-2">
                                            {article.excerpt}
                                        </p>
                                    </div>

                                    <div className="mt-4">
                                        <Link
                                            href={`${basePath}/${article.slug}`}
                                            className="inline-flex items-center justify-center bg-[#2E5780] hover:bg-[#234466] text-white text-xs font-semibold px-6 py-2 rounded-full transition-colors"
                                        >
                                            Baca artikel →
                                        </Link>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                ) : (
                    !visibleFeaturedArticle && (
                        <p className="mt-6 rounded-2xl bg-white p-6 text-sm text-slate-600">
                            Belum ada artikel untuk topik ini.
                        </p>
                    )
                )}
            </main>

            {isParent ? <OrtuFooter /> : <PublicFooter />}
        </div>
    );
}