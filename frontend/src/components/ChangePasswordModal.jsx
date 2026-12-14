import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { KeyRound, X, Eye, EyeOff, CheckCircle2, AlertCircle, ShieldAlert } from 'lucide-react';

export default function ChangePasswordModal({ isOpen, onClose }) {
  const { user, setUser } = useAuth();
  const wajibGanti = Boolean(user?.wajib_ganti_sandi);

  const [sandiLama, setSandiLama] = useState('');
  const [sandiBaru, setSandiBaru] = useState('');
  const [konfirmasiSandi, setKonfirmasiSandi] = useState('');
  const [showLama, setShowLama] = useState(false);
  const [showBaru, setShowBaru] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [suksesMsg, setSuksesMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      setSandiLama('');
      setSandiBaru('');
      setKonfirmasiSandi('');
      setErrorMsg('');
      setSuksesMsg('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuksesMsg('');

    if (!wajibGanti && !sandiLama) {
      setErrorMsg('Kata sandi lama wajib diisi.');
      return;
    }
    if (sandiBaru.length < 8) {
      setErrorMsg('Kata sandi baru minimal harus 8 karakter.');
      return;
    }
    if (sandiBaru !== konfirmasiSandi) {
      setErrorMsg('Konfirmasi kata sandi baru tidak cocok.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        sandi_baru: sandiBaru,
        konfirmasi_sandi: konfirmasiSandi,
        ...(wajibGanti ? {} : { sandi_lama: sandiLama })
      };
      const res = await api.ubahSandi(payload);
      setUser((prev) => (prev ? { ...prev, wajib_ganti_sandi: false } : prev));
      setSuksesMsg(res.pesan || 'Kata sandi berhasil diperbarui.');
      setTimeout(() => {
        onClose();
      }, 1200);
    } catch (err) {
      setErrorMsg(err.message || 'Gagal mengubah kata sandi.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-neutral-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-5 shadow-2xl border border-gray-100">
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <KeyRound className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-extrabold text-neutral-700">Ubah Kata Sandi</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-neutral-400 hover:text-neutral-700 p-1 rounded-lg"
            aria-label="Tutup modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {wajibGanti && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 text-xs text-amber-800 flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 flex-shrink-0 mt-0.5 text-amber-600" />
            <span>
              Anda sedang menggunakan kata sandi sementara. Silakan buat kata sandi pribadi baru minimal 8 karakter (tidak perlu memasukkan sandi lama).
            </span>
          </div>
        )}

        {errorMsg && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-3.5 text-xs text-red-700 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {suksesMsg && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 text-xs text-emerald-800 font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-600" />
            <span>{suksesMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!wajibGanti && (
            <div>
              <label className="block text-xs font-bold text-neutral-500 mb-1">
                Kata Sandi Lama *
              </label>
              <div className="relative">
                <input
                  type={showLama ? 'text' : 'password'}
                  required
                  value={sandiLama}
                  onChange={(e) => setSandiLama(e.target.value)}
                  placeholder="Masukkan kata sandi saat ini"
                  className="w-full px-4 py-2.5 pr-10 rounded-xl border border-gray-300 text-sm focus:border-blue-600 focus:outline-hidden"
                />
                <button
                  type="button"
                  onClick={() => setShowLama(!showLama)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
                  tabIndex={-1}
                >
                  {showLama ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-neutral-500 mb-1">
              Kata Sandi Baru (min. 8 karakter) *
            </label>
            <div className="relative">
              <input
                type={showBaru ? 'text' : 'password'}
                required
                minLength={8}
                value={sandiBaru}
                onChange={(e) => setSandiBaru(e.target.value)}
                placeholder="Minimal 8 karakter"
                className="w-full px-4 py-2.5 pr-10 rounded-xl border border-gray-300 text-sm focus:border-blue-600 focus:outline-hidden"
              />
              <button
                type="button"
                onClick={() => setShowBaru(!showBaru)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
                tabIndex={-1}
              >
                {showBaru ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-500 mb-1">
              Konfirmasi Kata Sandi Baru *
            </label>
            <input
              type={showBaru ? 'text' : 'password'}
              required
              minLength={8}
              value={konfirmasiSandi}
              onChange={(e) => setKonfirmasiSandi(e.target.value)}
              placeholder="Ulangi kata sandi baru"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:border-blue-600 focus:outline-hidden"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-gray-300 text-sm font-semibold text-neutral-500 hover:bg-gray-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-xs disabled:opacity-50"
            >
              {saving ? 'Menyimpan...' : 'Simpan Kata Sandi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
