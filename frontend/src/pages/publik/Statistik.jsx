import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import {
  BarChart3, Users, Calendar, ShoppingBag, TrendingUp,
  MapPin, Building2, Star, MessageSquare, ShieldCheck,
  Wallet, Award, AlertCircle, PieChart, Layers
} from 'lucide-react';

const formatRupiah = (angka) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(Number(angka) || 0);
};

const formatAngka = (angka) => {
  return new Intl.NumberFormat('id-ID').format(Number(angka) || 0);
};

export default function Statistik() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('ringkasan');
  const [selectedRw, setSelectedRw] = useState('');

  useEffect(() => {
    api.getStatistikPublik()
      .then(res => setData(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const bi = data?.analitik_bi;
  const demografi = bi?.demografi_rw;
  const up2k = bi?.umkm_up2k;
  const survei = bi?.survei_warga;
  const kegBi = bi?.kegiatan_bi;

  const rwList = demografi?.per_rw || [];
  const filteredRw = selectedRw
    ? rwList.filter(r => r.id_rw === selectedRw)
    : rwList;

  const tabs = [
    { id: 'ringkasan', label: 'Capaian Pokja & Kegiatan', icon: BarChart3 },
    { id: 'demografi', label: `Demografi RW 01–0${demografi?.ringkasan?.total_rw || 8}`, icon: MapPin },
    { id: 'up2k', label: 'Analitik UMKM / UP2K', icon: Wallet },
    { id: 'survei', label: `Survei Warga (${survei?.total_responden ?? 80} Resp.)`, icon: MessageSquare }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">

      {/* Header */}
      <div className="max-w-4xl space-y-3">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-100 text-blue-800 font-bold text-xs md:text-sm">
          <BarChart3 className="w-4 h-4" />
          <span>Statistik Capaian &amp; Business Intelligence PKK Kapasmadya Baru</span>
        </div>
        <h1 className="text-3xl md:text-5xl font-extrabold text-neutral-500 tracking-tight">
          Statistik Capaian &amp; Analitik Data PKK
        </h1>
        <p className="text-base md:text-lg text-neutral-400">
          Integrasi data operasional TP PKK, demografi RW 01–RW 08, performa ekonomi UMKM binaan (UP2K), serta hasil survei partisipasi dan kepuasan warga Kelurahan Kapasmadya Baru, Surabaya.
        </p>
      </div>

      {loading ? (
        <div className="text-center py-20 text-neutral-400">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent mb-3"></div>
          <p>Memuat data statistik dan analitik Business Intelligence...</p>
        </div>
      ) : (
        <>
          {/* KPI Utama Terintegrasi */}
          {data?.ringkasan && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm space-y-2">
                <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Calendar className="w-6 h-6" />
                </div>
                <span className="text-3xl md:text-4xl font-extrabold text-neutral-500 block pt-1">
                  {formatAngka(data.ringkasan.total_kegiatan)}
                </span>
                <h3 className="font-bold text-neutral-500 text-base">Kegiatan Terdokumentasi</h3>
                <p className="text-xs text-neutral-400">
                  {kegBi
                    ? (data.ringkasan.total_peserta > 0
                        ? `${kegBi.total_tercatat_dataset} agenda historis & ${data.ringkasan.total_peserta}+ peserta`
                        : `${kegBi.total_tercatat_dataset} kegiatan tercatat di Pokja I–IV`)
                    : 'Terdata di Pokja I–IV'}
                </p>
              </div>

              <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm space-y-2">
                <div className="w-11 h-11 rounded-2xl bg-pink-50 text-pink-600 flex items-center justify-center">
                  <ShoppingBag className="w-6 h-6" />
                </div>
                <span className="text-3xl md:text-4xl font-extrabold text-neutral-500 block pt-1">
                  {formatAngka(data.ringkasan.total_produk)}
                </span>
                <h3 className="font-bold text-neutral-500 text-base">Produk UMKM &amp; UP2K</h3>
                <p className="text-xs text-neutral-400">
                  {up2k ? `Est. omzet ${formatRupiah(up2k.total_estimasi_omzet_bulan)}/bln` : 'Etalase karya warga'}
                </p>
              </div>

              <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm space-y-2">
                <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <Users className="w-6 h-6" />
                </div>
                <span className="text-3xl md:text-4xl font-extrabold text-neutral-500 block pt-1">
                  {demografi ? formatAngka(demografi.ringkasan.total_penduduk) : `${data.ringkasan.total_peserta}+`}
                </span>
                <h3 className="font-bold text-neutral-500 text-base">
                  Penduduk ({demografi ? `${demografi.ringkasan.total_rw} RW / ${demografi.ringkasan.total_rt} RT` : '8 RW / 92 RT'})
                </h3>
                <p className="text-xs text-neutral-400">
                  {demografi ? `${demografi.ringkasan.total_kader_pkk} Kader PKK & ${demografi.ringkasan.total_posyandu} Posyandu` : 'Warga terlayani'}
                </p>
              </div>

              <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm space-y-2">
                <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <Star className="w-6 h-6" />
                </div>
                <span className="text-3xl md:text-4xl font-extrabold text-neutral-500 block pt-1">
                  {survei ? `${survei.rata_rata_kepuasan} / 5` : '4.1 / 5'}
                </span>
                <h3 className="font-bold text-neutral-500 text-base">Skor Kepuasan Warga</h3>
                <p className="text-xs text-neutral-400">
                  {survei ? `Dari ${survei.total_responden} responden survei warga` : 'Indeks manfaat program'}
                </p>
              </div>
            </div>
          )}

          {/* Tab Navigasi Analitik */}
          <div className="flex flex-wrap gap-2 bg-white p-2 rounded-2xl border border-gray-200 shadow-2xs">
            {tabs.map(tab => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-colors ${
                    active
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-neutral-400 hover:text-neutral-500 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* TAB 1: Capaian Pokja & Kegiatan */}
          {activeTab === 'ringkasan' && (
            <div className="space-y-8">
              {/* Capaian per Pokja */}
              <div className="bg-white rounded-3xl p-6 sm:p-10 border border-gray-200 shadow-xs space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-neutral-500">Capaian Dokumentasi &amp; Produk per Pokja</h2>
                  <p className="text-sm text-neutral-400">Persebaran aktivitas dan karya masing-masing kelompok kerja (Pokja I–IV).</p>
                </div>

                {data?.per_pokja && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {data.per_pokja.map(item => (
                      <div
                        key={item.pokja_id}
                        className="bg-gray-50 rounded-2xl p-6 border border-gray-200 space-y-4"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="text-xs font-bold px-3 py-1 rounded-full text-white"
                            style={{ backgroundColor: item.pokja_warna }}
                          >
                            {item.pokja_nama}
                          </span>
                          <span className="text-xs text-neutral-400 font-semibold text-right">{item.pokja_singkatan}</span>
                        </div>

                        <div className="space-y-3 pt-2">
                          <div className="flex justify-between items-center text-sm border-b border-gray-200 pb-2">
                            <span className="text-neutral-400">Kegiatan Terbit:</span>
                            <strong className="text-neutral-500 text-base">{item.total_kegiatan}</strong>
                          </div>
                          {item.total_peserta > 0 && (
                            <div className="flex justify-between items-center text-sm border-b border-gray-200 pb-2">
                              <span className="text-neutral-400">Peserta Terdata:</span>
                              <strong className="text-blue-600 text-base">{item.total_peserta} org</strong>
                            </div>
                          )}
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-neutral-400">Produk UMKM:</span>
                            <strong className="text-pink-600 text-base">{item.total_produk} item</strong>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Breakdown Kegiatan Dataset BI (Tahun, Sumber Dana, Cakupan) */}
              {kegBi && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-xs space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-lg text-neutral-500">Rekap Kegiatan per Tahun</h3>
                      <Layers className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="space-y-3">
                      {kegBi.per_tahun.map(row => {
                        const maxVal = Math.max(...kegBi.per_tahun.map(x => x.jumlah), 1);
                        return (
                          <div key={row.label} className="space-y-1">
                            <div className="flex justify-between text-sm font-semibold text-neutral-500">
                              <span>Tahun {row.label}</span>
                              <span>{row.jumlah} kegiatan</span>
                            </div>
                            <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-blue-600 rounded-full"
                                style={{ width: `${Math.max(Math.round((row.jumlah / maxVal) * 100), 8)}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-xs space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-lg text-neutral-500">Sumber Dana Kegiatan</h3>
                      <Wallet className="w-5 h-5 text-pink-600" />
                    </div>
                    <div className="space-y-2.5">
                      {kegBi.per_sumber_dana.map(row => (
                        <div key={row.label} className="flex items-center justify-between text-sm py-1.5 border-b border-gray-100 last:border-0">
                          <span className="text-neutral-400 font-medium">{row.label}</span>
                          <span className="px-2.5 py-0.5 rounded-full bg-pink-50 text-pink-700 font-bold text-xs">
                            {row.jumlah} kegiatan
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-xs space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-lg text-neutral-500">Sumber Data &amp; Cakupan</h3>
                      <PieChart className="w-5 h-5 text-emerald-600" />
                    </div>
                    <div className="space-y-3 text-sm">
                      <div>
                        <span className="text-xs font-bold text-neutral-400 uppercase block mb-1.5">Cakupan Wilayah</span>
                        {kegBi.per_cakupan.slice(0, 4).map(row => (
                          <div key={row.label} className="flex justify-between py-1">
                            <span className="text-neutral-400 truncate pr-2">{row.label}</span>
                            <strong className="text-neutral-500">{row.jumlah}</strong>
                          </div>
                        ))}
                      </div>
                      <div className="pt-2 border-t border-gray-100">
                        <span className="text-xs font-bold text-neutral-400 uppercase block mb-1.5">Asal Pencatatan</span>
                        {kegBi.per_sumber_data.map(row => (
                          <div key={row.label} className="flex justify-between py-1">
                            <span className="text-neutral-400">{row.label}</span>
                            <strong className="text-blue-600">{row.jumlah}</strong>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Capaian Bulanan */}
              {data?.bulanan && data.bulanan.length > 0 && (
                <div className="bg-white rounded-3xl p-6 sm:p-10 border border-gray-200 shadow-xs space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-2xl font-bold text-neutral-500">Aktivitas Bulanan (12 Bulan Terakhir)</h2>
                      <p className="text-sm text-neutral-400">Tren dokumentasi kegiatan per bulan di portal KADAYA.</p>
                    </div>
                    <TrendingUp className="w-6 h-6 text-blue-600" />
                  </div>

                  <div className="space-y-3">
                    {data.bulanan.map((b, idx) => {
                      const maxKegiatan = Math.max(...data.bulanan.map(x => x.jumlah_kegiatan), 1);
                      const percentage = Math.round((b.jumlah_kegiatan / maxKegiatan) * 100);
                      return (
                        <div key={idx} className="space-y-1">
                          <div className="flex justify-between text-xs sm:text-sm font-semibold text-neutral-500">
                            <span>{b.label_bulan || b.bulan_tahun}</span>
                            <span>{b.jumlah_kegiatan} Kegiatan{b.total_peserta > 0 ? ` • ${b.total_peserta} Peserta` : ''}</span>
                          </div>
                          <div className="h-4 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-primary-400 rounded-full transition-all duration-500"
                              style={{ width: `${Math.max(percentage, 10)}%` }}
                            ></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: Demografi & Sebaran Wilayah RW 01 - RW 08 */}
          {activeTab === 'demografi' && demografi && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <div className="bg-white rounded-2xl p-5 border border-gray-200">
                  <span className="text-xs font-bold text-neutral-400 uppercase">Total RT / KK</span>
                  <p className="text-2xl font-extrabold text-neutral-500 mt-1">{demografi.ringkasan.total_rt} RT</p>
                  <p className="text-xs text-blue-600 font-semibold">{formatAngka(demografi.ringkasan.total_kk)} Kepala Keluarga</p>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-gray-200">
                  <span className="text-xs font-bold text-neutral-400 uppercase">Laki-Laki</span>
                  <p className="text-2xl font-extrabold text-blue-600 mt-1">{formatAngka(demografi.ringkasan.penduduk_laki_laki)}</p>
                  <p className="text-xs text-neutral-400">
                    {demografi.ringkasan.total_penduduk > 0
                      ? `${((demografi.ringkasan.penduduk_laki_laki / demografi.ringkasan.total_penduduk) * 100).toFixed(1).replace('.', ',')}% populasi`
                      : '0% populasi'}
                  </p>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-gray-200">
                  <span className="text-xs font-bold text-neutral-400 uppercase">Perempuan</span>
                  <p className="text-2xl font-extrabold text-pink-600 mt-1">{formatAngka(demografi.ringkasan.penduduk_perempuan)}</p>
                  <p className="text-xs text-neutral-400">
                    {demografi.ringkasan.total_penduduk > 0
                      ? `${((demografi.ringkasan.penduduk_perempuan / demografi.ringkasan.total_penduduk) * 100).toFixed(1).replace('.', ',')}% populasi`
                      : '0% populasi'}
                  </p>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-gray-200">
                  <span className="text-xs font-bold text-neutral-400 uppercase">Kader PKK</span>
                  <p className="text-2xl font-extrabold text-emerald-600 mt-1">{demografi.ringkasan.total_kader_pkk}</p>
                  <p className="text-xs text-neutral-400">Aktif di RW 01–08</p>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-gray-200 col-span-2 md:col-span-1">
                  <span className="text-xs font-bold text-neutral-400 uppercase">Posyandu &amp; PAUD</span>
                  <p className="text-2xl font-extrabold text-neutral-500 mt-1">
                    {demografi.ringkasan.total_posyandu} / {demografi.ringkasan.total_paud_ppt}
                  </p>
                  <p className="text-xs text-neutral-400">Posyandu / PAUD-PPT</p>
                </div>
              </div>

              {/* Filter RW */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 shadow-xs space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-bold text-neutral-500">Matriks Wilayah RW 01 – RW 08</h2>
                    <p className="text-sm text-neutral-400">
                      Integrasi demografi penduduk, kader PKK, unit UMKM UP2K, dan indeks kepuasan warga per RW.
                    </p>
                  </div>
                  <select
                    value={selectedRw}
                    onChange={(e) => setSelectedRw(e.target.value)}
                    className="px-4 py-2.5 rounded-xl border border-gray-300 text-sm font-semibold text-neutral-500 bg-white focus:border-blue-600 focus:outline-hidden"
                  >
                    <option value="">Semua Wilayah (RW 01–08)</option>
                    {rwList.map(rw => (
                      <option key={rw.id_rw} value={rw.id_rw}>{rw.nama_rw} ({rw.jumlah_rt} RT)</option>
                    ))}
                  </select>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b-2 border-gray-200 text-xs uppercase text-neutral-400">
                        <th className="py-3 px-3">Wilayah</th>
                        <th className="py-3 px-3 text-right">RT</th>
                        <th className="py-3 px-3 text-right">KK</th>
                        <th className="py-3 px-3 text-right">Penduduk (L / P)</th>
                        <th className="py-3 px-3 text-right">Kader PKK</th>
                        <th className="py-3 px-3 text-right">Posyandu / PAUD</th>
                        <th className="py-3 px-3 text-right">Produk UP2K</th>
                        <th className="py-3 px-3 text-right">Est. Omzet/Bln</th>
                        <th className="py-3 px-3 text-right">Kepuasan Survei</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredRw.map(rw => (
                        <tr key={rw.id_rw} className="hover:bg-blue-50/40 transition-colors">
                          <td className="py-3.5 px-3 font-bold text-neutral-500">
                            <div>{rw.nama_rw}</div>
                            <div className="text-[11px] font-normal text-neutral-400">{rw.latitude}, {rw.longitude}</div>
                          </td>
                          <td className="py-3.5 px-3 text-right font-semibold">{rw.jumlah_rt}</td>
                          <td className="py-3.5 px-3 text-right">{formatAngka(rw.jumlah_kk)}</td>
                          <td className="py-3.5 px-3 text-right">
                            <span className="font-bold text-neutral-500">{formatAngka(rw.jumlah_penduduk)}</span>
                            <div className="text-[11px] text-neutral-400">
                              {formatAngka(rw.penduduk_laki_laki)} / {formatAngka(rw.penduduk_perempuan)}
                            </div>
                          </td>
                          <td className="py-3.5 px-3 text-right font-semibold text-emerald-700">{rw.jumlah_kader_pkk}</td>
                          <td className="py-3.5 px-3 text-right">{rw.jumlah_posyandu} / {rw.jumlah_paud_ppt}</td>
                          <td className="py-3.5 px-3 text-right font-semibold text-pink-600">{rw.jumlah_produk_up2k} item</td>
                          <td className="py-3.5 px-3 text-right font-bold text-neutral-500">{formatRupiah(rw.total_omzet_up2k)}</td>
                          <td className="py-3.5 px-3 text-right">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 font-bold text-xs">
                              {rw.rata_rata_kepuasan} ★ ({rw.jumlah_responden_survei})
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {rwList[0]?.sumber_dan_metodologi && (
                  <p className="text-xs text-neutral-400 bg-gray-50 p-3.5 rounded-xl border border-gray-200">
                    <strong>Catatan Metodologi Data:</strong> {rwList[0].sumber_dan_metodologi}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: Analitik Ekonomi UMKM / UP2K */}
          {activeTab === 'up2k' && up2k && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white rounded-3xl p-6 border border-gray-200 space-y-2">
                  <span className="text-xs font-bold text-neutral-400 uppercase">Total Estimasi Omzet Bulanan</span>
                  <p className="text-3xl font-extrabold text-pink-600">{formatRupiah(up2k.total_estimasi_omzet_bulan)}</p>
                  <p className="text-xs text-neutral-400">Dari {up2k.total_produk_up2k} produk UP2K aktif di 8 RW</p>
                </div>
                <div className="bg-white rounded-3xl p-6 border border-gray-200 space-y-2">
                  <span className="text-xs font-bold text-neutral-400 uppercase">Estimasi Unit Terjual / Bulan</span>
                  <p className="text-3xl font-extrabold text-blue-600">{formatAngka(up2k.total_unit_terjual_bulan)} unit</p>
                  <p className="text-xs text-neutral-400">Rata-rata omzet {formatRupiah(up2k.rata_rata_omzet_per_produk)} / produk</p>
                </div>
                <div className="bg-white rounded-3xl p-6 border border-gray-200 space-y-2">
                  <span className="text-xs font-bold text-neutral-400 uppercase">Kesiapan Legalitas Usaha</span>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
                      NIB: {up2k.legalitas.sudah_nib}/{up2k.total_produk_up2k}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold">
                      PIRT: {up2k.legalitas.sudah_pirt}/{up2k.total_produk_up2k}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-pink-50 text-pink-700 text-xs font-bold">
                      Halal: {up2k.legalitas.sudah_halal}/{up2k.total_produk_up2k}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-400">{up2k.legalitas.belum_berizin} produk belum memiliki izin edar/usaha</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Per Kategori Produk */}
                <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 space-y-4">
                  <h3 className="text-xl font-bold text-neutral-500">Omzet &amp; Sebaran per Kategori Produk</h3>
                  <div className="space-y-3">
                    {up2k.per_kategori.map(kat => {
                      const maxOmzet = Math.max(...up2k.per_kategori.map(x => x.total_omzet), 1);
                      const pct = Math.round((kat.total_omzet / maxOmzet) * 100);
                      return (
                        <div key={kat.kategori} className="space-y-1">
                          <div className="flex justify-between text-xs sm:text-sm font-semibold text-neutral-500">
                            <span>{kat.kategori} ({kat.jumlah_produk} produk)</span>
                            <span className="text-pink-600">{formatRupiah(kat.total_omzet)}</span>
                          </div>
                          <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                            <div className="h-full bg-pink-600 rounded-full" style={{ width: `${Math.max(pct, 6)}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Top 5 Produk & Kanal Pemasaran */}
                <div className="space-y-6">
                  <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl font-bold text-neutral-500">Top 5 Produk Omzet Tertinggi</h3>
                      <Award className="w-5 h-5 text-amber-500" />
                    </div>
                    <div className="space-y-3">
                      {up2k.top_produk_omzet.map((p, i) => (
                        <div key={p.kode_produk || p.id} className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-gray-50 border border-gray-100">
                          <div className="min-w-0">
                            <div className="font-bold text-sm text-neutral-500 truncate">
                              #{i + 1} {p.nama}
                            </div>
                            <div className="text-xs text-neutral-400">
                              {p.nama_kelompok_up2k} ({p.id_rw}) • {p.estimasi_terjual_per_bulan} unit/bln • {p.status_legalitas}
                            </div>
                          </div>
                          <span className="font-extrabold text-sm text-emerald-700 whitespace-nowrap">
                            {formatRupiah(p.estimasi_omzet_bulanan_rp)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white rounded-3xl p-6 border border-gray-200 space-y-3">
                    <h3 className="text-lg font-bold text-neutral-500">Kanal Pemasaran yang Digunakan</h3>
                    <div className="flex flex-wrap gap-2">
                      {up2k.kanal_pemasaran.map(k => (
                        <span
                          key={k.kanal}
                          className="px-3 py-1.5 rounded-xl bg-blue-50 text-blue-800 text-xs font-bold border border-blue-100"
                        >
                          {k.kanal} ({k.jumlah_produk})
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: Survei Warga (80 Responden) */}
          {activeTab === 'survei' && survei && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="bg-white rounded-3xl p-6 border border-gray-200 space-y-2">
                  <span className="text-xs font-bold text-neutral-400 uppercase">Rata-Rata Skor Kepuasan</span>
                  <p className="text-4xl font-extrabold text-amber-500">{survei.rata_rata_kepuasan} / 5.0</p>
                  <p className="text-xs text-neutral-400">Berdasarkan {survei.total_responden} responden warga RW 01–08</p>
                </div>
                <div className="bg-white rounded-3xl p-6 border border-gray-200 space-y-2">
                  <span className="text-xs font-bold text-neutral-400 uppercase">Partisipasi Kegiatan PKK</span>
                  <p className="text-4xl font-extrabold text-blue-600">{survei.pernah_ikut_persen}%</p>
                  <p className="text-xs text-neutral-400">{survei.pernah_ikut_ya} pernah mengikuti, {survei.pernah_ikut_tidak} belum pernah</p>
                </div>
                <div className="bg-white rounded-3xl p-6 border border-gray-200 space-y-2">
                  <span className="text-xs font-bold text-neutral-400 uppercase">Kendala Akses Informasi</span>
                  <p className="text-4xl font-extrabold text-rose-600">{survei.kurang_info_persen}%</p>
                  <p className="text-xs text-neutral-400">
                    {survei.kurang_info_jumlah} warga merasa jarang/kurang informasi (validasi urgensi portal web KADAYA)
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 space-y-4">
                  <h3 className="text-xl font-bold text-neutral-500">Program Prioritas yang Diharapkan Warga</h3>
                  <div className="space-y-3">
                    {survei.program_prioritas.map(item => {
                      const pct = Math.round((item.jumlah / Math.max(survei.total_responden, 1)) * 100);
                      return (
                        <div key={item.label} className="space-y-1">
                          <div className="flex justify-between text-xs sm:text-sm font-semibold text-neutral-500">
                            <span>{item.label}</span>
                            <span>{item.jumlah} resp. ({pct}%)</span>
                          </div>
                          <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                            <div className="h-full bg-blue-600 rounded-full" style={{ width: `${Math.max(pct * 2.5, 8)}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 space-y-4">
                  <h3 className="text-xl font-bold text-neutral-500">Kendala Ekonomi &amp; Pemasaran UP2K</h3>
                  <div className="space-y-3">
                    {survei.kendala_up2k.map(item => {
                      const pct = Math.round((item.jumlah / Math.max(survei.total_responden, 1)) * 100);
                      return (
                        <div key={item.label} className="space-y-1">
                          <div className="flex justify-between text-xs sm:text-sm font-semibold text-neutral-500">
                            <span>{item.label}</span>
                            <span>{item.jumlah} resp. ({pct}%)</span>
                          </div>
                          <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                            <div className="h-full bg-pink-600 rounded-full" style={{ width: `${Math.max(pct * 2, 8)}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white rounded-3xl p-6 border border-gray-200 space-y-3">
                  <h3 className="text-lg font-bold text-neutral-500">Akses Informasi Kegiatan PKK</h3>
                  {survei.akses_informasi.map(item => (
                    <div key={item.label} className="flex justify-between text-sm py-1.5 border-b border-gray-100 last:border-0">
                      <span className="text-neutral-400">{item.label}</span>
                      <strong className="text-neutral-500">{item.jumlah} responden</strong>
                    </div>
                  ))}
                </div>
                <div className="bg-white rounded-3xl p-6 border border-gray-200 space-y-3">
                  <h3 className="text-lg font-bold text-neutral-500">Profil Responden Survei</h3>
                  {survei.status_responden.map(item => (
                    <div key={item.label} className="flex justify-between text-sm py-1.5 border-b border-gray-100 last:border-0">
                      <span className="text-neutral-400">{item.label}</span>
                      <strong className="text-neutral-500">{item.jumlah} orang</strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
