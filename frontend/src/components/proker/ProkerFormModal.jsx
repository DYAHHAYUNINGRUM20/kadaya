import React, { useState, useEffect, useMemo } from 'react';
import { Modal, Button, Input, Textarea, Select } from '../ui';
import { BULAN_LIST, DEFAULT_BIDANG_BY_POKJA } from './prokerConstants';
import { validateProkerForm, sanitizeInput } from '../../utils/validation';

export default function ProkerFormModal({
  isOpen,
  onClose,
  onSave,
  editingItem,
  initialPreset,
  existingProkers = [],
  tahunList = [],
  isAdmin,
  userPokjaId,
  saving
}) {
  const [tahun, setTahun] = useState(new Date().getFullYear());
  const [pokjaId, setPokjaId] = useState(String(userPokjaId || 1));
  const [kodeBidang, setKodeBidang] = useState('I');
  const [namaBidang, setNamaBidang] = useState('');
  const [nomorUrut, setNomorUrut] = useState(1);
  const [kegiatan, setKegiatan] = useState('');
  const [sasaran, setSasaran] = useState('');
  const [sumberDana, setSumberDana] = useState('Swadaya');
  const [bulanPelaksanaan, setBulanPelaksanaan] = useState([]);
  const [statusPelaksanaan, setStatusPelaksanaan] = useState('belum_terlaksana');
  const [tanggalPelaksanaan, setTanggalPelaksanaan] = useState('');
  const [keterangan, setKeterangan] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');

    if (editingItem) {
      setTahun(editingItem.tahun);
      setPokjaId(String(editingItem.pokja_id));
      setKodeBidang(editingItem.kode_bidang || 'I');
      setNamaBidang(editingItem.nama_bidang || '');
      setNomorUrut(editingItem.nomor_urut || 1);
      setKegiatan(editingItem.kegiatan || '');
      setSasaran(editingItem.sasaran || '');
      setSumberDana(editingItem.sumber_dana || 'Swadaya');
      setBulanPelaksanaan(Array.isArray(editingItem.bulan_pelaksanaan) ? editingItem.bulan_pelaksanaan : []);
      setStatusPelaksanaan(editingItem.status_pelaksanaan || 'belum_terlaksana');
      setTanggalPelaksanaan(
        editingItem.tanggal_pelaksanaan ? String(editingItem.tanggal_pelaksanaan).split('T')[0] : ''
      );
      setKeterangan(editingItem.keterangan || '');
      return;
    }

    const presetTahun = initialPreset?.tahun || new Date().getFullYear();
    const presetPokja = String(initialPreset?.pokja_id || (isAdmin ? 1 : userPokjaId || 1));
    const defaultBidangList = DEFAULT_BIDANG_BY_POKJA[Number(presetPokja)] || DEFAULT_BIDANG_BY_POKJA[2];
    const presetKode = initialPreset?.kode_bidang || defaultBidangList[0].kode;
    const presetNama = initialPreset?.nama_bidang || defaultBidangList[0].nama;

    const matchingInBidang = existingProkers.filter(
      (p) =>
        Number(p.tahun) === Number(presetTahun) &&
        Number(p.pokja_id) === Number(presetPokja) &&
        String(p.kode_bidang).toUpperCase() === String(presetKode).toUpperCase()
    );
    const maxUrut = matchingInBidang.reduce((max, item) => Math.max(max, Number(item.nomor_urut) || 0), 0);

    setTahun(presetTahun);
    setPokjaId(presetPokja);
    setKodeBidang(presetKode);
    setNamaBidang(presetNama);
    setNomorUrut(initialPreset?.nomor_urut || maxUrut + 1);
    setKegiatan('');
    setSasaran('PKK RW 1-8 & masyarakat');
    setSumberDana('Swadaya');
    setBulanPelaksanaan([]);
    setStatusPelaksanaan('belum_terlaksana');
    setTanggalPelaksanaan('');
    setKeterangan('');
  }, [isOpen, editingItem, initialPreset, existingProkers, isAdmin, userPokjaId]);

  const bidangSuggestions = useMemo(() => {
    const map = new Map();
    const currentPokja = Number(pokjaId);

    existingProkers
      .filter((p) => Number(p.pokja_id) === currentPokja && Number(p.tahun) === Number(tahun))
      .forEach((p) => {
        const key = `${p.kode_bidang}::${p.nama_bidang}`;
        if (!map.has(key)) {
          map.set(key, { kode: p.kode_bidang, nama: p.nama_bidang });
        }
      });

    (DEFAULT_BIDANG_BY_POKJA[currentPokja] || []).forEach((b) => {
      const key = `${b.kode}::${b.nama}`;
      if (!map.has(key)) {
        map.set(key, b);
      }
    });

    return Array.from(map.values());
  }, [existingProkers, pokjaId, tahun]);

  const applyBidangChip = (bidang) => {
    setKodeBidang(bidang.kode);
    setNamaBidang(bidang.nama);
    if (!editingItem) {
      const matching = existingProkers.filter(
        (p) =>
          Number(p.tahun) === Number(tahun) &&
          Number(p.pokja_id) === Number(pokjaId) &&
          String(p.kode_bidang).toUpperCase() === String(bidang.kode).toUpperCase()
      );
      const maxUrut = matching.reduce((max, item) => Math.max(max, Number(item.nomor_urut) || 0), 0);
      setNomorUrut(maxUrut + 1);
    }
  };

  const toggleBulanForm = (m) => {
    setBulanPelaksanaan((prev) => {
      const next = prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m].sort((a, b) => a - b);
      setStatusPelaksanaan(next.length > 0 ? 'terlaksana' : 'belum_terlaksana');
      return next;
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationError = validateProkerForm({ tahun, namaBidang, kegiatan, sasaran });
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    onSave({
      tahun: Number(tahun),
      pokja_id: isAdmin ? Number(pokjaId) : Number(userPokjaId || pokjaId),
      kode_bidang: sanitizeInput(kodeBidang) || 'I',
      nama_bidang: sanitizeInput(namaBidang),
      nomor_urut: Number(nomorUrut) || 1,
      kegiatan: sanitizeInput(kegiatan),
      sasaran: sanitizeInput(sasaran),
      sumber_dana: sanitizeInput(sumberDana) || 'Swadaya',
      bulan_pelaksanaan: bulanPelaksanaan,
      status_pelaksanaan: statusPelaksanaan,
      tanggal_pelaksanaan: tanggalPelaksanaan || null,
      keterangan: sanitizeInput(keterangan)
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      subtitle="Buku Program Kerja PKK"
      title={editingItem ? 'Ubah Baris Program Kerja' : `Tambah Program Kerja Tahun ${tahun}`}
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMsg && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs font-semibold text-red-700">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1">
            <Input
              label="Tahun Buku *"
              type="number"
              min="2020"
              max="2100"
              required
              value={tahun}
              onChange={(e) => setTahun(e.target.value)}
            />
            {tahunList.length > 0 && (
              <div className="flex flex-wrap gap-1 pt-1">
                {tahunList.slice(0, 5).map((th) => (
                  <button
                    key={th}
                    type="button"
                    onClick={() => setTahun(th)}
                    className={`px-2 py-0.5 rounded-lg text-[11px] font-bold border ${
                      Number(tahun) === Number(th)
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-gray-50 text-neutral-400 border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    {th}
                  </button>
                ))}
              </div>
            )}
          </div>

          {isAdmin && (
            <Select label="Pokja *" value={pokjaId} onChange={(e) => setPokjaId(e.target.value)}>
              <option value="1">Pokja I</option>
              <option value="2">Pokja II</option>
              <option value="3">Pokja III</option>
              <option value="4">Pokja IV</option>
            </Select>
          )}

          <Input
            label="Nomor Urut *"
            type="number"
            min="1"
            required
            value={nomorUrut}
            onChange={(e) => setNomorUrut(e.target.value)}
          />
        </div>

        {/* Pilihan cepat Bidang yang sudah ada */}
        {bidangSuggestions.length > 0 && (
          <div className="bg-blue-50/70 rounded-2xl p-3 border border-blue-100 space-y-1.5">
            <span className="text-[11px] font-bold text-blue-800 block">
              Pilih Cepat Bidang Program (atau ketik bidang baru di bawah):
            </span>
            <div className="flex flex-wrap gap-1.5">
              {bidangSuggestions.map((b) => {
                const active =
                  String(kodeBidang).toUpperCase() === String(b.kode).toUpperCase() &&
                  namaBidang.trim() === b.nama;
                return (
                  <button
                    key={`${b.kode}-${b.nama}`}
                    type="button"
                    onClick={() => applyBidangChip(b)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors ${
                      active
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-neutral-500 border-blue-200 hover:bg-blue-100'
                    }`}
                  >
                    {b.kode}. {b.nama}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <Input
            label="Kode Bidang *"
            type="text"
            required
            value={kodeBidang}
            onChange={(e) => setKodeBidang(e.target.value)}
            placeholder="I / II / III"
          />
          <div className="sm:col-span-3">
            <Input
              label="Nama Bidang Program *"
              type="text"
              required
              value={namaBidang}
              onChange={(e) => setNamaBidang(e.target.value)}
              placeholder="Contoh: Program Pendidikan dan Keterampilan"
            />
          </div>
        </div>

        <Textarea
          label="Uraian Kegiatan Program Kerja *"
          rows={2}
          required
          value={kegiatan}
          onChange={(e) => setKegiatan(e.target.value)}
          placeholder="Contoh: Pendataan ulang PAUD, SPS (PPT) se-wilayah Kelurahan Kapasmadya"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Sasaran *"
            type="text"
            required
            value={sasaran}
            onChange={(e) => setSasaran(e.target.value)}
            placeholder="Contoh: PKK RW 1-8 & masyarakat"
          />
          <Input
            label="Sumber Dana *"
            type="text"
            required
            value={sumberDana}
            onChange={(e) => setSumberDana(e.target.value)}
            placeholder="Contoh: Swadaya / APBD"
          />
        </div>

        {/* Bulan Pelaksanaan */}
        <div className="bg-gray-50 rounded-2xl p-4 border border-gray-200 space-y-2.5">
          <label className="block text-xs font-bold text-neutral-500">
            Pelaksanaan Bulan (Opsional — dapat juga ditambah bertahap lewat tombol Pelaksanaan)
          </label>
          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
            {BULAN_LIST.map((b) => {
              const checked = bulanPelaksanaan.includes(b.num);
              return (
                <button
                  key={b.num}
                  type="button"
                  onClick={() => toggleBulanForm(b.num)}
                  className={`py-2 px-2 rounded-xl text-xs font-bold border transition-colors ${
                    checked
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white text-neutral-500 border-gray-300 hover:bg-gray-100'
                  }`}
                >
                  {b.num}. {b.short}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Status Pelaksanaan"
            value={statusPelaksanaan}
            onChange={(e) => setStatusPelaksanaan(e.target.value)}
          >
            <option value="belum_terlaksana">Belum Terlaksana</option>
            <option value="terlaksana">Sudah Terlaksana</option>
          </Select>
          <Input
            label="Tanggal Pelaksanaan Awal (Opsional)"
            type="date"
            value={tanggalPelaksanaan}
            onChange={(e) => setTanggalPelaksanaan(e.target.value)}
          />
        </div>

        <Input
          label="Keterangan (Opsional)"
          type="text"
          value={keterangan}
          onChange={(e) => setKeterangan(e.target.value)}
          placeholder="Contoh: Dijadwalkan per triwulan"
        />

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
          <Button variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" variant="primary" disabled={saving}>
            {saving ? 'Menyimpan...' : editingItem ? 'Simpan Perubahan' : 'Simpan Program Kerja'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
