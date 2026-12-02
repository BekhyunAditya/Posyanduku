// Animasi grafik garis: garis, titik, dan label tergambar mulus dari kiri ke kanan.
// Dipakai di semua grafik (Chart.js) agar pergerakannya seragam, halus, dan cepat.
//
// Cara pakai:
//   options: { ...LINE_REVEAL_OPTIONS, ... }
//   <Line plugins={[lineRevealPlugin, ...pluginLain]} ... />

const DURATION_MS = 900;

// Cepat di awal, melambat halus di akhir
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

const prefersReducedMotion = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const lineRevealPlugin = {
    id: 'lineReveal',

    beforeInit(chart) {
        chart.$lineReveal = {
            start: null,
            progress: prefersReducedMotion() ? 1 : 0,
            clipped: false,
            frame: null,
        };
    },

    beforeDatasetsDraw(chart) {
        const state = chart.$lineReveal;
        if (!state || state.progress >= 1) return;

        const now = performance.now();
        if (state.start === null) state.start = now;

        const t = Math.min((now - state.start) / DURATION_MS, 1);
        state.progress = easeOutCubic(t);

        // Batasi area gambar dataset sesuai progres animasi
        const { ctx, chartArea } = chart;
        const revealRight =
            chartArea.left + (chartArea.right - chartArea.left + 12) * state.progress;
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, revealRight, chart.height);
        ctx.clip();
        state.clipped = true;

        if (t < 1 && state.frame === null) {
            state.frame = window.requestAnimationFrame(() => {
                state.frame = null;
                if (chart.ctx) chart.draw();
            });
        }
    },

    // Dilepas setelah semua plugin selesai menggambar (termasuk label nilai titik)
    afterDraw(chart) {
        const state = chart.$lineReveal;
        if (state?.clipped) {
            chart.ctx.restore();
            state.clipped = false;
        }
    },

    afterDestroy(chart) {
        const state = chart.$lineReveal;
        if (state?.frame !== null && state?.frame !== undefined) {
            window.cancelAnimationFrame(state.frame);
        }
        delete chart.$lineReveal;
    },
};

// Matikan animasi bawaan Chart.js (titik naik dari bawah) agar tidak bertabrakan
export const LINE_REVEAL_OPTIONS = {
    animation: false,
};
