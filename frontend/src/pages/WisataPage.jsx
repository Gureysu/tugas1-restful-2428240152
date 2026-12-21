import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { api, qs } from '../api.js';
import ErrorBox from '../components/ErrorBox.jsx';
import FormDialog from '../components/FormDialog.jsx';
import Pagination from '../components/Pagination.jsx';
import useApi from '../hooks/useApi.js';
import useAuth from '../hooks/useAuth.js';

const SORT = [
  { value: '-createdAt', label: 'Terbaru' },
  { value: 'createdAt', label: 'Terlama' },
  { value: 'nama', label: 'Nama A–Z' },
  { value: '-nama', label: 'Nama Z–A' },
  { value: 'kota', label: 'Kota A–Z' },
  { value: '-kota', label: 'Kota Z–A' },
  { value: 'kategori', label: 'Kategori A–Z' },
  { value: '-kategori', label: 'Kategori Z–A' },
  { value: 'hargaTiket', label: 'Harga tiket naik' },
  { value: '-hargaTiket', label: 'Harga tiket turun' },
];

const rupiah = new Intl.NumberFormat('id-ID');

function berawalanWisata(kategori) {
  return /^wisata\b/i.test(kategori.trim());
}

function buatFields(categoryOptions) {
  return [
    { name: 'nama', label: 'Nama destinasi', required: true },
    { name: 'kota', label: 'Kota', required: true },
    {
      name: 'kategori',
      label: 'Kategori',
      type: 'select',
      placeholder: '-- Pilih kategori --',
      options: categoryOptions.map((kategori) => ({
        value: kategori,
        label: kategori,
      })),
      required: true,
    },
    {
      name: 'hargaTiket',
      label: 'Harga tiket (Rp)',
      type: 'number',
      min: 0,
      step: 1,
      required: true,
    },
    { name: 'jamBuka', label: 'Jam buka', placeholder: '06:00 - 18:00', required: true },
    { name: 'fasilitas.Parkir', label: 'Parkir', type: 'checkbox' },
    { name: 'fasilitas.Musholla', label: 'Musholla', type: 'checkbox' },
    { name: 'fasilitas.Toilet', label: 'Toilet', type: 'checkbox' },
    { name: 'fasilitas.Kuliner', label: 'Kuliner', type: 'checkbox' },
    {
      name: 'fasilitas.ramahDisabilitas',
      label: 'Ramah disabilitas',
      type: 'checkbox',
    },
  ];
}

function keForm(item, categoryOptions = []) {
  const rawKategori = typeof item?.kategori === 'string' ? item.kategori.trim() : '';
  const matchedKategori = categoryOptions.find(
    (opt) => opt.toLowerCase() === rawKategori.toLowerCase(),
  );

  return {
    nama: item?.nama ?? '',
    kota: item?.kota ?? '',
    kategori: matchedKategori ?? (berawalanWisata(rawKategori) ? rawKategori : ''),
    hargaTiket: item ? String(item.hargaTiket) : '0',
    jamBuka: item?.jamBuka ?? '',
    fasilitas: {
      Parkir: item?.fasilitas?.Parkir ?? false,
      Musholla: item?.fasilitas?.Musholla ?? false,
      Toilet: item?.fasilitas?.Toilet ?? false,
      Kuliner: item?.fasilitas?.Kuliner ?? false,
      ramahDisabilitas: item?.fasilitas?.ramahDisabilitas ?? false,
    },
  };
}

function keBody(values) {
  return {
    nama: values.nama.trim(),
    kota: values.kota.trim(),
    kategori: values.kategori.trim(),
    hargaTiket: Number(values.hargaTiket),
    jamBuka: values.jamBuka.trim(),
    fasilitas: values.fasilitas,
  };
}

