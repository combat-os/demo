import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import {
  MagnifyingGlassIcon,
  PlusIcon,
  PencilSquareIcon,
  TrashIcon,
  ArrowUturnUpIcon,
  UsersIcon,
} from '@heroicons/react/24/outline';
import { getAllUsers, createUser, updateUser, deleteUser, restoreUser } from '../../services/user.service.js';
import UserModal from '../../components/UserModal.jsx';
import ConfirmDialog from '../../components/ConfirmDialog.jsx';

function RoleBadge({ role }) {
  const cfg = {
    ADMIN:    'bg-blue-50 text-blue-700 border-blue-200',
    PRAJURIT: 'bg-mil-50 text-mil-700 border-mil-200',
  }[role] ?? 'bg-stone-100 text-stone-600 border-stone-200';
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${cfg}`}>
      {role}
    </span>
  );
}

function StatusBadge({ user: u }) {
  if (u.deletedAt) return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-stone-100 text-stone-500 border border-stone-200">Dihapus</span>;
  if (u.isActive) return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-mil-50 text-mil-700 border border-mil-200"><span className="w-1.5 h-1.5 bg-mil-500 rounded-full mr-1" />Aktif</span>;
  return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200"><span className="w-1.5 h-1.5 bg-red-500 rounded-full mr-1" />Nonaktif</span>;
}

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

  const handleCreate = async (payload) => { await createUser(payload); toast.success('User berhasil dibuat'); fetchData(); };
  const handleEdit = async (payload) => { await updateUser(editTarget.id, payload); toast.success('User berhasil diperbarui'); fetchData(); };

  const handleDelete = async () => {
    setDeleteLoading(true);
    try { await deleteUser(deleteTarget.id); toast.success('User berhasil dihapus'); setDeleteTarget(null); fetchData(); }
    catch (err) { toast.error(err.response?.data?.message || 'Gagal menghapus user'); }
    finally { setDeleteLoading(false); }
  };

  const handleRestore = async () => {
    setRestoreLoading(true);
    try { await restoreUser(restoreTarget.id); toast.success(`User "${restoreTarget.nama}" berhasil dipulihkan`); setRestoreTarget(null); fetchData(); }
    catch (err) { toast.error(err.response?.data?.message || 'Gagal memulihkan user'); }
    finally { setRestoreLoading(false); }
  };

  const openEdit = (u) => { setEditTarget(u); setModalOpen(true); };
  const openCreate = () => { setEditTarget(null); setModalOpen(true); };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-stone-800">Manajemen Users</h1>
          {meta && <p className="text-xs text-stone-500 mt-0.5">Total {meta.total} user terdaftar</p>}
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 bg-mil-700 hover:bg-mil-600 text-white font-semibold text-sm px-4 py-2 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-mil-500 focus:ring-offset-2"
        >
          <PlusIcon className="h-4 w-4" />
          Tambah User
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-card p-4 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400 pointer-events-none" />
          <input
            type="text"
            className="w-full pl-9 pr-4 py-2 text-sm border border-stone-200 rounded-lg placeholder-stone-400 focus:border-mil-500 focus:ring-2 focus:ring-mil-500/20 transition-all"
            placeholder="Cari nama, NRP, email..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <select
          className="py-2 px-3 text-sm border border-stone-200 rounded-lg text-stone-700 focus:border-mil-500 focus:ring-2 focus:ring-mil-500/20 transition-all"
          value={roleFilter}
          onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}
        >
          <option value="">Semua Role</option>
          <option value="ADMIN">ADMIN</option>
          <option value="PRAJURIT">PRAJURIT</option>
        </select>
      </div>

      {/* Table */}
      {loading ? (
        <div className="bg-white rounded-xl shadow-card overflow-hidden">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex gap-4 px-4 py-3 border-b border-stone-100">
              {[...Array(6)].map((__, j) => <div key={j} className="h-4 shimmer rounded flex-1" />)}
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className="bg-white rounded-xl shadow-card overflow-hidden overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse">
              <thead>
                <tr className="bg-mil-800 text-white">
                  {['NRP', 'Nama', 'Email', 'Role', 'Status', 'Aksi'].map((h) => (
                    <th key={h} className="text-left text-xs font-semibold uppercase tracking-wider px-4 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {data.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-14 text-center">
                      <UsersIcon className="h-10 w-10 text-stone-200 mx-auto mb-2" />
                      <p className="text-sm text-stone-400">Belum ada data user</p>
                    </td>
                  </tr>
                ) : (
                  data.map((u) => {
                    const isDeleted = !!u.deletedAt;
                    return (
                      <tr key={u.id} className={`hover:bg-stone-50 transition-colors ${isDeleted ? 'opacity-60' : ''}`}>
                        <td className="px-4 py-3 text-xs font-mono text-stone-600">{u.nrp}</td>
                        <td className="px-4 py-3 text-sm font-medium text-stone-800">{u.nama}</td>
                        <td className="px-4 py-3 text-xs text-stone-500">{u.email}</td>
                        <td className="px-4 py-3"><RoleBadge role={u.role} /></td>
                        <td className="px-4 py-3"><StatusBadge user={u} /></td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            {isDeleted ? (
                              <button
                                onClick={() => setRestoreTarget(u)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-mil-700 bg-mil-50 border border-mil-200 rounded-lg hover:bg-mil-100 transition-colors"
                              >
                                <ArrowUturnUpIcon className="h-3.5 w-3.5" />
                                Pulihkan
                              </button>
                            ) : (
                              <>
                                <button
                                  onClick={() => openEdit(u)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors"
                                >
                                  <PencilSquareIcon className="h-3.5 w-3.5" />
                                  Edit
                                </button>
                                <button
                                  onClick={() => setDeleteTarget(u)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors"
                                >
                                  <TrashIcon className="h-3.5 w-3.5" />
                                  Hapus
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {meta && meta.totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-xs text-stone-500">Halaman {page} dari {meta.totalPages}</p>
              <div className="flex gap-2">
                <button onClick={() => setPage((p) => p - 1)} disabled={!meta.hasPrevPage} className="px-3 py-1.5 text-xs font-medium border border-stone-200 rounded-lg hover:bg-stone-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">← Sebelumnya</button>
                <button onClick={() => setPage((p) => p + 1)} disabled={!meta.hasNextPage} className="px-3 py-1.5 text-xs font-medium border border-stone-200 rounded-lg hover:bg-stone-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">Berikutnya →</button>
              </div>
            </div>
          )}
        </>
      )}

      <UserModal open={modalOpen} onClose={() => { setModalOpen(false); setEditTarget(null); }} onSubmit={editTarget ? handleEdit : handleCreate} initialData={editTarget} />
      <ConfirmDialog open={!!deleteTarget} title="Hapus User" message={`Yakin ingin menghapus user "${deleteTarget?.nama}" (${deleteTarget?.nrp})?`} onConfirm={handleDelete} onCancel={() => setDeleteTarget(null)} confirmLabel="Ya, Hapus" loading={deleteLoading} />
      <ConfirmDialog open={!!restoreTarget} title="Pulihkan User" message={`Yakin ingin memulihkan user "${restoreTarget?.nama}" (${restoreTarget?.nrp})?`} onConfirm={handleRestore} onCancel={() => setRestoreTarget(null)} confirmLabel="Ya, Pulihkan" confirmColor="#166534" loading={restoreLoading} />
    </div>
  );
}

