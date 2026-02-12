export function SkeletonCard({ count = 4 }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="glass-card" style={{ overflow: 'hidden', borderRadius: 'var(--radius-xl)' }}>
          <div className="skeleton" style={{ height: 180, borderRadius: 0 }} />
          <div style={{ padding: '20px 22px' }}>
            <div className="skeleton skeleton-text" style={{ width: '40%' }} />
            <div className="skeleton skeleton-heading" style={{ width: '80%' }} />
            <div className="skeleton skeleton-text" style={{ width: '100%' }} />
            <div className="skeleton skeleton-text" style={{ width: '65%' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 18, paddingTop: 16, borderTop: '1px solid var(--gray-100)' }}>
              <div className="skeleton" style={{ width: 80, height: 24, borderRadius: 'var(--radius-sm)' }} />
              <div className="skeleton" style={{ width: 70, height: 32, borderRadius: 'var(--radius-sm)' }} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function SkeletonTable({ rows = 5, cols = 4 }) {
  return (
    <div className="glass-card" style={{ overflow: 'hidden', borderRadius: 'var(--radius-xl)' }}>
      <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--gray-200)' }}>
        <div className="skeleton skeleton-heading" />
      </div>
      <div style={{ padding: '0 4px' }}>
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} style={{ display: 'flex', gap: 16, padding: '16px 20px', borderBottom: '1px solid var(--gray-100)' }}>
            {Array.from({ length: cols }).map((_, c) => (
              <div key={c} className="skeleton skeleton-text" style={{ flex: 1, marginBottom: 0 }} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function SkeletonDetail() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48 }}>
      <div className="skeleton" style={{ aspectRatio: '1', borderRadius: 'var(--radius-2xl)' }} />
      <div>
        <div className="skeleton" style={{ width: 80, height: 24, borderRadius: 'var(--radius-full)', marginBottom: 16 }} />
        <div className="skeleton skeleton-heading" style={{ width: '90%', height: 32 }} />
        <div className="skeleton skeleton-text" style={{ marginTop: 12 }} />
        <div className="skeleton skeleton-text" />
        <div className="skeleton skeleton-text" style={{ width: '50%' }} />
        <div className="skeleton" style={{ height: 200, borderRadius: 'var(--radius-xl)', marginTop: 28 }} />
      </div>
    </div>
  );
}
