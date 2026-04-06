import { useState } from 'react';
import { useAuth } from '../../store/auth.store.jsx';
import { useAbsensi } from '../../hooks/useAbsensi.js';
import toast from 'react-hot-toast';
import ConfirmDialog from '../../components/ConfirmDialog.jsx';
import { SkeletonCard } from '../../components/Skeleton.jsx';

const cardStyle = { background: '#fff', borderRadius: 8, padding: '1.5rem', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', marginBottom: '1.5rem' };
const btnStyle = (color) => ({ background: color, color: '#fff', border: 'none', padding: '0.875rem 2rem', borderRadius: 6, fontSize: '1rem', fontWeight: 600, cursor: 'pointer', marginRight: '1rem' });

export default function DashboardPage() {
  const { user } = useAuth();
  const { profile, loading, actionLoading, handleKeluar, handleKembali } = useAbsensi();
  const [form, setForm] = useState({ keperluan: '', tujuan: '' });
  const [showForm, setShowForm] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmType, setConfirmType] = useState(null);

  const isKeluar = profile?.absensi?.some?.(a => a.status === 'KELUAR' && !a.waktuKembali);

  const onKeluarClick = (e) => {
    e.preventDefault();
    if (!form.keperluan || !form.tujuan) {
      toast.error('Keperluan dan tujuan wajib diisi');
      return;
    }
    setConfirmType('keluar');
    setConfirmOpen(true);
  };

  const onKembaliClick = () => {
    setConfirmType('kembali');
    setConfirmOpen(true);
  };

  const handleConfirm = async () => {
    setConfirmOpen(false);
    if (confirmType === 'keluar') {
      const res = await handleKeluar(form);
      if (res.success) {
        toast.success('Absensi keluar berhasil dicatat!');
        setShowForm(false);
        setForm({ keperluan: '', tujuan: '' });
      } else {
        toast.error(res.message);
      }
    } else if (confirmType === 'kembali') {
      const res = await handleKembali();
      if (res.success) {
        toast.success('Absensi kembali berhasil dicatat!');
      } else {
        toast.error(res.message);
      }
    }
  };

  if (loading) return (
    <div>
      <h2 style={{ marginBottom: '1.5rem' }}>Selamat datang 👋</h2>
      <SkeletonCard />
      <SkeletonCard />
    </div>
  );

  const now = new Date().toLocaleString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });

  return (
    <div>
      <h2 style={{ marginBottom: '0.25rem' }}>Selamat datang, {user?.nama} 👋</h2>
      <p style={{ color: '#666', fontSize: '0.875rem', marginTop: 0, marginBottom: '1.5rem' }}>{now}</p>

      <div style={cardStyle}>
        <h3 style={{ margin: '0 0 1rem' }}>Status Kehadiran</h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <span style={{ width: 14, height: 14, borderRadius: '50%', background: isKeluar ? '#ef5350' : '#66bb6a', display: 'inline-block', flexShrink: 0 }}></span>
          <span style={{ fontSize: '1.1rem', fontWeight: 500 }}>{isKeluar ? 'Sedang Keluar dari Satuan' : 'Berada di Satuan'}</span>
        </div>

        {!isKeluar && !showForm && (
          <button style={btnStyle('#ef5350')} onClick={() => setShowForm(true)} disabled={actionLoading}>
            🚪 Absensi Keluar
          </button>
        )}

        {showForm && (
          <form onSubmit={onKeluarClick} style={{ borderTop: '1px solid #eee', paddingTop: '1rem' }}>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: 4, fontWeight: 500 }}>Keperluan *</label>
              <input
                style={{ width: '100%', padding: '0.5rem', border: '1px solid #ccc', borderRadius: 4, boxSizing: 'border-box' }}
                value={form.keperluan}
                onChange={(e) => setForm(f => ({ ...f, keperluan: e.target.value }))}
                placeholder="Contoh: Berobat ke klinik"
                maxLength={500}
              />
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: 4, fontWeight: 500 }}>Tujuan *</label>
              <input
                style={{ width: '100%', padding: '0.5rem', border: '1px solid #ccc', borderRadius: 4, boxSizing: 'border-box' }}
                value={form.tujuan}
                onChange={(e) => setForm(f => ({ ...f, tujuan: e.target.value }))}
                placeholder="Contoh: Klinik Kesehatan TNI"
                maxLength={200}
              />
            </div>
            <button type="submit" style={btnStyle('#ef5350')} disabled={actionLoading}>{actionLoading ? 'Memproses...' : 'Konfirmasi Keluar'}</button>
            <button type="button" style={{ ...btnStyle('#9e9e9e'), marginRight: 0 }} onClick={() => setShowForm(false)}>Batal</button>
          </form>
        )}

        {isKeluar && (
          <button style={btnStyle('#43a047')} onClick={onKembaliClick} disabled={actionLoading}>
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
                <tr key={k}><td style={{ padding: '0.375rem 0', color: '#666', width: 120, verticalAlign: 'top' }}>{k}</td><td style={{ padding: '0.375rem 0', fontWeight: 500 }}>{v || '-'}</td></tr>
              ))}
            </tbody>
          </table>
        ) : <p style={{ color: '#666' }}>Data prajurit belum tersedia</p>}
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title={confirmType === 'keluar' ? 'Konfirmasi Absensi Keluar' : 'Konfirmasi Absensi Kembali'}
        message={confirmType === 'keluar' ? 'Anda akan dicatat keluar dari satuan.' : 'Anda akan dicatat telah kembali ke satuan.'}
        detail={confirmType === 'keluar'
          ? `Keperluan: ${form.keperluan}\nTujuan: ${form.tujuan}\nWaktu: ${now}`
          : `Waktu: ${now}`
        }
        onConfirm={handleConfirm}
        onCancel={() => setConfirmOpen(false)}
        confirmLabel={confirmType === 'keluar' ? '🚪 Ya, Catat Keluar' : '✅ Ya, Catat Kembali'}
        confirmColor={confirmType === 'keluar' ? '#ef5350' : '#43a047'}
        loading={actionLoading}
      />
    </div>
  );
}
