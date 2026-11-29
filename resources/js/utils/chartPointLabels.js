// Plugin Chart.js: menampilkan keterangan nilai di atas setiap titik grafik garis.
// Aktif jika dataset pertama memiliki `showPointLabels: true`.
// Format teks diatur lewat `formatPointLabel(value)` pada dataset (bawaan: angka apa adanya).
export const pointLabelPlugin = {
    id: 'pointLabelPlugin',

    afterDatasetsDraw(chart) {
        const { ctx, data } = chart;
        const dataset = data.datasets[0];
        if (!dataset?.showPointLabels) return;

        const format = dataset.formatPointLabel || ((value) => `${value}`);
        const meta = chart.getDatasetMeta(0);
        const lastIndex = meta.data.length - 1;

        ctx.save();
        ctx.font = "500 11px 'Plus Jakarta Sans', sans-serif";
        ctx.fillStyle = '#1D3B58';

        meta.data.forEach((point, index) => {
            const text = format(dataset.data[index]);

            // Label titik pertama & terakhir digeser ke dalam agar tidak terpotong
            if (index === 0) {
                ctx.textAlign = 'left';
                ctx.fillText(text, point.x + 8, point.y - 10);
            } else if (index === lastIndex) {
                ctx.textAlign = 'right';
                ctx.fillText(text, point.x - 8, point.y - 10);
            } else {
                ctx.textAlign = 'center';
                ctx.fillText(text, point.x, point.y - 10);
            }
        });

        ctx.restore();
    },
};
