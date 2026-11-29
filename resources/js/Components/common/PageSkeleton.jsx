export default function PageSkeleton({ bounds = null }) {
    return (
        <div
            className={`page-skeleton ${bounds ? 'page-skeleton-overlay' : 'page-skeleton-initial'}`}
            style={bounds || undefined}
            role="status"
            aria-live="polite"
            aria-label="Memuat halaman"
        >
            <span className="sr-only">Memuat halaman, mohon tunggu…</span>
            <div aria-hidden="true">
                <div className="skeleton-line skeleton-title" />
                <div className="skeleton-line skeleton-subtitle" />
                <div className="skeleton-summary">
                    {[0, 1, 2].map((item) => (
                        <div key={item} className="skeleton-card">
                            <div className="skeleton-line skeleton-short" />
                            <div className="skeleton-line skeleton-value" />
                            <div className="skeleton-line" />
                        </div>
                    ))}
                </div>
                <div className="skeleton-content">
                    <div className="skeleton-card">
                        <div className="skeleton-line skeleton-subtitle" />
                        <div className="skeleton-chart" />
                        <div className="skeleton-line" />
                        <div className="skeleton-line skeleton-short" />
                    </div>
                    <div className="skeleton-card">
                        <div className="skeleton-line skeleton-subtitle" />
                        {[0, 1, 2, 3].map((item) => <div key={item} className="skeleton-row" />)}
                    </div>
                </div>
            </div>
        </div>
    );
}
