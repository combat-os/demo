import api from './api.js';

export const getAllUsers = async (params = {}) => {
  const res = await api.get('/users', { params });
  return res.data;
};

export const createUser = async (data) => {
  const res = await api.post('/users', data);
  return res.data.data;
};

export const updateUser = async (id, data) => {
  const res = await api.put(`/users/${id}`, data);
  return res.data.data;
};

export const deleteUser = async (id) => {
  await api.delete(`/users/${id}`);
};

export const restoreUser = async (id) => {
  const res = await api.patch(`/users/${id}/restore`);
  return res.data.data;
};
