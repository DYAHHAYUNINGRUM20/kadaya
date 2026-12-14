import React from 'react';

const TONES = {
  blue: 'bg-blue-100 text-blue-800',
  pink: 'bg-pink-100 text-pink-800',
  emerald: 'bg-emerald-100 text-emerald-800',
  amber: 'bg-amber-100 text-amber-800',
  red: 'bg-red-100 text-red-700',
  neutral: 'bg-gray-100 text-neutral-500'
};

export function Badge({ tone = 'blue', className = '', children }) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
        TONES[tone] || TONES.blue
      } ${className}`}
    >
      {children}
    </span>
  );
}

export default Badge;
