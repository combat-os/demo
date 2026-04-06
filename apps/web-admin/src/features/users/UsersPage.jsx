import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { getAllUsers, createUser, updateUser, deleteUser, restoreUser } from '../../services/user.service.js';
import UserModal from '../../components/UserModal.jsx';
import ConfirmDialog from '../../components/ConfirmDialog.jsx';

export default function UsersPage() {
  const [data, setData] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [restoreTarget, setRestoreTarget] = useState(null);
  const [restoreLoading, setRestoreLoading] = useState(false);

  const fetchData = () => {
    setLoading(true);
    getAllUsers({ page, limit: 10, search: search || undefined, role: roleFilter || undefined })
      .then((res) => { setData(res.data || []); setMeta(res.meta); })
      .catch(() => toast.error('Gagal memuat data user'))
      .finally(() => setLoading(false));
  };

  useEffect(fetchData, [page, search, roleFilter]);

  const handleCreate = async (payload) => {
    await createUser(payload);
    toast.success('User berhasil dibuat');
    fetchData();
  };

  const handleEdit = async (payload) => {
    await updateUser(editTarget.id, payload);
    toast.success('User berhasil diperbarui');
    fetchData();
  };

  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      await deleteUser(deleteTarget.id);
      toast.success('User berhasil dihapus');
      setDeleteTarget(null);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menghapus user');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleRestore = async () => {
    setRestoreLoading(true);
    try {
      await restoreUser(restoreTarget.id);
      toast.success(`User "${restoreTarget.nama}" berhasil dipulihkan`);
      setRestoreTarget(null);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal memulihkan user');
    } finally {
      setRestoreLoading(false);
    }
  };

  const openEdit = (u) => { setEditTarget(u); setModalOpen(true); };
  const openCreate = () => { setEditTarget(null); setModalOpen(true); };

  const thStyle = { padding: '0.75rem 1rem', textAlign: 'left', fontSize: '0.875rem' };
  const tdStyle = { padding: '0.75rem 1rem', fontSize: '0.875rem', borderBottom: '1px solid #eee' };
  const inputStyle = { padding: '0.5rem 0.75rem', border: '1px solid #ccc', borderRadius: 4, fontSize: '0.875rem' };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <h2 style={{ margin: 0 }}>Manajemen Users</h2>
        <button onClick={openCreate} style={{ background: '#1a237e', color: '#fff', border: 'none', padding: '0.5rem 1.25rem', borderRadius: 4, cursor: 'pointer', fontWeight: 600, fontSize: '0.875rem' }}>
          + Tambah User
        </button>
      </div>

      <div style={{ marginBottom: '1rem', display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <input
          style={{ ...inputStyle, width: 280 }}
          placeholder="Cari nama, NRP, email..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        />
        <select style={inputStyle} value={roleFilter} onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}>
          <option value="">Semua Role</option>
          <option value="ADMIN">ADMIN</option>
          <option value="PRAJURIT">PRAJURIT</option>
        </select>
        {meta && <span style={{ color: '#666', fontSize: '0.875rem' }}>Total: {meta.total} user</span>}
      </div>

      {loading ? (
        <div style={{ padding: '2rem', textAlign: 'center', color: '#666' }}>Memuat...</div>
      ) : (
        <>
          <div style={{ background: '#fff', borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.08)', overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 650 }}>
              <thead><tr style={{ background: '#1a237e', color: '#fff' }}>
                {['NRP', 'Nama', 'Email', 'Role', 'Status', 'Aksi'].map(h => <th key={h} style={thStyle}>{h}</th>)}
              </tr></thead>
              <tbody>
                {data.length === 0
                  ? <tr><td colSpan={6} style={{ ...tdStyle, textAlign: 'center', color: '#666', padding: '2rem' }}>Belum ada data user</td></tr>
                  : data.map(u => {
                    const isDeleted = !!u.deletedAt;
                    return (
                      <tr key={u.id} style={{ opacity: isDeleted ? 0.6 : 1 }}>
                        <td style={tdStyle}>{u.nrp}</td>
                        <td style={tdStyle}>{u.nama}</td>
                        <td style={tdStyle}>{u.email}</td>
                        <td style={tdStyle}>
                          <span style={{ padding: '0.25rem 0.625rem', borderRadius: 12, fontSize: '0.75rem', fontWeight: 600, background: u.role === 'ADMIN' ? '#e3f2fd' : '#f3e5f5', color: u.role === 'ADMIN' ? '#1565c0' : '#6a1b9a' }}>
                            {u.role}
                          </span>
                        </td>
                        <td style={tdStyle}>
                          {isDeleted ? (
                            <span style={{ padding: '0.25rem 0.625rem', borderRadius: 12, fontSize: '0.75rem', fontWeight: 600, background: '#f5f5f5', color: '#757575' }}>Dihapus</span>
                          ) : (
                            <span style={{ padding: '0.25rem 0.625rem', borderRadius: 12, fontSize: '0.75rem', fontWeight: 600, background: u.isActive ? '#e8f5e9' : '#ffebee', color: u.isActive ? '#2e7d32' : '#c62828' }}>
                              {u.isActive ? 'Aktif' : 'Nonaktif'}
                            </span>
                          )}
                        </td>
                        <td style={tdStyle}>
                          {isDeleted ? (
                            <button onClick={() => setRestoreTarget(u)} style={{ background: '#e8f5e9', color: '#2e7d32', border: 'none', padding: '0.25rem 0.625rem', borderRadius: 4, cursor: 'pointer', fontSize: '0.8rem' }}>Pulihkan</button>
                          ) : (
                            <>
                              <button onClick={() => openEdit(u)} style={{ background: '#e3f2fd', color: '#1565c0', border: 'none', padding: '0.25rem 0.625rem', borderRadius: 4, cursor: 'pointer', fontSize: '0.8rem', marginRight: 4 }}>Edit</button>
                              <button onClick={() => setDeleteTarget(u)} style={{ background: '#ffebee', color: '#c62828', border: 'none', padding: '0.25rem 0.625rem', borderRadius: 4, cursor: 'pointer', fontSize: '0.8rem' }}>Hapus</button>
                            </>
                          )}
                        </td>
                      </tr>
                    );
                  })}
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

      <UserModal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditTarget(null); }}
        onSubmit={editTarget ? handleEdit : handleCreate}
        initialData={editTarget}
      />
      <ConfirmDialog
        open={!!deleteTarget}
        title="Hapus User"
        message={`Yakin ingin menghapus user "${deleteTarget?.nama}" (${deleteTarget?.nrp})? User dapat dipulihkan kembali.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        confirmLabel="Ya, Hapus"
        loading={deleteLoading}
      />
      <ConfirmDialog
        open={!!restoreTarget}
        title="Pulihkan User"
        message={`Yakin ingin memulihkan user "${restoreTarget?.nama}" (${restoreTarget?.nrp})?`}
        onConfirm={handleRestore}
        onCancel={() => setRestoreTarget(null)}
        confirmLabel="Ya, Pulihkan"
        confirmColor="#2e7d32"
        loading={restoreLoading}
      />
    </div>
  );
}
