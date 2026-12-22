import { Navigate, Route, Routes } from 'react-router';
import Login from './pages/Login.jsx';
import ProfilPage from './pages/ProfilPage.jsx';
import Register from './pages/Register.jsx';
import Layout from './components/Layout.jsx';
import DetailWisataPage from './pages/DetailWisataPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import WisataPage from './pages/WisataPage.jsx';
import WajibLogin from './components/WajibLogin.jsx';
import KategoriPage from './pages/KategoriPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="login" element={<Login />} />
      <Route path="register" element={<Register />} />
      <Route element={<Layout />}>
        <Route index element={<Navigate to="/wisata" replace />} />
        <Route path="wisata" element={<WisataPage />} />
        <Route path="wisata/:id" element={<DetailWisataPage />} />
        <Route
          path="kategori"
          element={
            <WajibLogin role="admin">
              <KategoriPage />
            </WajibLogin>
          }
        />
        <Route
          path="profil"
          element={
            <WajibLogin>
              <ProfilPage />
            </WajibLogin>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
