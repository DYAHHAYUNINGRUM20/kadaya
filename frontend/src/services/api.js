const rawApiUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const API_ORIGIN = rawApiUrl.endsWith('/api') ? rawApiUrl.slice(0, -4) : rawApiUrl;
const BASE_URL = API_ORIGIN ? `${API_ORIGIN}/api` : '/api';

export function resolveMediaUrl(url) {
  if (!url) return '';
  if (/^(https?:|data:|blob:)/i.test(url)) return url;
  if (url.startsWith('/uploads/') && API_ORIGIN) {
    return `${API_ORIGIN}${url}`;
  }
  return url;
}

function toQueryString(params = {}) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.append(key, String(value));
    }
  });
  const q = searchParams.toString();
  return q ? `?${q}` : '';
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function request(endpoint, options = {}) {
  const token = localStorage.getItem('kadaya_token');
  const isFormData = options.body instanceof FormData;
  const method = (options.method || 'GET').toUpperCase();
  const maxRetries = method === 'GET' ? 2 : 0;

  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers
  };

  let lastError = null;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        ...options,
        headers
      });

      const contentType = response.headers.get('content-type');
      let data = null;
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        data = await response.text();
      }

      if (!response.ok) {
        const errorMsg = data && data.pesan ? data.pesan : `Terjadi kesalahan (Kode: ${response.status})`;
        const error = new Error(errorMsg);
        error.status = response.status;
        error.kode = data && data.kode ? data.kode : 'ERROR';
        if (response.status >= 500 && attempt < maxRetries) {
          lastError = error;
          await sleep(250 * (attempt + 1));
          continue;
        }
        throw error;
      }

      return data;
    } catch (err) {
      lastError = err;
      const isNetworkError = !err.status;
      if (isNetworkError && attempt < maxRetries) {
        await sleep(250 * (attempt + 1));
        continue;
      }
      throw err;
    }
  }

  throw lastError;
}

export const api = {
  // Auth
  masuk: (email, kata_sandi) =>
    request('/auth/masuk', { method: 'POST', body: JSON.stringify({ email, kata_sandi }) }),
  keluar: () => request('/auth/keluar', { method: 'POST' }),
  getSaya: () => request('/auth/saya'),
  ubahSandi: (data) => request('/auth/sandi', { method: 'PATCH', body: JSON.stringify(data) }),

  // Publik (Program Kerja bersifat privat & tidak ada di rute publik)
  getBeranda: () => request('/publik/beranda'),
  getKegiatanPublik: (params = {}) => request(`/publik/kegiatan${toQueryString(params)}`),
  getKegiatanDetail: (id) => request(`/publik/kegiatan/${id}`),
  getProfilPengurus: () => request('/publik/profil-pengurus'),
  getProdukPublik: (params = {}) => request(`/publik/produk${toQueryString(params)}`),
  getJadwalPublik: (params = {}) => request(`/publik/jadwal${toQueryString(params)}`),
  getPengumumanPublik: () => request('/publik/pengumuman'),
  getStatistikPublik: () => request('/publik/statistik'),
  getAnalitikPublik: () => request('/publik/analitik'),
  kirimPesanKontak: (data) => request('/publik/pesan', { method: 'POST', body: JSON.stringify(data) }),

  // Upload Foto dari Komputer / Perangkat
  uploadFoto: (file) => {
    const formData = new FormData();
    formData.append('foto', file);
    return request('/upload', { method: 'POST', body: formData });
  },

  // Kegiatan (Dashboard & Admin)
  getKegiatan: (params = {}) => request(`/kegiatan${toQueryString(params)}`),
  getKegiatanById: (id) => request(`/kegiatan/${id}`),
  buatKegiatan: (data) => request('/kegiatan', { method: 'POST', body: JSON.stringify(data) }),
  ubahKegiatan: (id, data) => request(`/kegiatan/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  hapusKegiatan: (id) => request(`/kegiatan/${id}`, { method: 'DELETE' }),

  // Produk (Dashboard & Admin)
  getProduk: (params = {}) => request(`/produk${toQueryString(params)}`),
  buatProduk: (data) => request('/produk', { method: 'POST', body: JSON.stringify(data) }),
  ubahProduk: (id, data) => request(`/produk/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  hapusProduk: (id) => request(`/produk/${id}`, { method: 'DELETE' }),

  // Jadwal (Dashboard & Admin)
  getJadwal: (params = {}) => request(`/jadwal${toQueryString(params)}`),
  buatJadwal: (data) => request('/jadwal', { method: 'POST', body: JSON.stringify(data) }),
  ubahJadwal: (id, data) => request(`/jadwal/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  hapusJadwal: (id) => request(`/jadwal/${id}`, { method: 'DELETE' }),

  // Program Kerja & Buku Pelaksanaan (Privat khusus Pengurus Pokja & Admin)
  getProker: (params = {}) => request(`/proker${toQueryString(params)}`),
  buatProker: (data) => request('/proker', { method: 'POST', body: JSON.stringify(data) }),
  ubahProker: (id, data) => request(`/proker/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  hapusProker: (id) => request(`/proker/${id}`, { method: 'DELETE' }),
  tambahPelaksanaanProker: (prokerId, data) =>
    request(`/proker/${prokerId}/pelaksanaan`, { method: 'POST', body: JSON.stringify(data) }),
  ubahPelaksanaanProker: (prokerId, execId, data) =>
    request(`/proker/${prokerId}/pelaksanaan/${execId}`, { method: 'PATCH', body: JSON.stringify(data) }),
  hapusPelaksanaanProker: (prokerId, execId) =>
    request(`/proker/${prokerId}/pelaksanaan/${execId}`, { method: 'DELETE' }),

  // Admin
  getAdminStatistik: () => request('/admin/statistik'),
  getAdminPengguna: () => request('/admin/pengguna'),
  buatAdminPengguna: (data) => request('/admin/pengguna', { method: 'POST', body: JSON.stringify(data) }),
  resetSandiPengguna: (id) => request(`/admin/pengguna/${id}/reset-sandi`, { method: 'POST' }),
  ubahStatusPengguna: (id, data) => request(`/admin/pengguna/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  getAdminPesan: (params = {}) => request(`/admin/pesan${toQueryString(params)}`),
  ubahStatusPesan: (id, data) => request(`/admin/pesan/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  ubahStatusKegiatan: (id, status) =>
    request(`/admin/kegiatan/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  getAdminPengumuman: () => request('/admin/pengumuman'),
  buatAdminPengumuman: (data) => request('/admin/pengumuman', { method: 'POST', body: JSON.stringify(data) }),
  ubahAdminPengumuman: (id, data) => request(`/admin/pengumuman/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  hapusAdminPengumuman: (id) => request(`/admin/pengumuman/${id}`, { method: 'DELETE' }),
  getAdminPengurus: () => request('/admin/pengurus'),
  buatAdminPengurus: (data) => request('/admin/pengurus', { method: 'POST', body: JSON.stringify(data) }),
  ubahAdminPengurus: (id, data) => request(`/admin/pengurus/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  hapusAdminPengurus: (id) => request(`/admin/pengurus/${id}`, { method: 'DELETE' }),
  getAdminLog: () => request('/admin/log')
};