function FilterPanel({ q, categories, onQueryChange, onReset }) {
  const [searchInput, setSearchInput] = useState(q.search);
  const [kotaInput, setKotaInput] = useState(q.kota);
  const submit = (event) => {
    event.preventDefault();
    onQueryChange({ search: searchInput.trim(), kota: kotaInput.trim() });
  };

  return (
    <form className="filter" onSubmit={submit}>
      <label className="field filter-search">
        <span>Cari destinasi</span>
        <input
          type="search"
          value={searchInput}
          placeholder="Nama, kota, atau kategori"
          onChange={(event) => setSearchInput(event.target.value)}
        />
      </label>
      <label className="field">
        <span>Kota</span>
        <input
          value={kotaInput}
          placeholder="mis. Palembang"
          onChange={(event) => setKotaInput(event.target.value)}
        />
      </label>
      <label className="field">
        <span>Kategori</span>
        <select
          value={q.kategori}
          onChange={(event) => onQueryChange({ kategori: event.target.value })}
        >
          <option value="">Semua kategori</option>
          {categories.map((kategori) => (
            <option key={kategori} value={kategori}>{kategori}</option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>Urutkan</span>
        <select value={q.sort} onChange={(event) => onQueryChange({ sort: event.target.value })}>
          {SORT.map((sort) => (
            <option key={sort.value} value={sort.value}>{sort.label}</option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>Per halaman</span>
        <select value={q.limit} onChange={(event) => onQueryChange({ limit: event.target.value })}>
          {['10', '25', '50'].map((limit) => (
            <option key={limit} value={limit}>{limit}</option>
          ))}
        </select>
      </label>
      <div className="filter-actions">
        <button className="btn utama" type="submit">Terapkan</button>
        <button className="btn tipis" type="button" onClick={onReset}>Reset filter</button>
      </div>
    </form>
  );
}

export default function WisataPage() {
  const { user, punyaRole } = useAuth();
  const [params, setParams] = useSearchParams();
  const [filterReset, setFilterReset] = useState(0);
  const [form, setForm] = useState(null);
  const [actionError, setActionError] = useState(null);
  const q = {
    page: params.get('page') || '1',
    limit: params.get('limit') || '10',
    sort: params.get('sort') || '-createdAt',
    search: params.get('search') || '',
    kota: params.get('kota') || '',
    kategori: params.get('kategori') || '',
  };
  const path = `/tourist-sport${qs(q)}`;
  const { data: response, loading, error, reload } = useApi(path);
  const {
    data: categoryResponse,
    error: categoryError,
    reload: reloadCategories,
  } = useApi('/tourist-sport?limit=50&fields=kategori');
  const categoryRows = Array.isArray(categoryResponse?.data) ? categoryResponse.data : [];
  const rawCategories = categoryRows
    .map((item) => (typeof item.kategori === 'string' ? item.kategori : ''))
    .filter(Boolean);
  const categories = Array.from(new Set(rawCategories)).sort((a, b) =>
    a.localeCompare(b, 'id'),
  );
  if (q.kategori && !categories.includes(q.kategori)) categories.push(q.kategori);

  const formCategoryMap = new Map();
  [
    ...rawCategories,
    ...(typeof form?.item?.kategori === 'string' ? [form.item.kategori] : []),
  ]
    .map((kategori) => kategori.trim())
    .filter(berawalanWisata)
    .forEach((kategori) => {
      const key = kategori.toLowerCase();
      const tersimpan = formCategoryMap.get(key);
      if (!tersimpan || (/^Wisata\b/.test(kategori) && !/^Wisata\b/.test(tersimpan))) {
        formCategoryMap.set(key, kategori);
      }
    });
  const formCategories = Array.from(formCategoryMap.values()).sort((a, b) =>
    a.localeCompare(b, 'id'),
  );

  const wisata = Array.isArray(response?.data) ? response.data : [];
  const responseValid = Array.isArray(response?.data);
  const canWrite = punyaRole('user', 'admin');
  const canDelete = punyaRole('admin');

  const setQ = (change) => {
    const next = { ...q, ...change };
    if (!('page' in change)) next.page = '1';
    setParams(
      Object.fromEntries(Object.entries(next).filter(([, value]) => value !== '')),
    );
  };

  useEffect(() => {
    if (response?.data?.length === 0 && response.page > 1) {
      const lastPage = String(Math.max(response.totalPages, 1));
      setParams((current) => {
        const next = new URLSearchParams(current);
        next.set('page', lastPage);
        return next;
      });
    }
  }, [response, setParams]);

  const save = async (values) => {
    const item = form.item;
    await api(item ? `/tourist-sport/${item._id}` : '/tourist-sport', {
      method: item ? 'PUT' : 'POST',
      body: keBody(values),
    });
    setForm(null);
    reload();
    reloadCategories();
  };

  const remove = async (item) => {
    if (!window.confirm(`Hapus destinasi ${item.nama}?`)) return;
    setActionError(null);
    try {
      await api(`/tourist-sport/${item._id}`, { method: 'DELETE' });
      reload();
      reloadCategories();
    } catch (error) {
      setActionError(error);
    }
  };

  return (
    <main className="konten">
      <div className="judul-halaman">
        <div>
          <h1>Destinasi Wisata</h1>
          <p className="redup">
            {user
              ? `Selamat datang kembali, ${user.username}.`
              : 'Selamat datang di Jelajah Sumsel.'}
          </p>
        </div>
        <div className="akun">
          {canWrite && (
            <button className="btn utama" type="button" onClick={() => setForm({})}>
              + Tambah Wisata
            </button>
          )}
          <button className="btn tipis" type="button" onClick={reload} disabled={loading}>
            Muat ulang
          </button>
        </div>
      </div>

      <FilterPanel
        key={`${q.search}:${q.kota}:${filterReset}`}
        q={q}
        categories={categories}
        onQueryChange={setQ}
        onReset={() => {
          setParams({});
          setFilterReset((key) => key + 1);
        }}
      />

      <ErrorBox error={error} />
      <ErrorBox error={categoryError} />
      <ErrorBox error={actionError} />
      {!loading && !error && !responseValid && (
        <ErrorBox error={{ message: 'Format data yang diterima dari API tidak sesuai.' }} />
      )}

      <div className="kartu tabel-wrap">
        {loading && <p className="kosong">Memuat data wisata...</p>}
        {!loading && !error && responseValid && wisata.length === 0 && (
          <p className="kosong">Tidak ada destinasi yang cocok.</p>
        )}
        {!loading && !error && responseValid && wisata.length > 0 && (
          <table>
            <thead>
              <tr>
                <th>Nama</th>
                <th>Kota</th>
                <th>Kategori</th>
                <th>Harga Tiket</th>
                <th>Jam Buka</th>
                <th className="kanan">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {wisata.map((item) => (
                <tr key={item._id}>
                  <td><b>{item.nama}</b></td>
                  <td>{item.kota}</td>
                  <td>{item.kategori}</td>
                  <td>Rp{rupiah.format(item.hargaTiket)}</td>
                  <td>{item.jamBuka}</td>
                  {canWrite && (
                    <td className="kanan nowrap">
                      <Link className="btn kecil" to={`/wisata/${item._id}`}>
                        Detail
                      </Link>
                      {' '}
                      <button
                        className="btn tipis kecil"
                        type="button"
                        onClick={() => setForm({ item })}
                      >
                        Ubah
                      </button>
                      {canDelete && (
                        <>
                          {' '}
                          <button
                            className="btn bahaya kecil"
                            type="button"
                            onClick={() => remove(item)}
                          >
                            Hapus
                          </button>
                        </>
                      )}
                    </td>
                  )}
                  {!canWrite && (
                    <td>
                      <Link className="btn kecil" to={`/wisata/${item._id}`}>
                        Detail
                      </Link>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {response && !error && (
        <Pagination
          page={response.page}
          totalPages={response.totalPages}
          total={response.total}
          onChange={(newPage) => setQ({ page: String(newPage) })}
        />
      )}

      {form && (
        <FormDialog
          title={form.item ? 'Ubah destinasi wisata' : 'Tambah destinasi wisata'}
          fields={buatFields(formCategories)}
          initial={keForm(form.item, formCategories)}
          onSubmit={save}
          onClose={() => setForm(null)}
        />
      )}
    </main>
  );
}