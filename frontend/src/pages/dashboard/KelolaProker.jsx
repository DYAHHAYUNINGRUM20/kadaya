
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';
import { Button, Card, Modal, Badge } from '../../components/ui';
import ProkerFormModal from '../../components/proker/ProkerFormModal';
import PelaksanaanModal from '../../components/proker/PelaksanaanModal';
import { BULAN_LIST, formatShortDate } from '../../components/proker/prokerConstants';
import {
  Plus, Edit, Trash2, CheckCircle2, Clock, Lock,
  Printer, Calendar, AlertTriangle, Search, Table2, LayoutGrid
} from 'lucide-react';

const PRINT_STYLES = `
@media print {
  @page {
    size: A4 landscape;
    margin: 10mm;
  }

  body {
    background: white !important;
  }

  body * {
    visibility: hidden !important;
  }

  .print-area,
  .print-area * {
    visibility: visible !important;
  }

  .print-area {
    position: absolute !important;
    top: 0 !important;
    left: 0 !important;
    width: 100% !important;
    max-width: none !important;
    margin: 0 !important;
    padding: 0 !important;
    border: none !important;
    border-radius: 0 !important;
    box-shadow: none !important;
    overflow: visible !important;
    background: white !important;
  }

  .print-area table {
    width: 100% !important;
    border-collapse: collapse !important;
    table-layout: auto !important;
    font-size: 8px !important;
  }

  .print-area th,
  .print-area td {
    border: 1px solid #333 !important;
    padding: 5px 3px !important;
    color: #111 !important;
    vertical-align: top !important;
  }

  .print-area thead {
    display: table-header-group;
  }

  .print-area tr {
    break-inside: avoid;
    page-break-inside: avoid;
  }

  .print-area th {
    background: #e5e7eb !important;
    color: #111 !important;
  }

  .print-area .print-hidden,
  .print-area button {
    display: none !important;
  }

  .print-area .print-title {
    display: block !important;
    text-align: center;
    margin-bottom: 12px;
    color: #111 !important;
  }
}
`;

