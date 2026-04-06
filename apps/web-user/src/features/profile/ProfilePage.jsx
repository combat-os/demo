import { useAuth } from '../../store/auth.store.jsx';
import { useAbsensi } from '../../hooks/useAbsensi.js';

const cardStyle = { background: '#fff', borderRadius: 8, padding: '1.5rem', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', marginBottom: '1.5rem' };

export default function ProfilePage() {
  const { user } = useAuth();
  const { profile, loading } = useAbsensi();

  if (loading) return <div>Memuat...</div>;

  return (
    <div>
      <h2 style={{ marginBottom: '1.5rem' }}>Profil Saya</h2>

      <div style={cardStyle}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '1.5rem' }}>
          <div style={{ width: 80, height: 80, borderRadius: '50%', background: '#1a237e', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '2rem', fontWeight: 700 }}>
            {user?.nama?.charAt(0)}
          </div>
          <div>
            <h3 style={{ margin: 0 }}>{user?.nama}</h3>
            <span style={{ padding: '0.25rem 0.75rem', background: '#e3f2fd', color: '#1565c0', borderRadius: 12, fontSize: '0.8rem', fontWeight: 600 }}>
              {user?.role}
            </span>
          </div>
        </div>

        <h4 style={{ borderBottom: '1px solid #eee', paddingBottom: '0.5rem' }}>Data Akun</h4>
        <table><tbody>
          {[['NRP', user?.nrp], ['Nama', user?.nama], ['Email', user?.email]].map(([k, v]) => (
            <tr key={k}><td style={{ padding: '0.375rem 1.5rem 0.375rem 0', color: '#666', whiteSpace: 'nowrap' }}>{k}</td><td style={{ padding: '0.375rem 0', fontWeight: 500 }}>{v || '-'}</td></tr>
          ))}
        </tbody></table>

        {profile && (
          <>
            <h4 style={{ borderBottom: '1px solid #eee', paddingBottom: '0.5rem', marginTop: '1.5rem' }}>Data Prajurit</h4>
            <table><tbody>
              {[['Pangkat', profile.pangkat], ['Satuan', profile.satuan], ['Jabatan', profile.jabatan]].map(([k, v]) => (
                <tr key={k}><td style={{ padding: '0.375rem 1.5rem 0.375rem 0', color: '#666', whiteSpace: 'nowrap' }}>{k}</td><td style={{ padding: '0.375rem 0', fontWeight: 500 }}>{v || '-'}</td></tr>
              ))}
            </tbody></table>
          </>
        )}
      </div>
    </div>
  );
}
