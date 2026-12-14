import React, { useEffect } from 'react';
import { X } from 'lucide-react';

const MAX_WIDTHS = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl'
};

export function Modal({ isOpen, onClose, title, subtitle, size = 'lg', children }) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-neutral-500/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`bg-white rounded-3xl ${MAX_WIDTHS[size] || MAX_WIDTHS.lg} w-full p-6 sm:p-8 space-y-5 shadow-2xl border border-gray-100 my-8 max-h-[90vh] overflow-y-auto`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-gray-100 pb-3">
          <div>
            {subtitle && <span className="text-xs font-bold text-blue-700 uppercase block">{subtitle}</span>}
            <h3 className="text-xl font-bold text-neutral-500 leading-snug">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-neutral-300 hover:text-neutral-500 p-1 rounded-lg"
            aria-label="Tutup dialog"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export default Modal;
