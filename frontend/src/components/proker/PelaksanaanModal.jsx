import React, { useState, useEffect } from 'react';
import { CalendarCheck, Plus, Edit, Trash2, MapPin, Users, CheckCircle2 } from 'lucide-react';
import { Modal, Button, Input, Textarea } from '../ui';
import { BULAN_LIST, formatShortDate } from './prokerConstants';
import { validatePelaksanaanForm, sanitizeInput } from '../../utils/validation';

export default function PelaksanaanModal({
  proker,
  initialMonth = null,
  onClose,
  onAddPelaksanaan,
  onUpdatePelaksanaan,
  onDeletePelaksanaan,
  onQuickToggleMonth,
  saving
}) {
  const [editingExecId, setEditingExecId] = useState(null);
  const [tanggal, setTanggal] = useState('');
  const [bulan, setBulan] = useState('');
  const [uraian, setUraian] = useState('');
  const [lokasi, setLokasi] = useState('');
  const [jumlahPeserta, setJumlahPeserta] = useState('');
  const [keterangan, setKeterangan] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const resetForm = (monthOverride = null) => {
    setEditingExecId(null);
    setErrorMsg('');
    if (monthOverride && proker) {
      const paddedMonth = String(monthOverride).padStart(2, '0');
      setTanggal(`${proker.tahun}-${paddedMonth}-01`);
      setBulan(String(monthOverride));
    } else {
      setTanggal('');
      setBulan('');
    }
    setUraian('');
    setLokasi('');
    setJumlahPeserta('');
    setKeterangan('');
  };

  useEffect(() => {
    if (proker) {
      resetForm(initialMonth);
    }
  }, [proker?.id, initialMonth]);

  if (!proker) return null;

  const daftarPelaksanaan = Array.isArray(proker.daftar_pelaksanaan) ? proker.daftar_pelaksanaan : [];
  const activeMonths = Array.isArray(proker.bulan_pelaksanaan) ? proker.bulan_pelaksanaan : [];

  const handleDateChange = (val) => {
    setTanggal(val);
    if (val) {
      const parts = val.split('-');
      if (parts.length === 3) {
        const monthNum = Number(parts[1]);
        if (monthNum >= 1 && monthNum <= 12) {
          setBulan(String(monthNum));
        }
      }
    }
  };

  const startEditEntry = (entry) => {
    setEditingExecId(entry.id);
    setErrorMsg('');
    setTanggal(entry.tanggal || '');
    setBulan(entry.bulan ? String(entry.bulan) : '');
    setUraian(entry.uraian || '');
    setLokasi(entry.lokasi || '');
    setJumlahPeserta(entry.jumlah_peserta !== null && entry.jumlah_peserta !== undefined ? String(entry.jumlah_peserta) : '');
    setKeterangan(entry.keterangan || '');
  };

  const handleSubmitEntry = async (e) => {
    e.preventDefault();
    const validationErr = validatePelaksanaanForm({ tanggal, bulan, uraian });
    if (validationErr) {
      setErrorMsg(validationErr);
      return;
    }

    const payload = {
      tanggal: tanggal || null,
      bulan: bulan ? Number(bulan) : null,
      uraian: sanitizeInput(uraian),
      lokasi: sanitizeInput(lokasi),
      jumlah_peserta: jumlahPeserta !== '' ? Math.max(0, Number(jumlahPeserta) || 0) : null,
      keterangan: sanitizeInput(keterangan)
    };

    if (editingExecId) {
      const ok = await onUpdatePelaksanaan(proker.id, editingExecId, payload);
      if (ok) resetForm(null);
    } else {
      const ok = await onAddPelaksanaan(proker.id, payload);
      if (ok) resetForm(null);
    }
  };

  return (
    <Modal
      isOpen={Boolean(proker)}
      onClose={onClose}
      subtitle={`Buku Pelaksanaan Tahun ${proker.tahun} • ${proker.pokja_nama || `Pokja ${proker.pokja_id}`}`}
      title={proker.kegiatan}
      size="lg"
    >
      <div className="space-y-6">
        {/* Ringkasan Bulan Aktif (Klik cepat untuk menandai bulan) */}
        <div className="bg-gray-50 rounded-2xl p-4 border border-gray-200 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-neutral-500">
              Matriks Bulan Terlaksana ({activeMonths.length} bulan ditandai):
            </span>
            <span className="text-[11px] text-neutral-400">Klik bulan untuk tandai cepat</span>
          </div>
          <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
            {BULAN_LIST.map((b) => {
              const checked = activeMonths.includes(b.num);
              return (
                <button
                  key={b.num}
                  type="button"
                  disabled={saving}
                  onClick={() => onQuickToggleMonth(proker, b.num)}
                  className={`py-1.5 rounded-lg text-[11px] font-bold border transition-colors ${
                    checked
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white text-neutral-400 border-gray-200 hover:bg-emerald-50 hover:text-emerald-700'
                  }`}
                >
                  {b.short}
                </button>
              );
            })}
          </div>
        </div>

        {/* Daftar Kegiatan Pelaksanaan yang Sudah Tersimpan */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-extrabold text-neutral-500 flex items-center gap-2">
              <CalendarCheck className="w-4 h-4 text-emerald-600" />
              <span>Daftar Kegiatan Pelaksanaan ({daftarPelaksanaan.length})</span>
            </h4>
          </div>

          {daftarPelaksanaan.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50/70 p-4 text-xs text-neutral-400 text-center">
              {proker.tanggal_pelaksanaan || proker.keterangan ? (
                <div className="space-y-1 text-left">
                  <span className="font-bold text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Catatan pelaksanaan sebelumnya:
                  </span>
                  <p className="text-neutral-500">
                    {proker.tanggal_pelaksanaan ? `${formatShortDate(proker.tanggal_pelaksanaan)} — ` : ''}
                    {proker.keterangan || 'Sudah terlaksana'}
                  </p>
                  <p className="text-[11px] text-neutral-400">
                    Tambahkan kegiatan pelaksanaan baru di form bawah (catatan lama akan tetap tersimpan otomatis).
                  </p>
                </div>
              ) : (
                'Belum ada rincian kegiatan pelaksanaan. Gunakan formulir di bawah untuk menambahkan pelaksanaan pertama.'
              )}
            </div>
          ) : (
            <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
              {daftarPelaksanaan.map((entry, idx) => {
                const bulanObj = BULAN_LIST.find((b) => b.num === Number(entry.bulan));
                return (
                  <div
                    key={entry.id}
                    className={`rounded-2xl border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      editingExecId === entry.id
                        ? 'border-blue-400 bg-blue-50/50'
                        : 'border-gray-200 bg-white'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                          #{idx + 1} &bull;{' '}
                          {entry.tanggal
                            ? formatShortDate(entry.tanggal)
                            : bulanObj
                              ? `Bulan ${bulanObj.full} ${proker.tahun}`
                              : `Tahun ${proker.tahun}`}
                        </span>
                        {entry.lokasi && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-neutral-400">
                            <MapPin className="w-3 h-3 text-pink-500" />
                            {entry.lokasi}
                          </span>
                        )}
                        {entry.jumlah_peserta != null && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-neutral-400">
                            <Users className="w-3 h-3 text-blue-500" />
                            {entry.jumlah_peserta} peserta
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-bold text-neutral-500">{entry.uraian}</p>
                      {entry.keterangan && <p className="text-xs text-neutral-400">{entry.keterangan}</p>}
                    </div>

                    <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
                      <button
                        type="button"
                        onClick={() => startEditEntry(entry)}
                        className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-neutral-500"
                        title="Ubah pelaksanaan ini"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => onDeletePelaksanaan(proker.id, entry.id)}
                        className="p-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50"
                        title="Hapus pelaksanaan ini"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Form Tambah / Edit Kegiatan Pelaksanaan */}
        <form onSubmit={handleSubmitEntry} className="bg-emerald-50/50 border border-emerald-200 rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-extrabold text-emerald-900 flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-emerald-600" />
              <span>
                {editingExecId
                  ? 'Ubah Catatan Pelaksanaan'
                  : `Tambah Kegiatan Pelaksanaan Baru (${proker.tahun})`}
              </span>
            </h4>
            {editingExecId && (
              <button
                type="button"
                onClick={() => resetForm(null)}
                className="text-xs font-bold text-blue-700 hover:underline"
              >
                Batal Edit
              </button>
            )}
          </div>

          {errorMsg && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2 text-xs font-semibold text-red-700">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Tanggal Pelaksanaan"
              type="date"
              value={tanggal}
              onChange={(e) => handleDateChange(e.target.value)}
            />
            <div className="space-y-1">
              <label className="block text-xs font-bold text-neutral-400">Bulan Pelaksanaan *</label>
              <select
                value={bulan}
                onChange={(e) => setBulan(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm bg-white text-neutral-500"
              >
                <option value="">-- Pilih Bulan --</option>
                {BULAN_LIST.map((b) => (
                  <option key={b.num} value={b.num}>
                    {b.num}. {b.full}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <Input
            label="Uraian Kegiatan Pelaksanaan *"
            type="text"
            required
            value={uraian}
            onChange={(e) => setUraian(e.target.value)}
            placeholder="Contoh: Sosialisasi PAAR Tahap II di Balai RW 03"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Lokasi (Opsional)"
              type="text"
              value={lokasi}
              onChange={(e) => setLokasi(e.target.value)}
              placeholder="Contoh: Balai RW 03"
            />
            <Input
              label="Jumlah Peserta (Opsional)"
              type="number"
              min="0"
              value={jumlahPeserta}
              onChange={(e) => setJumlahPeserta(e.target.value)}
              placeholder="0"
            />
          </div>

          <Textarea
            label="Keterangan / Hasil Pelaksanaan (Opsional)"
            rows={2}
            value={keterangan}
            onChange={(e) => setKeterangan(e.target.value)}
            placeholder="Catatan hasil kegiatan atau tindak lanjut"
          />

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <Button variant="outline" size="sm" onClick={onClose}>
              Tutup
            </Button>
            <Button type="submit" variant="success" size="sm" disabled={saving}>
              <Plus className="w-4 h-4" />
              <span>
                {saving
                  ? 'Menyimpan...'
                  : editingExecId
                    ? 'Simpan Perubahan Pelaksanaan'
                    : 'Tambah Pelaksanaan'}
              </span>
            </Button>
          </div>
        </form>
      </div>
    </Modal>
  );
}
