import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import MediaImage from '../../components/MediaImage';
import ImageUploadField from '../../components/ImageUploadField';
import { Users, Plus, Edit, Trash2, X, AlertTriangle, MapPin, Award } from 'lucide-react';

export default function AdminPengurus() {
  const [pengurusList, setPengurusList] = useState([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [saving, setSaving] = useState(false);

  const [nama, setNama] = useState('');
  const [jabatan, setJabatan] = useState('');
  const [pokjaId, setPokjaId] = useState('');
  const [alamat, setAlamat] = useState('');
  const [periode, setPeriode] = useState('2024 - 2029');
  const [urutan, setUrutan] = useState(1);
  const [fotoUrl, setFotoUrl] = useState('');
  const [aktif, setAktif] = useState(true);

  const fetchPengurus = () => {
    setLoading(true);
    api.getAdminPengurus()
      .then(res => setPengurusList(res.data || []))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchPengurus();
  }, []);

  const openAddModal = () => {
    setEditingItem(null);
    setNama('');
    setJabatan('');
    setPokjaId('');
    setAlamat('');
    setPeriode('2024 - 2029');
    setUrutan(pengurusList.length + 1);
    setFotoUrl('');
    setAktif(true);
    setIsModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setNama(item.nama || '');
    setJabatan(item.jabatan || '');
    setPokjaId(item.pokja_id ? String(item.pokja_id) : '');
    setAlamat(item.alamat || '');
    setPeriode(item.periode || '2024 - 2029');
    setUrutan(item.urutan || 1);
    setFotoUrl(item.foto_url || '');
    setAktif(item.aktif !== false);
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!nama.trim() || !jabatan.trim()) {
      alert('Nama dan jabatan pengurus wajib diisi.');
      return;
    }

    setSaving(true);
    const payload = {
      nama: nama.trim(),
      jabatan: jabatan.trim(),
      pokja_id: pokjaId ? Number(pokjaId) : null,
      alamat: alamat.trim() || null,
      periode: periode.trim() || '2024 - 2029',
      urutan: Number(urutan) || 1,
      foto_url: fotoUrl || null,
      aktif
    };

    try {
      if (editingItem) {
        await api.ubahAdminPengurus(editingItem.id, payload);
      } else {
        await api.buatAdminPengurus(payload);
      }
      setIsModalOpen(false);
      fetchPengurus();
    } catch (err) {
      alert(err.message || 'Gagal menyimpan data pengurus.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!itemToDelete) return;
    try {
      await api.hapusAdminPengurus(itemToDelete.id);
      setItemToDelete(null);
      fetchPengurus();
    } catch (err) {
      alert(err.message || 'Gagal menghapus data pengurus.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-neutral-500 tracking-tight">
            Kelola Profil Pengurus PKK
          </h1>
          <p className="text-sm text-neutral-400">
            Data struktur pengurus dan anggota resmi PKK Kelurahan Kapasmadya Baru yang tampil di halaman publik Profil PKK.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="px-6 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md flex items-center gap-2 transition-colors flex-shrink-0"
        >
          <Plus className="w-5 h-5" />
          <span>Tambah Pengurus Baru</span>
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-gray-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="text-center py-16 text-neutral-400">Memuat data profil pengurus...</div>
        ) : pengurusList.length === 0 ? (
          <div className="text-center py-16 space-y-3 text-neutral-400">
            <Users className="w-12 h-12 mx-auto text-neutral-300" />
            <p>Belum ada data pengurus terdaftar.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-xs font-bold text-neutral-400 uppercase tracking-wider">
                  <th className="py-4 px-4 w-16 text-center">Urut</th>
                  <th className="py-4 px-6">Nama Pengurus</th>
                  <th className="py-4 px-6">Jabatan &amp; Bidang</th>
                  <th className="py-4 px-6">Alamat &amp; Periode</th>
                  <th className="py-4 px-6">Status</th>
                  <th className="py-4 px-6 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {pengurusList.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50/80 transition-colors">
                    <td className="py-4 px-4 text-center font-bold text-neutral-400">
                      #{p.urutan}
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-full overflow-hidden bg-blue-50 border border-gray-200 flex-shrink-0 flex items-center justify-center">
                          {p.foto_url ? (
                            <MediaImage src={p.foto_url} alt={p.nama} className="w-full h-full object-cover" />
                          ) : (
                            <Award className="w-5 h-5 text-blue-600" />
                          )}
                        </div>
                        <span className="font-bold text-neutral-700">{p.nama}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="font-semibold text-neutral-600">{p.jabatan}</div>
                      <span
                        className="inline-block mt-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full text-white"
                        style={{ backgroundColor: p.pokja_warna || '#2563EB' }}
                      >
                        {p.pokja_nama || 'Pengurus Inti'}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-xs text-neutral-500 space-y-1">
                      {p.alamat && (
                        <div className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-pink-600 flex-shrink-0" />
                          <span>{p.alamat}</span>
                        </div>
                      )}
                      <div className="text-neutral-400">Periode {p.periode || '2024 - 2029'}</div>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${
                        p.aktif !== false ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-neutral-500'
                      }`}>
                        {p.aktif !== false ? 'Aktif' : 'Arsip'}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(p)}
                          className="px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-neutral-600 font-bold text-xs flex items-center gap-1"
                        >
                          <Edit className="w-3.5 h-3.5" />
                          <span>Ubah</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setItemToDelete(p)}
                          className="p-1.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50"
                          title="Hapus Pengurus"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Tambah / Ubah Pengurus */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-neutral-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 space-y-5 shadow-2xl border border-gray-100 my-8">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-xl font-bold text-neutral-600">
                {editingItem ? 'Ubah Data Pengurus PKK' : 'Tambah Data Pengurus PKK'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-neutral-400 hover:text-neutral-600">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-neutral-500 mb-1">Nama Lengkap *</label>
                <input
                  type="text"
                  required
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  placeholder="Contoh: WORO RENIE TRISYANTI"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:border-blue-600 focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-neutral-500 mb-1">Jabatan *</label>
                  <input
                    type="text"
                    required
                    value={jabatan}
                    onChange={(e) => setJabatan(e.target.value)}
                    placeholder="Contoh: Ketua Pokja I / Sekretaris PKK"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:border-blue-600 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-neutral-500 mb-1">Kelompok / Pokja</label>
                  <select
                    value={pokjaId}
                    onChange={(e) => setPokjaId(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm bg-white"
                  >
                    <option value="">Pengurus Inti (Non-Pokja)</option>
                    <option value="1">Pokja I</option>
                    <option value="2">Pokja II</option>
                    <option value="3">Pokja III</option>
                    <option value="4">Pokja IV</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-500 mb-1">Alamat Domisili</label>
                <input
                  type="text"
                  value={alamat}
                  onChange={(e) => setAlamat(e.target.value)}
                  placeholder="Contoh: KAPAS BARU 7/26"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:border-blue-600 focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-neutral-500 mb-1">Periode Bakti</label>
                  <input
                    type="text"
                    value={periode}
                    onChange={(e) => setPeriode(e.target.value)}
                    placeholder="2024 - 2029"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-neutral-500 mb-1">Urutan Tampil</label>
                  <input
                    type="number"
                    min="1"
                    value={urutan}
                    onChange={(e) => setUrutan(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm"
                  />
                </div>
              </div>

              <ImageUploadField
                label="Foto Profil Pengurus (Opsional)"
                helperText="Foto akan ditampilkan di kartu jajaran pengurus pada halaman Profil PKK."
                value={fotoUrl}
                onChange={setFotoUrl}
                accentColor="blue"
              />

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="aktifPengurusCheck"
                  checked={aktif}
                  onChange={(e) => setAktif(e.target.checked)}
                  className="w-4 h-4 rounded text-emerald-600 border-gray-300"
                />
                <label htmlFor="aktifPengurusCheck" className="text-xs font-bold text-neutral-600 cursor-pointer">
                  Tampilkan di halaman publik Profil PKK (Aktif)
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-gray-300 text-sm font-semibold text-neutral-500"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-xs disabled:opacity-50"
                >
                  {saving ? 'Menyimpan...' : 'Simpan Pengurus'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Hapus */}
      {itemToDelete && (
        <div className="fixed inset-0 z-50 bg-neutral-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-6 shadow-2xl border border-gray-100 text-center">
            <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-neutral-600">Hapus Data Pengurus?</h3>
            <p className="text-sm text-neutral-500">
              Apakah Anda yakin ingin menghapus <strong>{itemToDelete.nama}</strong> ({itemToDelete.jabatan})?
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setItemToDelete(null)}
                className="px-5 py-2.5 rounded-xl border border-gray-300 text-sm font-semibold text-neutral-500"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="px-6 py-2.5 rounded-xl bg-red-600 text-white text-sm font-bold"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
