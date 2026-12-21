import { Link, useParams } from 'react-router';
import ErrorBox from '../components/ErrorBox.jsx';
import useApi from '../hooks/useApi.js';

const rupiah = new Intl.NumberFormat('id-ID');

export default function DetailWisataPage() {
  const { id } = useParams();
  const { data: wisata, loading, error } = useApi(`/tourist-sport/${id}`);

  return (
    <main className="konten">
      <div className="judul-halaman">
        <h1>Detail Destinasi</h1>
        <Link className="btn tipis" to="/wisata">Kembali ke daftar</Link>
      </div>

      {loading && <p className="redup">Memuat detail wisata...</p>}
      <ErrorBox error={error} />
      {!loading && !error && wisata && (
        <section className="kartu" style={{ padding: 20 }}>
          <h2>{wisata.nama}</h2>
          <p><b>Kota:</b> {wisata.kota}</p>
          <p><b>Kategori:</b> {wisata.kategori}</p>
          <p><b>Harga tiket:</b> Rp{rupiah.format(wisata.hargaTiket)}</p>
          <p><b>Jam buka:</b> {wisata.jamBuka}</p>
          {wisata.fasilitas && (
            <>
              <h2>Fasilitas</h2>
              <ul>
                {Object.entries(wisata.fasilitas).map(([nama, tersedia]) => (
                  <li key={nama}>
                    {nama}: {tersedia ? 'Tersedia' : 'Tidak tersedia'}
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      )}
    </main>
  );
}
