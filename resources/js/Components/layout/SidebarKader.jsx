import { usePage } from '@inertiajs/react';
import PanelSidebar from '@/Components/layout/PanelSidebar';

const MENU_ITEMS = [
    { key: 'ringkasan', label: 'Ringkasan', href: '/kader/dashboard' },
    { key: 'data-balita', label: 'Data balita', href: '/kader/data-balita' },
    { key: 'pengukuran', label: 'Pengukuran', href: '/kader/pengukuran' },
    { key: 'pelayanan', label: 'Pelayanan', href: '/kader/pelayanan' },
    { key: 'jadwal-kegiatan', label: 'Jadwal Kegiatan', href: '/kader/jadwal-kegiatan' },
    { key: 'tindak-lanjut', label: 'Tindak Lanjut', href: '/kader/tindak-lanjut' },
];

// Sidebar Ruang Kader — tampilan mengikuti PanelSidebar (sama dengan Ruang Admin)
const SidebarKader = () => {
    const { url, props } = usePage();
    const currentPath = url.split('?')[0];
    const user = props.auth?.user;
    const posyanduName = user?.posyandu?.name;

    const menuItems = MENU_ITEMS.map((item) => ({
        ...item,
        active: currentPath === item.href || currentPath.startsWith(`${item.href}/`),
    }));

    return (
        <PanelSidebar
            title="Kader Posyandu"
            homeHref="/kader/dashboard"
            menuItems={menuItems}
            profile={{
                name: user?.name || 'Kader',
                detail: posyanduName ? `Kader • ${posyanduName}` : 'Kader',
            }}
        />
    );
};

export default SidebarKader;
