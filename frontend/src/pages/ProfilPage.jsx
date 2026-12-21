import { Link, useNavigate } from 'react-router';
import useAuth from '../hooks/useAuth.js';

export default function ProfilPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <section className="profil-page">
      <div className="judul-halaman">
        <div>
          <h1>Profil</h1>
          <p className="redup">Informasi akun dan sesi Anda.</p>
        </div>
      </div>
      <div className="kartu profil-card">
        <div className="profil-header">
          <div className="profil-avatar" aria-hidden="true">
            {user.username.charAt(0).toUpperCase()}
          </div>
          <div className="profil-heading">
            <h2>Detail akun</h2>
            <p className="redup">Informasi profil Anda</p>
          </div>
        </div>
        <div className="profil-info">
          <div className="profil-info-item">
            <span>Username</span>
            <strong>{user.username}</strong>
          </div>
          <div className="profil-info-item">
            <span>Peran</span>
            <span className={`badge role-${user.role}`}>{user.role}</span>
          </div>
          <div className="profil-info-item profil-info-sesi">
            <span>Sesi berlaku sampai</span>
            <strong>{new Date(user.berlakuSampai).toLocaleString('id-ID')}</strong>
          </div>
        </div>
        <div className="profil-actions">
          <Link className="btn utama" to="/wisata">Kembali ke wisata</Link>
          <button
            className="btn bahaya"
            type="button"
            onClick={() => {
              logout();
              navigate('/login');
            }}
          >
            Keluar
          </button>
        </div>
      </div>
    </section>
  );
}
