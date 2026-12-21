import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import ErrorBox from '../components/ErrorBox.jsx';
import NpmBadge from '../components/NpmBadge.jsx';
import useAuth from '../hooks/useAuth.js';

export default function AuthForm({ mode }) {
  const { user, loading, authError, refreshProfile, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const isRegister = mode === 'register';
  const requestedPath = location.state?.from?.pathname;
  const destination = requestedPath || '/wisata';

  if (loading) {
    return (
      <div className="auth-wrap">
        <p className="redup">Memeriksa sesi...</p>
        <NpmBadge />
      </div>
    );
  }
  if (user) return <Navigate to={destination} replace />;

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await (isRegister ? register : login)(username, password);
      navigate(destination, { replace: true });
    } catch (requestError) {
      setError(requestError);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-wrap">
      <form className="kartu auth" onSubmit={submit}>
        <NpmBadge />
        <h1>{isRegister ? 'Daftar akun' : 'Masuk'}</h1>
        <p className="redup">Jelajah Sumsel</p>
        <ErrorBox error={authError} />
        {authError && (
          <button
            className="btn tipis lebar"
            type="button"
            onClick={refreshProfile}
            disabled={loading}
          >
            Coba periksa sesi lagi
          </button>
        )}
        <ErrorBox error={error} />
        <label className="field">
          <span>Username</span>
          <input
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            autoComplete="username"
            autoCapitalize="none"
            required
            minLength={3}
            autoFocus
          />
        </label>
        <label className="field">
          <span>Password</span>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            required
            minLength={isRegister ? 8 : undefined}
          />
          {isRegister && <small className="redup">Minimal 8 karakter</small>}
        </label>
        <button className="btn utama lebar" type="submit" disabled={busy}>
          {busy ? 'Memproses...' : isRegister ? 'Daftar' : 'Masuk'}
        </button>
        <p className="redup tengah">
          {isRegister ? (
            <>Sudah punya akun? <Link to="/login">Masuk</Link></>
          ) : (
            <>Belum punya akun? <Link to="/register">Daftar</Link></>
          )}
          {' · '}<Link to="/wisata">Lihat wisata</Link>
        </p>
      </form>
    </div>
  );
}
