import { usePage } from '@inertiajs/react';
import PanelSidebar from '@/Components/layout/PanelSidebar';

const MENU_ITEMS = [
    {
        key: 'ringkasan',
        label: 'Ringkasan',
        href: '/admin/dashboard',
        matchPaths: ['/admin', '/admin/dashboard', '/admin/ringkasan'],
    },
    { key: 'akun', label: 'Akun & peran', href: '/admin/akun', matchPaths: ['/admin/akun'] },
    { key: 'posyandu', label: 'Data posyandu', href: '/admin/posyandu', matchPaths: ['/admin/posyandu'] },
    { key: 'edukasi', label: 'Artikel & edukasi', href: '/admin/edukasi', matchPaths: ['/admin/edukasi'] },
    {
        key: 'kategori-edukasi',
        label: 'Kategori edukasi',
        href: '/admin/kategori-edukasi',
        matchPaths: ['/admin/kategori-edukasi'],
    },
    { key: 'pengaturan', label: 'Pengaturan', href: '/admin/pengaturan', matchPaths: ['/admin/pengaturan'] },
];

// Sidebar Ruang Admin — tampilan mengikuti PanelSidebar (sama dengan Ruang Kader)
const SidebarAdmin = ({ activeMenu }) => {
    const { url, props } = usePage();
    const currentPath = (url || '').split('?')[0];

    const isItemActive = (item) => {
        if (activeMenu) return activeMenu.toLowerCase() === item.key;
        return item.matchPaths.some(
            (path) =>
                currentPath === path ||
                (path !== '/admin' && currentPath.startsWith(`${path}/`)),
        );
    };

    const menuItems = MENU_ITEMS.map((item) => ({ ...item, active: isItemActive(item) }));

    return (
        <PanelSidebar
            title="Ruang Admin"
            homeHref="/admin/dashboard"
            menuItems={menuItems}
            profile={{
                name: props.auth?.user?.name || 'Admin Posyanduku',
                detail: 'Administrator sistem',
            }}
        />
    );
};

export default SidebarAdmin;
