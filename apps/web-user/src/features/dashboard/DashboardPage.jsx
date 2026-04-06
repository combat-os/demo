import { useState } from 'react';
import { useAuth } from '../../store/auth.store.jsx';
import { useAbsensi } from '../../hooks/useAbsensi.js';

const cardStyle = { background: '#fff', borderRadius: 8, padding: '1.5rem', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', marginBottom: '1.5rem' };
const btnStyle = (color) => ({ background: color, color: '#fff', border: 'none', padding: '0.875rem 2rem', borderRadius: 6, fontSize: '1rem', fontWeight: 600, cursor: 'pointer', marginRight: '1rem' });

export default function DashboardPage() {
  const { user } = useAuth();
  const { profile, loading, actionLoading, handleKeluar, handleKembali } = useAbsensi();
  const [form, setForm] = useState({ keperluan: '', tujuan: '' });
  const [message, setMessage] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const isKeluar = profile?.absensi?.some?.(a => a.status === 'KELUAR' && !a.waktuKembali);

  const onKeluar = async (e) => {
    e.preventDefault();
    if (!form.keperluan || !form.tujuan) { setMessage({ type: 'error', text: 'Keperluan dan tujuan wajib diisi' }); return; }
    const res = await handleKeluar(form);
    setMessage({ type: res.success ? 'success' : 'error', text: res.success ? 'Absensi keluar berhasil dicatat!' : res.message });
    if (res.success) { setShowForm(false); setForm({ keperluan: '', tujuan: '' }); }
  };

  const onKembali = async () => {
    const res = await handleKembali();
    setMessage({ type: res.success ? 'success' : 'error', text: res.success ? 'Absensi kembali berhasil dicatat!' : res.message });
  };

  if (loading) return <div>Memuat...</div>;

  return (
    <div>
      <h2 style={{ marginBottom: '1.5rem' }}>Selamat datang, {user?.nama} 👋</h2>

      {message && (
        <div style={{ padding: '0.75rem', borderRadius: 6, marginBottom: '1rem', background: message.type === 'success' ? '#e8f5e9' : '#ffebee', color: message.type === 'success' ? '#2e7d32' : '#c62828' }}>
          {message.text}
          <button onClick={() => setMessage(null)} style={{ float: 'right', background: 'none', border: 'none', cursor: 'pointer' }}>×</button>
        </div>
      )}

      <div style={cardStyle}>
        <h3 style={{ margin: '0 0 1rem' }}>Status Kehadiran</h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <span style={{ width: 14, height: 14, borderRadius: '50%', background: isKeluar ? '#ef5350' : '#66bb6a', display: 'inline-block' }}></span>
          <span style={{ fontSize: '1.1rem', fontWeight: 500 }}>{isKeluar ? 'Sedang Keluar dari Satuan' : 'Berada di Satuan'}</span>
        </div>

        {!isKeluar && !showForm && (
          <button style={btnStyle('#ef5350')} onClick={() => setShowForm(true)} disabled={actionLoading}>
            🚪 Absensi Keluar
          </button>
        )}

        {showForm && (
          <form onSubmit={onKeluar} style={{ borderTop: '1px solid #eee', paddingTop: '1rem' }}>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: 4, fontWeight: 500 }}>Keperluan *</label>
              <input style={{ width: '100%', padding: '0.5rem', border: '1px solid #ccc', borderRadius: 4, boxSizing: 'border-box' }} value={form.keperluan} onChange={(e) => setForm(f => ({ ...f, keperluan: e.target.value }))} placeholder="Contoh: Berobat ke klinik" />
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: 4, fontWeight: 500 }}>Tujuan *</label>
              <input style={{ width: '100%', padding: '0.5rem', border: '1px solid #ccc', borderRadius: 4, boxSizing: 'border-box' }} value={form.tujuan} onChange={(e) => setForm(f => ({ ...f, tujuan: e.target.value }))} placeholder="Contoh: Klinik Kesehatan TNI" />
            </div>
            <button type="submit" style={btnStyle('#ef5350')} disabled={actionLoading}>{actionLoading ? 'Memproses...' : 'Konfirmasi Keluar'}</button>
            <button type="button" style={{ ...btnStyle('#9e9e9e'), marginRight: 0 }} onClick={() => setShowForm(false)}>Batal</button>
          </form>
        )}

        {isKeluar && (
          <button style={btnStyle('#43a047')} onClick={onKembali} disabled={actionLoading}>
            {actionLoading ? 'Memproses...' : '✅ Absensi Kembali'}
          </button>
        )}
      </div>

      <div style={cardStyle}>
        <h3 style={{ margin: '0 0 0.75rem' }}>Informasi Prajurit</h3>
        {profile ? (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <tbody>
              {[['NRP', profile.user?.nrp], ['Nama', profile.user?.nama], ['Pangkat', profile.pangkat], ['Satuan', profile.satuan], ['Jabatan', profile.jabatan]].map(([k, v]) => (
                <tr key={k}><td style={{ padding: '0.375rem 0', color: '#666', width: 120 }}>{k}</td><td style={{ padding: '0.375rem 0', fontWeight: 500 }}>{v || '-'}</td></tr>
              ))}
            </tbody>
          </table>
        ) : <p style={{ color: '#666' }}>Data prajurit belum tersedia</p>}
      </div>
    </div>
  );
}
