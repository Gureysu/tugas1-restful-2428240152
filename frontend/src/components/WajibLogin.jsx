import { Navigate, useLocation } from 'react-router';
import useAuth from '../hooks/useAuth.js';

export default function WajibLogin({ children, role }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <p className="kosong">Memeriksa sesi...</p>;
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  if (role && user.role !== role) {
    return <Navigate to="/wisata" replace />;
  }
  return children;
}
