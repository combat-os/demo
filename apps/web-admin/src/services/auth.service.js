import api from './api.js';

export const login = async (nrp, password) => {
  const res = await api.post('/auth/login', { nrp, password });
  return res.data.data;
};

export const logout = async () => {
  const refreshToken = localStorage.getItem('adminRefreshToken');
  await api.post('/auth/logout', { refreshToken });
  localStorage.removeItem('adminAccessToken');
  localStorage.removeItem('adminRefreshToken');
};

export const getMe = async () => {
  const res = await api.get('/auth/me');
  return res.data.data;
};
