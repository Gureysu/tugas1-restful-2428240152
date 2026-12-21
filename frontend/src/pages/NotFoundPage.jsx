import { Link } from 'react-router';

export default function NotFoundPage() {
  return (
    <main className="konten tengah">
      <h1>Halaman tidak ditemukan</h1>
      <p className="redup">Alamat halaman yang diminta tidak tersedia.</p>
      <Link className="btn utama" to="/wisata">Kembali ke wisata</Link>
    </main>
  );
}
