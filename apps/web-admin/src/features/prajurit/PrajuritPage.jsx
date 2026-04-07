import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import {
  MagnifyingGlassIcon,
  PlusIcon,
  PencilSquareIcon,
  TrashIcon,
  FunnelIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline';
import { getAllPrajurit, createPrajurit, updatePrajurit, deletePrajurit } from '../../services/prajurit.service.js';
import { getAllUsers } from '../../services/user.service.js';
import PrajuritModal from '../../components/PrajuritModal.jsx';
import ConfirmDialog from '../../components/ConfirmDialog.jsx';

/* ── Reusable status badge ── */
function Badge({ active }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${active ? 'bg-mil-50 text-mil-700 border border-mil-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
      <span className={`mr-1 w-1.5 h-1.5 rounded-full inline-block ${active ? 'bg-mil-500' : 'bg-red-500'}`} />
      {active ? 'Aktif' : 'Nonaktif'}
    </span>
  );
}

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
    getAllUsers({ limit: 100 }).then((res) => setAvailableUsers(res.data || [])).catch(() => {});
    setEditTarget(null);
    setModalOpen(true);
  };

  const openEdit = (p) => { setEditTarget(p); setModalOpen(true); };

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

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-stone-800">Manajemen Prajurit</h1>
          {meta && <p className="text-xs text-stone-500 mt-0.5">Total {meta.total} prajurit terdaftar</p>}
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 bg-mil-700 hover:bg-mil-600 active:bg-mil-800 text-white font-semibold text-sm px-4 py-2 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-mil-500 focus:ring-offset-2"
        >
          <PlusIcon className="h-4 w-4" />
          Tambah Prajurit
        </button>
      </div>

      {/* Search & Filters */}
      <div className="bg-white rounded-xl shadow-card p-4 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400 pointer-events-none" />
          <input
            type="text"
            className="w-full pl-9 pr-4 py-2 text-sm border border-stone-200 rounded-lg text-stone-700 placeholder-stone-400 focus:border-mil-500 focus:ring-2 focus:ring-mil-500/20 transition-all"
            placeholder="Cari nama, NRP, satuan..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <div className="relative">
          <FunnelIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400 pointer-events-none" />
          <input
            type="text"
            className="pl-9 pr-4 py-2 text-sm border border-stone-200 rounded-lg text-stone-700 placeholder-stone-400 focus:border-mil-500 focus:ring-2 focus:ring-mil-500/20 transition-all w-48"
            placeholder="Filter satuan..."
            value={satuanFilter}
            onChange={(e) => { setSatuanFilter(e.target.value); setPage(1); }}
          />
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="bg-white rounded-xl shadow-card overflow-hidden">
          {/* Skeleton rows — width varies per column to simulate realistic content */}
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex gap-4 px-4 py-3 border-b border-stone-100 last:border-0">
              <div className="w-8 h-8 shimmer rounded-full flex-shrink-0" />
              {[...Array(6)].map((__, j) => (
                <div key={j} className="h-4 shimmer rounded flex-1" style={{ maxWidth: `${60 + (j * 15) % 40}%` }} />
              ))}
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className="bg-white rounded-xl shadow-card overflow-hidden overflow-x-auto">
            <table className="w-full min-w-[700px] border-collapse">
              <thead>
                <tr className="bg-mil-800 text-white">
                  {['Foto', 'NRP', 'Nama', 'Pangkat', 'Satuan', 'Jabatan', 'Status', 'Aksi'].map((h) => (
                    <th key={h} className="text-left text-xs font-semibold uppercase tracking-wider px-4 py-3 first:pl-5">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {data.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-14 text-center">
                      <UserGroupIcon className="h-10 w-10 text-stone-200 mx-auto mb-2" />
                      <p className="text-sm text-stone-400">Belum ada data prajurit</p>
                    </td>
                  </tr>
                ) : (
                  data.map((p) => (
                    <tr key={p.id} className="hover:bg-stone-50 transition-colors">
                      <td className="px-5 py-3">
                        {p.foto ? (
                          <img src={p.foto} alt={p.user?.nama} className="w-8 h-8 rounded-full object-cover ring-2 ring-stone-200" />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-mil-700 flex items-center justify-center text-white text-xs font-bold ring-2 ring-stone-200">
                            {p.user?.nama?.charAt(0)}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs font-mono text-stone-600">{p.user?.nrp}</td>
                      <td className="px-4 py-3 text-sm font-medium text-stone-800">{p.user?.nama}</td>
                      <td className="px-4 py-3 text-sm text-stone-600">{p.pangkat}</td>
                      <td className="px-4 py-3 text-sm text-stone-600">{p.satuan}</td>
                      <td className="px-4 py-3 text-sm text-stone-600">{p.jabatan}</td>
                      <td className="px-4 py-3"><Badge active={p.user?.isActive} /></td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => openEdit(p)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors"
                            aria-label="Edit prajurit"
                          >
                            <PencilSquareIcon className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button
                            onClick={() => setDeleteTarget(p)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors"
                            aria-label="Hapus prajurit"
                          >
                            <TrashIcon className="h-3.5 w-3.5" />
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {meta && meta.totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-xs text-stone-500">Halaman {page} dari {meta.totalPages}</p>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage((p) => p - 1)}
                  disabled={!meta.hasPrevPage}
                  className="px-3 py-1.5 text-xs font-medium border border-stone-200 rounded-lg hover:bg-stone-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  ← Sebelumnya
                </button>
                <button
                  onClick={() => setPage((p) => p + 1)}
                  disabled={!meta.hasNextPage}
                  className="px-3 py-1.5 text-xs font-medium border border-stone-200 rounded-lg hover:bg-stone-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Berikutnya →
                </button>
              </div>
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

