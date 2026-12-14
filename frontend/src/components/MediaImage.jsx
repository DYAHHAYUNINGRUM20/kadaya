import React, { useState, useEffect } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import { resolveMediaUrl } from '../services/api';

export default function MediaImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackLabel = 'Dokumentasi PKK'
}) {
  const [failed, setFailed] = useState(false);
  const resolvedSrc = resolveMediaUrl(src);

  useEffect(() => {
    setFailed(false);
  }, [resolvedSrc]);

  if (!resolvedSrc || failed) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-blue-50 via-slate-100 to-pink-50 flex flex-col items-center justify-center p-4 text-center text-neutral-400">
        <div className="w-12 h-12 rounded-2xl bg-white/90 border border-gray-200 flex items-center justify-center mb-2 shadow-2xs">
          <ImageIcon className="w-6 h-6 text-blue-600" />
        </div>
        <span className="text-xs font-semibold text-neutral-400 line-clamp-1">{fallbackLabel}</span>
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      className={className}
      onError={() => setFailed(true)}
    />
  );
}
