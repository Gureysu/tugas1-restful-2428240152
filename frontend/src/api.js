const BASE_URL = import.meta.env.VITE_API_URL || '/api';
const TOKEN_KEY = 'token';

export class ApiError extends Error {
  constructor(status, message, detail) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.detail = detail;
  }
}

function storageFailure() {
  return new ApiError(0, 'Penyimpanan token browser tidak tersedia.');
}

export const tokenStore = {
  get() {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      throw storageFailure();
    }
  },
  set(token) {
    try {
      localStorage.setItem(TOKEN_KEY, token);
    } catch {
      throw storageFailure();
    }
  },
  clear() {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      throw storageFailure();
    }
  },
};

let onUnauthorized = () => {};

export function setOnUnauthorized(callback) {
  onUnauthorized = typeof callback === 'function' ? callback : () => {};
}

export async function api(path, { method = 'GET', body } = {}) {
  const token = tokenStore.get();
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(
      0,
      'Tidak dapat terhubung ke server. Pastikan backend berjalan.',
    );
  }

  if (response.status === 204) return null;

  let data;
  try {
    data = await response.json();
  } catch {
    if (response.ok) {
      throw new ApiError(response.status, 'Respons server bukan JSON yang valid.');
    }
  }

  if (!response.ok) {
    if (response.status === 401 && token) onUnauthorized();
    throw new ApiError(
      response.status,
      data?.message || `Terjadi kesalahan (HTTP ${response.status})`,
      data?.detail,
    );
  }

  return data;
}

export function qs(params) {
  const search = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, String(value));
    }
  }

  const query = search.toString();
  return query ? `?${query}` : '';
}
