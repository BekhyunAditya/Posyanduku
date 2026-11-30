import { useEffect } from 'react';
import { router, usePage } from '@inertiajs/react';

// Penjaga halaman khusus akun: pengunjung yang belum login dialihkan ke halaman Masuk.
// Catatan: ini hanya pengaman di sisi frontend; perlindungan utama tetap
// sebaiknya memakai middleware `auth` pada route Laravel.
export default function RequireAuth({ children }) {
    const user = usePage().props.auth?.user;

    useEffect(() => {
        if (!user) {
            router.visit(route('login'), { replace: true });
        }
    }, [user]);

    // Jangan tampilkan isi halaman sama sekali selama pengalihan berlangsung
    if (!user) return null;

    return children;
}
