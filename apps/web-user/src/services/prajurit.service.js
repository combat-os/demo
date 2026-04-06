import api from './api.js';

export const getMyProfile = async () => {
  const res = await api.get('/prajurit/me');
  return res.data.data;
};

export const absensiKeluar = async (data) => {
  const res = await api.post('/prajurit/absensi/keluar', data);
  return res.data.data;
};

export const absensiKembali = async (data = {}) => {
  const res = await api.post('/prajurit/absensi/kembali', data);
  return res.data.data;
};

export const getRiwayat = async (params = {}) => {
  const res = await api.get('/prajurit/absensi/riwayat', { params });
  return res.data;
};
