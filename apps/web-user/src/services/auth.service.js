import api from './api.js';

export const login = async (nrp, password) => {
  const res = await api.post('/auth/login', { nrp, password });
  return res.data.data;
};

export const logout = async () => {
  const refreshToken = localStorage.getItem('refreshToken');
  await api.post('/auth/logout', { refreshToken });
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
};

export const getMe = async () => {
  const res = await api.get('/auth/me');
  return res.data.data;
};
