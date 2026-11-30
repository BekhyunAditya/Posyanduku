// Alur setelah masuk / daftar.
// Laravel selalu mengarahkan ke /dashboard setelah login atau registrasi berhasil.
// Helper ini menyimpan tujuan sebenarnya (dashboard sesuai role) dan penanda
// "akun baru" agar dashboard orang tua bisa menampilkan modal "Akun berhasil dibuat".
const STORAGE_KEY = 'posyanduku:alur-masuk';
const MAX_AGE_MS = 5 * 60 * 1000; // penanda kedaluwarsa setelah 5 menit

export const DASHBOARD_ORANG_TUA = '/ortu/dashboard';

export const simpanAlurMasuk = ({ tujuan, akunBaru = null }) => {
    try {
        sessionStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({ tujuan, akunBaru, waktu: Date.now() }),
        );
    } catch {
        // sessionStorage tidak tersedia (mis. mode privat): pakai tujuan bawaan
    }
};

export const bacaAlurMasuk = () => {
    try {
        const alur = JSON.parse(sessionStorage.getItem(STORAGE_KEY));
        if (alur && Date.now() - alur.waktu < MAX_AGE_MS) return alur;
    } catch {
        // abaikan data yang rusak
    }
    return null;
};

export const hapusAlurMasuk = () => {
    try {
        sessionStorage.removeItem(STORAGE_KEY);
    } catch {
        // abaikan
    }
};
