/**
 * Helper validasi & sanitasi input sisi klien (mencegah XSS & kesalahan format).
 */

export function sanitizeInput(value) {
  if (typeof value !== 'string') return '';
  return value.replace(/<\/?[^>]+(>|$)/g, '').trim();
}

export function isValidYear(value) {
  const num = Number(value);
  return Number.isInteger(num) && num >= 2020 && num <= 2100;
}

export function validateProkerForm({ tahun, namaBidang, kegiatan, sasaran }) {
  if (!isValidYear(tahun)) {
    return 'Tahun buku harus berupa angka antara 2020 sampai 2100.';
  }
  if (!sanitizeInput(namaBidang)) {
    return 'Nama Bidang Program wajib diisi.';
  }
  if (!sanitizeInput(kegiatan)) {
    return 'Uraian Kegiatan Program Kerja wajib diisi.';
  }
  if (!sanitizeInput(sasaran)) {
    return 'Sasaran Program Kerja wajib diisi.';
  }
  return null;
}

export function validatePelaksanaanForm({ tanggal, bulan, uraian }) {
  const cleanUraian = sanitizeInput(uraian);
  if (!cleanUraian) {
    return 'Uraian kegiatan pelaksanaan wajib diisi.';
  }
  if (!tanggal && (!bulan || Number(bulan) < 1 || Number(bulan) > 12)) {
    return 'Pilih tanggal pelaksanaan atau bulan pelaksanaan.';
  }
  return null;
}
