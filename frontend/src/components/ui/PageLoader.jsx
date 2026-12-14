import React from 'react';

export function PageLoader({ label = 'Memuat halaman KADAYA...' }) {
  return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3 px-4 text-neutral-400">
      <div className="w-10 h-10 rounded-full border-4 border-blue-600 border-t-transparent animate-spin" />
      <p className="text-sm font-semibold">{label}</p>
    </div>
  );
}

export default PageLoader;
