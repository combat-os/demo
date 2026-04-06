import api from './api.js';

export const getAllPrajurit = async (params = {}) => {
  const res = await api.get('/prajurit', { params });
  return res.data;
};

export const createPrajurit = async (data) => {
  const isFormData = data instanceof FormData;
  const res = await api.post('/prajurit', data, {
    headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : {},
  });
  return res.data.data;
};

export const updatePrajurit = async (id, data) => {
  const isFormData = data instanceof FormData;
  const res = await api.put(`/prajurit/${id}`, data, {
    headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : {},
  });
  return res.data.data;
};

export const deletePrajurit = async (id) => {
  await api.delete(`/prajurit/${id}`);
};
