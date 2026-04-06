import api from './api.js';

export const getAllPrajurit = async (params = {}) => {
  const res = await api.get('/prajurit', { params });
  return res.data;
};

export const createPrajurit = async (data) => {
  const res = await api.post('/prajurit', data);
  return res.data.data;
};

export const updatePrajurit = async (id, data) => {
  const res = await api.put(`/prajurit/${id}`, data);
  return res.data.data;
};

export const deletePrajurit = async (id) => {
  await api.delete(`/prajurit/${id}`);
};
