import React from 'react';

const baseFieldClass =
  'w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm text-neutral-500 bg-white focus:border-blue-600 focus:outline-hidden transition-colors disabled:bg-gray-100 disabled:cursor-not-allowed';

export function Input({ label, error, helper, className = '', id, ...props }) {
  const inputId = id || props.name;
  return (
    <div className="space-y-1">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-bold text-neutral-400">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={`${baseFieldClass} ${error ? 'border-red-400 focus:border-red-600' : ''} ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-red-600 font-medium">{error}</p>}
      {!error && helper && <p className="text-[11px] text-neutral-400">{helper}</p>}
    </div>
  );
}

export function Textarea({ label, error, helper, className = '', id, rows = 3, ...props }) {
  const inputId = id || props.name;
  return (
    <div className="space-y-1">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-bold text-neutral-400">
          {label}
        </label>
      )}
      <textarea
        id={inputId}
        rows={rows}
        className={`${baseFieldClass} ${error ? 'border-red-400 focus:border-red-600' : ''} ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-red-600 font-medium">{error}</p>}
      {!error && helper && <p className="text-[11px] text-neutral-400">{helper}</p>}
    </div>
  );
}

export function Select({ label, error, helper, className = '', id, children, ...props }) {
  const inputId = id || props.name;
  return (
    <div className="space-y-1">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-bold text-neutral-400">
          {label}
        </label>
      )}
      <select
        id={inputId}
        className={`${baseFieldClass} ${error ? 'border-red-400 focus:border-red-600' : ''} ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && <p className="text-xs text-red-600 font-medium">{error}</p>}
      {!error && helper && <p className="text-[11px] text-neutral-400">{helper}</p>}
    </div>
  );
}
