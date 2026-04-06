const mapPrajurit = (prajurit) => {
  if (!prajurit) return null;
  return {
    id: prajurit.id,
    userId: prajurit.userId,
    pangkat: prajurit.pangkat,
    satuan: prajurit.satuan,
    jabatan: prajurit.jabatan,
    foto: prajurit.foto || null,
    deletedAt: prajurit.deletedAt,
    user: prajurit.user || null,
    absensi: prajurit.absensi || undefined,
  };
};

const mapPrajuritList = (list) => list.map(mapPrajurit);

module.exports = { mapPrajurit, mapPrajuritList };
