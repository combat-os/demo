import api from './api.js';

export const getDashboard = async () => {
  const res = await api.get('/admin/dashboard');
  return res.data.data;
};

export const getAllAbsensi = async (params = {}) => {
  const res = await api.get('/admin/absensi', { params });
  return res.data;
};

export const getAnalytics = async (params = {}) => {
  const res = await api.get('/admin/analytics', { params });
  return res.data.data;
};
