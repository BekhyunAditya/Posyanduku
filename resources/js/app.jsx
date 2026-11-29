import '../css/app.css';
import '../css/page-experience.css';
import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import PageExperience from './Components/common/PageExperience';
import PageSkeleton from './Components/common/PageSkeleton';
import RequireAuth from './Components/common/RequireAuth';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

// Artikel edukasi tetap publik meski komponennya berada di folder OrangTua.
const PUBLIC_ORANG_TUA_PAGES = ['OrangTua/EdukasiArtikel', 'OrangTua/DetailEdukasi'];

const requiresParentAccount = (name) =>
    name.startsWith('OrangTua/') && !PUBLIC_ORANG_TUA_PAGES.includes(name);

function PageLoadFallback() {
    return (
        <div role="alert" className="max-w-lg mx-auto p-6 text-center text-[#1D3B58]">
            <p>Halaman belum berhasil dimuat. Silakan coba kembali.</p>
            <button
                type="button"
                onClick={() => window.location.reload()}
                className="mt-4 rounded-full bg-[#2E5780] px-6 py-3 text-white"
            >
                Muat ulang
            </button>
        </div>
    );
}

const root = createRoot(document.getElementById('app'));
// Tampilkan skeleton hanya jika unduhan komponen halaman terasa lambat.
const initialLoading = window.setTimeout(() => root.render(<PageSkeleton />), 160);

const resolvePage = async (name) => {
    try {
        const page = await resolvePageComponent(`./Pages/${name}.jsx`, import.meta.glob('./Pages/**/*.jsx'));

        if (requiresParentAccount(name) && !page.default.layout) {
            page.default.layout = (content) => <RequireAuth>{content}</RequireAuth>;
        }

        return page;
    } catch (error) {
        console.error(`Gagal memuat halaman Inertia "${name}".`, error);

        const fallbackPage = () => <PageLoadFallback />;

        if (requiresParentAccount(name)) {
            fallbackPage.layout = (content) => <RequireAuth>{content}</RequireAuth>;
        }

        return { default: fallbackPage };
    }
};

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    defaults: {
        visitOptions: (_href, options) => ({
            viewTransition: (
                (!options.method || options.method === 'get') &&
                !options.async && !options.only?.length && !options.except?.length &&
                !window.matchMedia('(prefers-reduced-motion: reduce)').matches
            ),
        }),
    },
    resolve: resolvePage,
    setup({ App, props }) {
        window.clearTimeout(initialLoading);
        root.render(<><App {...props} /><PageExperience /></>);
    },
    progress: {
        color: '#4B5563',
    },
}).catch((error) => {
    window.clearTimeout(initialLoading);
    console.error('Gagal memulai aplikasi Inertia.', error);
    root.render(<PageLoadFallback />);
});
