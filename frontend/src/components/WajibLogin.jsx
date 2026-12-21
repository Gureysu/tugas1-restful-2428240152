import { Navigate, useLocation } from 'react-router';
import useAuth from '../hooks/useAuth.js';

export default function WajibLogin({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <p className="kosong">Memeriksa sesi...</p>;
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return children;
}
