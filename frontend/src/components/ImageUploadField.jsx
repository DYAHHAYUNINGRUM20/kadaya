import React, { useRef, useState } from 'react';
import { api, resolveMediaUrl } from '../services/api';
import { UploadCloud, Image as ImageIcon, Trash2, Loader2, AlertCircle } from 'lucide-react';

export default function ImageUploadField({
  value,
  onChange,
  label = 'Unggah Foto dari Komputer / HP',
  helperText = 'Format JPG, PNG, atau WEBP (maksimal 5 MB).',
  accentColor = 'blue'
}) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError('');
    if (file.size > 5 * 1024 * 1024) {
      setError('Ukuran foto melebihi 5 MB. Pilih foto yang lebih kecil.');
      e.target.value = '';
      return;
    }

    setUploading(true);
    try {
      const res = await api.uploadFoto(file);
      onChange(res.url);
    } catch (err) {
      setError(err.message || 'Gagal mengunggah foto dari perangkat.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const buttonTheme =
    accentColor === 'pink'
      ? 'bg-pink-600 hover:bg-pink-700 text-white'
      : 'bg-blue-600 hover:bg-blue-700 text-white';

  return (
    <div className="space-y-3">
      <label className="block text-xs font-bold text-neutral-400">
        {label}
      </label>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={handleFileChange}
        className="hidden"
      />

      {value ? (
        <div className="rounded-2xl border border-gray-200 bg-gray-50 p-3 space-y-3">
          <div className="relative rounded-xl overflow-hidden bg-white border border-gray-200 h-52 flex items-center justify-center">
            <img
              src={resolveMediaUrl(value)}
              alt="Pratinjau foto unggahan"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-neutral-400 truncate max-w-[240px]">
              Foto tersimpan: {value}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={uploading}
                onClick={() => inputRef.current?.click()}
                className="px-3.5 py-2 rounded-xl bg-white border border-gray-300 hover:bg-gray-100 text-neutral-500 text-xs font-bold flex items-center gap-1.5"
              >
                {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <UploadCloud className="w-3.5 h-3.5 text-blue-600" />}
                <span>{uploading ? 'Mengunggah...' : 'Ganti Foto'}</span>
              </button>
              <button
                type="button"
                disabled={uploading}
                onClick={() => onChange('')}
                className="px-3 py-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-bold flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Hapus</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div
          onClick={() => !uploading && inputRef.current?.click()}
          className="border-2 border-dashed border-gray-300 hover:border-blue-500 rounded-2xl p-6 bg-gray-50/70 hover:bg-blue-50/40 transition-colors cursor-pointer text-center space-y-3"
        >
          <div className="w-12 h-12 rounded-2xl bg-white border border-gray-200 text-blue-600 flex items-center justify-center mx-auto shadow-2xs">
            {uploading ? <Loader2 className="w-6 h-6 animate-spin" /> : <ImageIcon className="w-6 h-6" />}
          </div>
          <div className="space-y-1">
            <p className="text-sm font-bold text-neutral-500">
              {uploading ? 'Sedang mengunggah foto ke server...' : 'Klik untuk memilih foto dari komputer atau galeri HP'}
            </p>
            <p className="text-xs text-neutral-400">{helperText}</p>
          </div>
          <div>
            <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold shadow-2xs ${buttonTheme}`}>
              <UploadCloud className="w-4 h-4" />
              <span>{uploading ? 'Mengunggah...' : 'Pilih Foto dari Perangkat'}</span>
            </span>
          </div>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
