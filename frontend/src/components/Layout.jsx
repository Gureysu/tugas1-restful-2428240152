import { Link, Outlet } from 'react-router';
import useAuth from '../hooks/useAuth.js';
import ErrorBox from './ErrorBox.jsx';
import NpmBadge from './NpmBadge.jsx';

export default function Layout() {
  const { user, loading, authError, refreshProfile } = useAuth();

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <Link className="brand" to="/wisata">
            Jelajah Sumsel
          </Link>
          <div className="akun">
            <span className="topbar-npm"><NpmBadge /></span>
            {loading ? (
              <span className="redup">Memeriksa sesi...</span>
            ) : user ? (
              <>
                {user.role === 'admin' && (
                  <Link className="profile-link" to="/kategori">Kategori</Link>
                )}
                <Link className="profile-link" to="/profil">Profil</Link>
                <span className={`badge role-${user.role}`}>{user.role}</span>
              </>
            ) : (
              <Link className="btn" to="/login">Masuk</Link>
            )}
          </div>
        </div>
      </header>
      {authError && (
        <div className="konten">
          <ErrorBox error={authError} />
          <button className="btn tipis" type="button" onClick={refreshProfile}>
            Coba lagi
          </button>
        </div>
      )}
      <Outlet />
    </>
  );
}
