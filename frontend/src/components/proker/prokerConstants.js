export const BULAN_LIST = [
  { num: 1, short: 'Jan', full: 'Januari' },
  { num: 2, short: 'Feb', full: 'Februari' },
  { num: 3, short: 'Mar', full: 'Maret' },
  { num: 4, short: 'Apr', full: 'April' },
  { num: 5, short: 'Mei', full: 'Mei' },
  { num: 6, short: 'Jun', full: 'Juni' },
  { num: 7, short: 'Jul', full: 'Juli' },
  { num: 8, short: 'Agt', full: 'Agustus' },
  { num: 9, short: 'Sep', full: 'September' },
  { num: 10, short: 'Okt', full: 'Oktober' },
  { num: 11, short: 'Nov', full: 'November' },
  { num: 12, short: 'Des', full: 'Desember' }
];

export const DEFAULT_BIDANG_BY_POKJA = {
  1: [
    { kode: 'I', nama: 'Penghayatan dan Pengamalan Pancasila' },
    { kode: 'II', nama: 'Gotong Royong' }
  ],
  2: [
    { kode: 'I', nama: 'Program Pendidikan dan Keterampilan' },
    { kode: 'II', nama: 'Pengembangan Kehidupan Berkoperasi' }
  ],
  3: [
    { kode: 'I', nama: 'Pangan & AKU HATINYA PKK' },
    { kode: 'II', nama: 'Sandang & Tata Laksana Rumah Tangga' }
  ],
  4: [
    { kode: 'I', nama: 'Kesehatan & Posyandu' },
    { kode: 'II', nama: 'Kelestarian Lingkungan Hidup' }
  ]
};

export function formatShortDate(dateStr) {
  if (!dateStr) return '';
  const clean = String(dateStr).split('T')[0];
  const [y, m, d] = clean.split('-');
  if (!y || !m || !d) return clean;
  const bulanObj = BULAN_LIST.find((b) => b.num === Number(m));
  return `${Number(d)} ${bulanObj ? bulanObj.short : m} ${y}`;
}
