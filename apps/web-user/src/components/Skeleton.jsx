const shimmer = {
  background: 'linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)',
  backgroundSize: '200% 100%',
  animation: 'shimmer 1.4s infinite',
};

const style = `
@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
`;

export function SkeletonCard() {
  return (
    <>
      <style>{style}</style>
      <div style={{ background: '#fff', borderRadius: 8, padding: '1.5rem', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', marginBottom: '1.5rem' }}>
        <div style={{ ...shimmer, height: 20, width: '60%', borderRadius: 4, marginBottom: '1rem' }} />
        <div style={{ ...shimmer, height: 48, width: '40%', borderRadius: 4, marginBottom: '1rem' }} />
        <div style={{ ...shimmer, height: 16, width: '80%', borderRadius: 4, marginBottom: '0.5rem' }} />
        <div style={{ ...shimmer, height: 16, width: '70%', borderRadius: 4, marginBottom: '0.5rem' }} />
        <div style={{ ...shimmer, height: 16, width: '75%', borderRadius: 4 }} />
      </div>
    </>
  );
}

export function SkeletonTable({ rows = 5, cols = 6 }) {
  return (
    <>
      <style>{style}</style>
      <div style={{ background: '#fff', borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
        <div style={{ background: '#1a237e', padding: '0.75rem 1rem', display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: '1rem' }}>
          {Array.from({ length: cols }).map((_, i) => (
            <div key={i} style={{ ...shimmer, height: 14, borderRadius: 4, opacity: 0.5 }} />
          ))}
        </div>
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} style={{ padding: '0.875rem 1rem', borderBottom: '1px solid #eee', display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: '1rem' }}>
            {Array.from({ length: cols }).map((_, c) => (
              <div key={c} style={{ ...shimmer, height: 14, borderRadius: 4, width: `${60 + Math.random() * 40}%` }} />
            ))}
          </div>
        ))}
      </div>
    </>
  );
}
