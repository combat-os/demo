import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { getAllPrajurit, createPrajurit, updatePrajurit, deletePrajurit } from '../../services/prajurit.service.js';
import { getAllUsers } from '../../services/user.service.js';
import PrajuritModal from '../../components/PrajuritModal.jsx';
import ConfirmDialog from '../../components/ConfirmDialog.jsx';

export default function PrajuritPage() {
  const [data, setData] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [satuanFilter, setSatuanFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [availableUsers, setAvailableUsers] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchData = () => {
    setLoading(true);
    getAllPrajurit({ page, limit: 10, search: search || undefined, satuan: satuanFilter || undefined })
      .then((res) => { setData(res.data || []); setMeta(res.meta); })
      .catch(() => toast.error('Gagal memuat data prajurit'))
      .finally(() => setLoading(false));
  };

  useEffect(fetchData, [page, search, satuanFilter]);

  const openCreate = () => {
    getAllUsers({ limit: 100 })
      .then((res) => setAvailableUsers(res.data || []))
      .catch(() => {});
    setEditTarget(null);
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditTarget(p);
    setModalOpen(true);
  };

  const handleCreate = async (formData) => {
    await createPrajurit(formData);
    toast.success('Prajurit berhasil ditambahkan');
    fetchData();
  };

  const handleEdit = async (formData) => {
    await updatePrajurit(editTarget.id, formData);
    toast.success('Data prajurit berhasil diperbarui');
    fetchData();
  };

  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      await deletePrajurit(deleteTarget.id);
      toast.success('Data prajurit berhasil dihapus');
      setDeleteTarget(null);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menghapus prajurit');
    } finally {
      setDeleteLoading(false);
    }
  };

  const thStyle = { padding: '0.75rem 1rem', textAlign: 'left', fontSize: '0.875rem' };
  const tdStyle = { padding: '0.75rem 1rem', fontSize: '0.875rem', borderBottom: '1px solid #eee' };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <h2 style={{ margin: 0 }}>Manajemen Prajurit</h2>
        <button onClick={openCreate} style={{ background: '#1a237e', color: '#fff', border: 'none', padding: '0.5rem 1.25rem', borderRadius: 4, cursor: 'pointer', fontWeight: 600, fontSize: '0.875rem' }}>
          + Tambah Prajurit
        </button>
      </div>

      <div style={{ marginBottom: '1rem', display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <input
          style={{ padding: '0.5rem 0.75rem', border: '1px solid #ccc', borderRadius: 4, width: 280 }}
          placeholder="Cari nama, NRP, satuan..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        />
        <input
          style={{ padding: '0.5rem 0.75rem', border: '1px solid #ccc', borderRadius: 4, width: 180 }}
          placeholder="Filter satuan..."
          value={satuanFilter}
          onChange={(e) => { setSatuanFilter(e.target.value); setPage(1); }}
        />
        {meta && <span style={{ color: '#666', fontSize: '0.875rem' }}>Total: {meta.total} prajurit</span>}
      </div>

      {loading ? (
        <div style={{ padding: '2rem', textAlign: 'center', color: '#666' }}>Memuat...</div>
      ) : (
        <>
          <div style={{ background: '#fff', borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.08)', overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 650 }}>
              <thead><tr style={{ background: '#1a237e', color: '#fff' }}>
                {['Foto', 'NRP', 'Nama', 'Pangkat', 'Satuan', 'Jabatan', 'Status', 'Aksi'].map(h => <th key={h} style={thStyle}>{h}</th>)}
              </tr></thead>
              <tbody>
                {data.length === 0
                  ? <tr><td colSpan={8} style={{ ...tdStyle, textAlign: 'center', color: '#666', padding: '2rem' }}>Belum ada data prajurit</td></tr>
                  : data.map(p => (
                    <tr key={p.id}>
                      <td style={tdStyle}>
                        {p.foto
                          ? <img src={p.foto} alt={p.user?.nama} style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover' }} />
                          : <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#1a237e', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: '0.875rem' }}>{p.user?.nama?.charAt(0)}</div>
                        }
                      </td>
                      <td style={tdStyle}>{p.user?.nrp}</td>
                      <td style={tdStyle}>{p.user?.nama}</td>
                      <td style={tdStyle}>{p.pangkat}</td>
                      <td style={tdStyle}>{p.satuan}</td>
                      <td style={tdStyle}>{p.jabatan}</td>
                      <td style={tdStyle}>
                        <span style={{ padding: '0.25rem 0.625rem', borderRadius: 12, fontSize: '0.75rem', fontWeight: 600, background: p.user?.isActive ? '#e8f5e9' : '#ffebee', color: p.user?.isActive ? '#2e7d32' : '#c62828' }}>
                          {p.user?.isActive ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </td>
                      <td style={tdStyle}>
                        <button onClick={() => openEdit(p)} style={{ background: '#e3f2fd', color: '#1565c0', border: 'none', padding: '0.25rem 0.625rem', borderRadius: 4, cursor: 'pointer', fontSize: '0.8rem', marginRight: 4 }}>Edit</button>
                        <button onClick={() => setDeleteTarget(p)} style={{ background: '#ffebee', color: '#c62828', border: 'none', padding: '0.25rem 0.625rem', borderRadius: 4, cursor: 'pointer', fontSize: '0.8rem' }}>Hapus</button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
          {meta && meta.totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '1rem', alignItems: 'center' }}>
              <button onClick={() => setPage(p => p - 1)} disabled={!meta.hasPrevPage} style={{ padding: '0.375rem 0.875rem', cursor: 'pointer', borderRadius: 4, border: '1px solid #ccc', background: meta.hasPrevPage ? '#fff' : '#f5f5f5' }}>← Sebelumnya</button>
              <span style={{ padding: '0.375rem 0.875rem', color: '#666', fontSize: '0.875rem' }}>Halaman {page} / {meta.totalPages}</span>
              <button onClick={() => setPage(p => p + 1)} disabled={!meta.hasNextPage} style={{ padding: '0.375rem 0.875rem', cursor: 'pointer', borderRadius: 4, border: '1px solid #ccc', background: meta.hasNextPage ? '#fff' : '#f5f5f5' }}>Berikutnya →</button>
            </div>
          )}
        </>
      )}

      <PrajuritModal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditTarget(null); }}
        onSubmit={editTarget ? handleEdit : handleCreate}
        initialData={editTarget}
        availableUsers={availableUsers}
      />
      <ConfirmDialog
        open={!!deleteTarget}
        title="Hapus Data Prajurit"
        message={`Yakin ingin menghapus data prajurit "${deleteTarget?.user?.nama}"? Riwayat absensi terkait juga akan dihapus.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        confirmLabel="Ya, Hapus"
        loading={deleteLoading}
      />
    </div>
  );
}
