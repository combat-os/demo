const overlayStyle = {
  position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex',
  alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '1rem',
};
const dialogStyle = {
  background: '#fff', borderRadius: 8, padding: '1.75rem', width: '100%', maxWidth: 400,
  boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
};

export default function ConfirmDialog({ open, title, message, onConfirm, onCancel, confirmLabel = 'Ya, Lanjutkan', confirmColor = '#c62828', loading = false }) {
  if (!open) return null;
  return (
    <div style={overlayStyle} onClick={(e) => e.target === e.currentTarget && onCancel()}>
      <div style={dialogStyle}>
        <h4 style={{ margin: '0 0 0.75rem', fontSize: '1rem', color: '#1a237e' }}>{title || 'Konfirmasi'}</h4>
        <p style={{ margin: '0 0 1.5rem', color: '#444', fontSize: '0.9rem', lineHeight: 1.5 }}>{message}</p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
          <button
            onClick={onCancel}
            disabled={loading}
            style={{ background: '#f5f5f5', color: '#333', border: '1px solid #ccc', padding: '0.5rem 1.25rem', borderRadius: 4, cursor: 'pointer', fontSize: '0.9rem' }}
          >
            Batal
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            style={{ background: confirmColor, color: '#fff', border: 'none', padding: '0.5rem 1.25rem', borderRadius: 4, cursor: 'pointer', fontSize: '0.9rem', fontWeight: 600, opacity: loading ? 0.7 : 1 }}
          >
            {loading ? 'Memproses...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
