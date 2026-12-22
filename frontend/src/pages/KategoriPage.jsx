import { useState } from 'react';
import { api } from '../api.js';
import ErrorBox from '../components/ErrorBox.jsx';
import FormDialog from '../components/FormDialog.jsx';
import useApi from '../hooks/useApi.js';

export default function KategoriPage() {
  const { data, loading, error, reload } = useApi('/kategori');
  const [form, setForm] = useState(null);
  const [actionError, setActionError] = useState(null);
  const kategori = Array.isArray(data) ? data : [];

  const save = async (values) => {
    const item = form.item;
    await api(item ? `/kategori/${item._id}` : '/kategori', {
      method: item ? 'PUT' : 'POST',
      body: { nama: values.nama.trim() },
    });
    setForm(null);
    reload();
  };

  const remove = async (item) => {
    if (!window.confirm(`Hapus kategori ${item.nama}?`)) return;
    setActionError(null);
    try {
      await api(`/kategori/${item._id}`, { method: 'DELETE' });
      reload();
    } catch (requestError) {
      setActionError(requestError);
    }
  };

  return (
    <main className="konten">
      <div className="judul-halaman">
        <div>
          <h1>Manajemen Kategori</h1>
          <p className="redup">Kelola collection kategori destinasi wisata.</p>
        </div>
        <button className="btn utama" type="button" onClick={() => setForm({})}>
          + Tambah Kategori
        </button>
      </div>

      <ErrorBox error={error} />
      <ErrorBox error={actionError} />

      <div className="kartu tabel-wrap">
        {loading && <p className="kosong">Memuat kategori...</p>}
        {!loading && !error && kategori.length === 0 && (
          <p className="kosong">Belum ada kategori.</p>
        )}
        {!loading && !error && kategori.length > 0 && (
          <table>
            <thead>
              <tr>
                <th>Nama Kategori</th>
                <th className="kanan">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {kategori.map((item) => (
                <tr key={item._id}>
                  <td><b>{item.nama}</b></td>
                  <td className="kanan nowrap">
                    <button
                      className="btn tipis kecil"
                      type="button"
                      onClick={() => setForm({ item })}
                    >
                      Ubah
                    </button>
                    {' '}
                    <button
                      className="btn bahaya kecil"
                      type="button"
                      onClick={() => remove(item)}
                    >
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {form && (
        <FormDialog
          title={form.item ? 'Ubah kategori' : 'Tambah kategori'}
          fields={[{ name: 'nama', label: 'Nama kategori', required: true }]}
          initial={{ nama: form.item?.nama ?? '' }}
          onSubmit={save}
          onClose={() => setForm(null)}
        />
      )}
    </main>
  );
}