export default function KelolaProker() {
  const { user, isAdmin } = useAuth();
  const { showToast } = useToast();

  const [prokerList, setProkerList] = useState([]);
  const [serverTahunList, setServerTahunList] = useState([2026, 2025]);
  const [customYears, setCustomYears] = useState([]);
  const [ringkasan, setRingkasan] = useState({
    total: 0,
    terlaksana: 0,
    belum_terlaksana: 0,
    persentase: 0
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [selectedTahun, setSelectedTahun] = useState(new Date().getFullYear());
  const [selectedPokja, setSelectedPokja] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('buku');

  const [isAddYearOpen, setIsAddYearOpen] = useState(false);
  const [newYearInput, setNewYearInput] = useState(
    String(new Date().getFullYear() + 1)
  );

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formPreset, setFormPreset] = useState(null);

  const [execState, setExecState] = useState({
    prokerId: null,
    initialMonth: null
  });

  const [itemToDelete, setItemToDelete] = useState(null);

  const tahunList = useMemo(() => {
    return [
      ...new Set([
        ...serverTahunList,
        ...customYears,
        Number(selectedTahun)
      ].filter(Boolean))
    ].sort((a, b) => b - a);
  }, [serverTahunList, customYears, selectedTahun]);

  const fetchProker = useCallback(async (tahunOverride) => {
    if (!user) return;

    setLoading(true);

    const targetYear = tahunOverride ?? selectedTahun;
    const params = { tahun: targetYear };

    if (isAdmin && selectedPokja) {
      params.pokja_id = selectedPokja;
    } else if (!isAdmin && user?.pokja_id) {
      params.pokja_id = user.pokja_id;
    }

    try {
      const res = await api.getProker(params);

      setProkerList(res.data || []);

      if (Array.isArray(res.tahun_tersedia) && res.tahun_tersedia.length > 0) {
        setServerTahunList(res.tahun_tersedia);
      }

      if (res.ringkasan) {
        setRingkasan(res.ringkasan);
      }
    } catch (err) {
      showToast(err.message || 'Gagal memuat buku program kerja.', 'error');
    } finally {
      setLoading(false);
    }
  }, [user, isAdmin, selectedTahun, selectedPokja, showToast]);

  useEffect(() => {
    if (user) fetchProker();
  }, [user, selectedTahun, selectedPokja, fetchProker]);

  const filteredList = useMemo(() => {
    let list = prokerList;

    if (statusFilter) {
      list = list.filter(item => item.status_pelaksanaan === statusFilter);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();

      list = list.filter(item =>
        (item.kegiatan || '').toLowerCase().includes(q) ||
        (item.sasaran || '').toLowerCase().includes(q) ||
        (item.nama_bidang || '').toLowerCase().includes(q) ||
        (item.keterangan || '').toLowerCase().includes(q)
      );
    }

    return list;
  }, [prokerList, statusFilter, searchQuery]);

  const groupedByBidang = useMemo(() => {
    const map = new Map();

    filteredList.forEach(item => {
      const key = `${item.pokja_id}::${item.kode_bidang}::${item.nama_bidang}`;

      if (!map.has(key)) {
        map.set(key, {
          pokja_id: item.pokja_id,
          pokja_nama: item.pokja_nama || `Pokja ${item.pokja_id}`,
          pokja_warna: item.pokja_warna || '#2563EB',
          kode_bidang: item.kode_bidang,
          nama_bidang: item.nama_bidang,
          items: []
        });
      }

      map.get(key).items.push(item);
    });

    return Array.from(map.values());
  }, [filteredList]);

  const activeExecProker = useMemo(() => {
    if (!execState.prokerId) return null;
    return prokerList.find(p => p.id === execState.prokerId) || null;
  }, [execState.prokerId, prokerList]);

  const openAddModal = (preset = {}) => {
    setEditingItem(null);

    setFormPreset({
      tahun: preset.tahun || selectedTahun,
      pokja_id: preset.pokja_id || (isAdmin ? selectedPokja || 1 : user?.pokja_id || 1),
      kode_bidang: preset.kode_bidang,
      nama_bidang: preset.nama_bidang
    });

    setIsFormOpen(true);
  };

  const openEditModal = item => {
    setEditingItem(item);
    setFormPreset(null);
    setIsFormOpen(true);
  };

  const handleSaveProker = async payload => {
    setSaving(true);

    try {
      if (editingItem) {
        await api.ubahProker(editingItem.id, payload);
        showToast('Program kerja berhasil diperbarui.');
      } else {
        await api.buatProker(payload);
        showToast(`Program kerja berhasil ditambahkan ke Tahun ${payload.tahun}.`);
      }

      if (statusFilter && statusFilter !== payload.status_pelaksanaan) {
        setStatusFilter('');
      }

      setIsFormOpen(false);

      setCustomYears(prev =>
        prev.includes(payload.tahun) ? prev : [...prev, payload.tahun]
      );

      if (Number(selectedTahun) !== Number(payload.tahun)) {
        setSelectedTahun(Number(payload.tahun));
      } else {
        await fetchProker(Number(payload.tahun));
      }
    } catch (err) {
      showToast(err.message || 'Gagal menyimpan program kerja.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmAddYear = e => {
    e.preventDefault();

    const yr = Number(newYearInput);

    if (!Number.isInteger(yr) || yr < 2020 || yr > 2100) {
      showToast('Masukkan tahun yang valid antara 2020 hingga 2100.', 'error');
      return;
    }

    setCustomYears(prev => prev.includes(yr) ? prev : [...prev, yr]);
    setSelectedTahun(yr);
    setIsAddYearOpen(false);

    showToast(`Membuka Buku Program Kerja Tahun ${yr}. Silakan tambahkan proker.`);
  };

  const handleAddPelaksanaan = async (prokerId, payload) => {
    setSaving(true);

    try {
      const res = await api.tambahPelaksanaanProker(prokerId, payload);

      setProkerList(prev =>
        prev.map(p => p.id === prokerId ? { ...p, ...res.data } : p)
      );

      showToast('Kegiatan pelaksanaan berhasil ditambahkan.');
      await fetchProker();

      return true;
    } catch (err) {
      showToast(err.message || 'Gagal menambahkan kegiatan pelaksanaan.', 'error');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleUpdatePelaksanaan = async (prokerId, execId, payload) => {
    setSaving(true);

    try {
      const res = await api.ubahPelaksanaanProker(prokerId, execId, payload);

      setProkerList(prev =>
        prev.map(p => p.id === prokerId ? { ...p, ...res.data } : p)
      );

      showToast('Catatan pelaksanaan berhasil diperbarui.');
      await fetchProker();

      return true;
    } catch (err) {
      showToast(err.message || 'Gagal memperbarui pelaksanaan.', 'error');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePelaksanaan = async (prokerId, execId) => {
    setSaving(true);

    try {
      const res = await api.hapusPelaksanaanProker(prokerId, execId);

      setProkerList(prev =>
        prev.map(p => p.id === prokerId ? { ...p, ...res.data } : p)
      );

      showToast('Catatan pelaksanaan berhasil dihapus.');
      await fetchProker();
    } catch (err) {
      showToast(err.message || 'Gagal menghapus pelaksanaan.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickToggleMonth = async (proker, monthNum) => {
    const currentMonths = Array.isArray(proker.bulan_pelaksanaan)
      ? proker.bulan_pelaksanaan
      : [];

    const nextMonths = currentMonths.includes(monthNum)
      ? currentMonths.filter(m => m !== monthNum)
      : [...currentMonths, monthNum].sort((a, b) => a - b);

    setSaving(true);

    try {
      const res = await api.ubahProker(proker.id, {
        bulan_pelaksanaan: nextMonths,
        status_pelaksanaan: nextMonths.length > 0 ? 'terlaksana' : 'belum_terlaksana'
      });

      setProkerList(prev =>
        prev.map(p => p.id === proker.id ? { ...p, ...res.data } : p)
      );

      await fetchProker();
    } catch (err) {
      showToast(err.message || 'Gagal memperbarui bulan pelaksanaan.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProker = async () => {
    if (!itemToDelete) return;

    setSaving(true);

    try {
      await api.hapusProker(itemToDelete.id);

      setItemToDelete(null);
      showToast('Program kerja berhasil dihapus.');
      await fetchProker();
    } catch (err) {
      showToast(err.message || 'Gagal menghapus program kerja.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const capaianRealisasi = Math.min(
    100,
    Math.max(0, Number(ringkasan.persentase) || 0)
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <style>{PRINT_STYLES}</style>

      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-100 text-indigo-800 text-xs font-bold mb-2">
            <Lock className="w-3.5 h-3.5" />
            <span>Khusus Pengurus PKK &bull; Buku Program Kerja &amp; Pelaksanaan</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold text-neutral-500 tracking-tight">
            Kelola Program Kerja &amp; Pelaksanaan
          </h1>

          <p className="text-sm text-neutral-400">
            Susun beberapa program kerja dan catat beberapa kegiatan pelaksanaan pada setiap tahun buku secara privat untuk Ibu PKK.
          </p>
        </div>

        <Button variant="outline" size="lg" onClick={() => window.print()}>
          <Printer className="w-4 h-4 text-blue-600" />
          <span>Cetak Buku</span>
        </Button>
      </div>

      {/* RINGKASAN */}
      <div className="print:hidden grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <button type="button" onClick={() => setStatusFilter('')} className="text-left rounded-3xl p-6 border bg-white">
          <span className="text-xs font-bold text-neutral-500 uppercase">Total Proker ({selectedTahun})</span>
          <div className="text-3xl font-extrabold text-neutral-800 mt-1">{ringkasan.total}</div>
          <p className="text-xs text-neutral-500 mt-1">Agenda dalam buku program kerja</p>
        </button>

        <button type="button" onClick={() => setStatusFilter('terlaksana')} className="text-left rounded-3xl p-6 border bg-emerald-50/70">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-800 uppercase">Sudah Terlaksana</span>
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="text-3xl font-extrabold text-emerald-800 mt-1">{ringkasan.terlaksana}</div>
          <p className="text-xs text-emerald-800 mt-1">Program kerja telah dikerjakan</p>
        </button>

        <button type="button" onClick={() => setStatusFilter('belum_terlaksana')} className="text-left rounded-3xl p-6 border bg-amber-50/70">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-800 uppercase">Belum Terlaksana</span>
            <Clock className="w-5 h-5 text-amber-600" />
          </div>
          <div className="text-3xl font-extrabold text-amber-900 mt-1">{ringkasan.belum_terlaksana}</div>
          <p className="text-xs text-amber-800 mt-1">Menunggu jadwal pelaksanaan</p>
        </button>

        <div className="rounded-3xl p-6 border bg-white">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-blue-800 uppercase">Capaian Realisasi</span>
            <Calendar className="w-5 h-5 text-blue-600" />
          </div>
          <div className="text-3xl font-extrabold text-blue-700 mt-1">{capaianRealisasi}%</div>
          <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden mt-2">
            <div className="h-full bg-blue-600 rounded-full" style={{ width: `${capaianRealisasi}%` }} />
          </div>
        </div>
      </div>

      {/* FILTER */}
      <Card className="print:hidden space-y-4" padding="p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-neutral-400 uppercase mr-1">Tahun Buku:</span>

            {tahunList.map(th => (
              <button key={th} type="button" onClick={() => setSelectedTahun(th)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold ${Number(selectedTahun) === Number(th) ? 'bg-blue-600 text-white' : 'bg-gray-100 text-neutral-500'}`}>
                Tahun {th}
              </button>
            ))}

            {!isAddYearOpen ? (
              <button type="button" onClick={() => {
                setNewYearInput(String(Math.max(...tahunList, new Date().getFullYear()) + 1));
                setIsAddYearOpen(true);
              }} className="px-3.5 py-2 rounded-xl border border-dashed border-blue-400 text-blue-700 text-xs font-bold flex items-center gap-1">
                <Plus className="w-3.5 h-3.5" />
                Pilih / Tambah Tahun
              </button>
            ) : (
              <form onSubmit={handleConfirmAddYear} className="flex items-center gap-1.5">
                <input type="number" min="2020" max="2100" value={newYearInput}
                  onChange={e => setNewYearInput(e.target.value)}
                  className="w-24 px-3 py-1.5 rounded-xl border border-blue-400 text-xs font-bold" />
                <Button type="submit" size="sm" variant="primary">Buka</Button>
                <Button type="button" size="sm" variant="outline" onClick={() => setIsAddYearOpen(false)}>Batal</Button>
              </form>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-neutral-300 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                placeholder="Cari kegiatan atau bidang..."
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-300 text-sm" />
            </div>

            {isAdmin && (
              <select value={selectedPokja} onChange={e => setSelectedPokja(e.target.value)}
                className="px-4 py-2 rounded-xl border border-gray-300 text-sm bg-white">
                <option value="">Semua Pokja (I - IV)</option>
                <option value="1">Pokja I</option>
                <option value="2">Pokja II</option>
                <option value="3">Pokja III</option>
                <option value="4">Pokja IV</option>
              </select>
            )}

            <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl">
              <button type="button" onClick={() => setViewMode('buku')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 ${viewMode === 'buku' ? 'bg-white text-blue-700' : 'text-neutral-500'}`}>
                <Table2 className="w-4 h-4" /> Buku
              </button>
              <button type="button" onClick={() => setViewMode('kartu')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 ${viewMode === 'kartu' ? 'bg-white text-blue-700' : 'text-neutral-500'}`}>
                <LayoutGrid className="w-4 h-4" /> Kartu
              </button>
            </div>
          </div>
        </div>
      </Card>

      {/* AREA CETAK */}
      <div className={`bg-white rounded-3xl border border-gray-200 shadow-xs overflow-hidden ${viewMode === 'buku' ? 'print-area' : 'print:hidden'}`}>
        <div className="print-title hidden">
          <h2 style={{ fontSize: '16px', fontWeight: 'bold' }}>
            BUKU PROGRAM KERJA DAN PELAKSANAAN PKK
          </h2>
          <p style={{ fontSize: '12px' }}>TAHUN {selectedTahun}</p>
          {isAdmin && selectedPokja && (
            <p style={{ fontSize: '11px' }}>Pokja {selectedPokja}</p>
          )}
        </div>

        {loading ? (
          <div className="text-center py-16 text-neutral-400 print:hidden">
            Memuat buku program kerja tahun {selectedTahun}...
          </div>
        ) : filteredList.length === 0 ? (
          <div className="text-center py-16 px-6 space-y-3 print:hidden">
            <Calendar className="w-12 h-12 text-neutral-300 mx-auto" />
            <h3 className="text-lg font-bold text-neutral-500">
              Belum Ada Program Kerja untuk Tahun {selectedTahun}
            </h3>
            <p className="text-xs text-neutral-400">
              Silakan tambahkan program kerja terlebih dahulu.
            </p>
            <Button variant="primary" size="sm" onClick={() => openAddModal({ tahun: selectedTahun })}>
              <Plus className="w-4 h-4" /> Tambah Program Kerja
            </Button>
          </div>
        ) : viewMode === 'buku' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-gray-100 text-neutral-700 font-extrabold uppercase text-[11px]">
                  <th rowSpan={2} className="py-3 px-2 text-center">No</th>
                  <th rowSpan={2} className="py-3 px-3 min-w-[180px]">Kegiatan</th>
                  <th rowSpan={2} className="py-3 px-3 min-w-[110px]">Sasaran</th>
                  <th rowSpan={2} className="py-3 px-2 min-w-[85px]">Sumber Dana</th>
                  <th colSpan={12} className="py-2 px-1 text-center">Pelaksanaan Bulan</th>
                  <th rowSpan={2} className="py-3 px-3 min-w-[180px]">Status &amp; Daftar Pelaksanaan</th>
                  <th rowSpan={2} className="print-hidden py-3 px-3 text-right">Aksi</th>
                </tr>
                <tr className="bg-gray-50 text-neutral-700 font-bold text-[11px]">
                  {BULAN_LIST.map(b => (
                    <th key={b.num} className="py-1.5 px-1 text-center" title={b.full}>{b.num}</th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {groupedByBidang.map((grp, idx) => (
                  <React.Fragment key={`${grp.pokja_id}-${grp.kode_bidang}-${idx}`}>
                    <tr className="bg-blue-50 border-b font-extrabold text-neutral-700">
                      <td className="py-2 px-2 text-center">{grp.kode_bidang}</td>
                      <td colSpan={17} className="py-2 px-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            {isAdmin && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full text-white print:hidden"
                                style={{ backgroundColor: grp.pokja_warna }}>
                                {grp.pokja_nama}
                              </span>
                            )}
                            <span>{grp.nama_bidang}</span>
                          </div>

                          <button type="button" className="print-hidden inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border text-blue-700 text-[11px] font-bold"
                            onClick={() => openAddModal({
                              tahun: selectedTahun,
                              pokja_id: grp.pokja_id,
                              kode_bidang: grp.kode_bidang,
                              nama_bidang: grp.nama_bidang
                            })}>
                            <Plus className="w-3.5 h-3.5" /> Tambah Proker
                          </button>
                        </div>
                      </td>
                    </tr>

                    {grp.items.map(item => {
                      const daftarExec = Array.isArray(item.daftar_pelaksanaan) ? item.daftar_pelaksanaan : [];

                      return (
                        <tr key={item.id} className="border-b align-top">
                          <td className="py-2 px-2 text-center">{item.nomor_urut}</td>
                          <td className="py-2 px-3 font-semibold">{item.kegiatan}</td>
                          <td className="py-2 px-3">{item.sasaran}</td>
                          <td className="py-2 px-2">{item.sumber_dana}</td>

                          {BULAN_LIST.map(b => {
                            const active = Array.isArray(item.bulan_pelaksanaan) && item.bulan_pelaksanaan.includes(b.num);

                            return (
                              <td key={b.num}
                                onClick={() => setExecState({ prokerId: item.id, initialMonth: b.num })}
                                title={`Kelola pelaksanaan bulan ${b.full}`}
                                className={`py-2 px-1 text-center font-bold cursor-pointer ${active ? 'bg-emerald-50 text-emerald-700' : 'text-gray-300'}`}>
                                {active ? '✓' : ''}
                              </td>
                            );
                          })}

                          <td className="py-2 px-3">
                            <div className="flex flex-wrap items-center gap-1">
                              <Badge tone={item.status_pelaksanaan === 'terlaksana' ? 'emerald' : 'amber'}>
                                {item.status_pelaksanaan === 'terlaksana' ? 'Sudah Dikerjakan' : 'Belum Dikerjakan'}
                              </Badge>
                            </div>

                            {daftarExec.length > 0 ? (
                              <ul className="mt-1 space-y-1">
                                {daftarExec.map(ex => (
                                  <li key={ex.id} className="text-[10px] leading-snug">
                                    <strong>{ex.tanggal ? formatShortDate(ex.tanggal) : `Bln ${ex.bulan}`}</strong>
                                    {' — '}{ex.uraian}
                                  </li>
                                ))}
                              </ul>
                            ) : item.keterangan ? (
                              <p className="text-[10px] mt-1">{item.keterangan}</p>
                            ) : null}
                          </td>

                          <td className="print-hidden py-2 px-3 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <button type="button" onClick={() => openEditModal(item)} className="p-1.5 rounded-lg bg-gray-100">
                                <Edit className="w-4 h-4" />
                              </button>
                              <button type="button" onClick={() => setItemToDelete(item)} className="p-1.5 rounded-lg border border-red-200 text-red-600">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </React.Fragment>
                ))}
              </tbody>
            </table>

            <div className="print:hidden px-6 py-4 bg-gray-50 border-t">
              <Button variant="primary" size="sm" onClick={() => openAddModal({ tahun: selectedTahun })}>
                <Plus className="w-4 h-4" /> Tambah Proker Baru di Tahun {selectedTahun}
              </Button>
            </div>
          </div>
        ) : (
          <div className="print:hidden p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredList.map(item => {
                const daftarExec = Array.isArray(item.daftar_pelaksanaan) ? item.daftar_pelaksanaan : [];

                return (
                  <Card key={item.id} className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-neutral-400">
                        {item.pokja_nama || `Pokja ${item.pokja_id}`} • {item.kode_bidang}.{item.nomor_urut} • {item.tahun}
                      </span>
                      <Badge tone={item.status_pelaksanaan === 'terlaksana' ? 'emerald' : 'amber'}>
                        {item.status_pelaksanaan === 'terlaksana' ? 'Sudah Dikerjakan' : 'Belum Dikerjakan'}
                      </Badge>
                    </div>

                    <div>
                      <span className="text-xs font-bold text-blue-600 uppercase">{item.nama_bidang}</span>
                      <h3 className="font-extrabold text-neutral-700 text-lg">{item.kegiatan}</h3>
                      <p className="text-xs text-neutral-500">
                        Sasaran: <strong>{item.sasaran}</strong> • Dana: <strong>{item.sumber_dana}</strong>
                      </p>
                    </div>

                    <div className="grid grid-cols-6 gap-1">
                      {BULAN_LIST.map(b => {
                        const active = Array.isArray(item.bulan_pelaksanaan) && item.bulan_pelaksanaan.includes(b.num);

                        return (
                          <button key={b.num} type="button"
                            onClick={() => setExecState({ prokerId: item.id, initialMonth: b.num })}
                            className={`py-1 rounded-lg text-[11px] font-bold border ${active ? 'bg-emerald-600 text-white' : 'bg-gray-50 text-neutral-400'}`}>
                            {b.short}
                          </button>
                        );
                      })}
                    </div>

                    {daftarExec.map(ex => (
                      <p key={ex.id} className="text-xs text-neutral-500">
                        {ex.tanggal ? formatShortDate(ex.tanggal) : `Bulan ${ex.bulan}`}: {ex.uraian}
                      </p>
                    ))}

                    <div className="flex items-center justify-end gap-2 pt-2 border-t">
                      <Button size="sm" variant="outline" onClick={() => openEditModal(item)}>
                        <Edit className="w-3.5 h-3.5" /> Ubah
                      </Button>
                      <Button size="sm" variant="danger" onClick={() => setItemToDelete(item)}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* MODAL TAMBAH / EDIT */}
      <ProkerFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSave={handleSaveProker}
        editingItem={editingItem}
        initialPreset={formPreset}
        existingProkers={prokerList}
        tahunList={tahunList}
        isAdmin={isAdmin}
        userPokjaId={user?.pokja_id}
        saving={saving}
      />

      {/* MODAL PELAKSANAAN */}
      <PelaksanaanModal
        proker={activeExecProker}
        initialMonth={execState.initialMonth}
        onClose={() => setExecState({ prokerId: null, initialMonth: null })}
        onAddPelaksanaan={handleAddPelaksanaan}
        onUpdatePelaksanaan={handleUpdatePelaksanaan}
        onDeletePelaksanaan={handleDeletePelaksanaan}
        onQuickToggleMonth={handleQuickToggleMonth}
        saving={saving}
      />

      {/* MODAL HAPUS */}
      <Modal
        isOpen={Boolean(itemToDelete)}
        onClose={() => setItemToDelete(null)}
        title="Hapus Program Kerja?"
        size="sm"
      >
        <div className="text-center space-y-5">
          <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-6 h-6" />
          </div>

          <p className="text-sm text-neutral-500">
            Apakah Anda yakin ingin menghapus <strong>"{itemToDelete?.kegiatan}"</strong> beserta seluruh catatan pelaksanaannya?
          </p>

          <div className="flex items-center justify-center gap-3">
            <Button variant="outline" onClick={() => setItemToDelete(null)}>Batal</Button>
            <Button variant="danger" disabled={saving} onClick={handleDeleteProker}>
              {saving ? 'Menghapus...' : 'Ya, Hapus'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
