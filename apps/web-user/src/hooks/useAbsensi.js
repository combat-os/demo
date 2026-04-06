import { useState, useEffect } from 'react';
import { getMyProfile, absensiKeluar, absensiKembali } from '../services/prajurit.service.js';

export function useAbsensi() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const data = await getMyProfile();
      setProfile(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal memuat profil');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProfile(); }, []);

  const handleKeluar = async (data) => {
    setActionLoading(true);
    try {
      await absensiKeluar(data);
      await fetchProfile();
      return { success: true };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Gagal mencatat absensi keluar' };
    } finally {
      setActionLoading(false);
    }
  };

  const handleKembali = async (data = {}) => {
    setActionLoading(true);
    try {
      await absensiKembali(data);
      await fetchProfile();
      return { success: true };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Gagal mencatat absensi kembali' };
    } finally {
      setActionLoading(false);
    }
  };

  return { profile, loading, error, actionLoading, handleKeluar, handleKembali, refetch: fetchProfile };
}
