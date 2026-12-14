import React from 'react';

export function Card({ children, className = '', padding = 'p-6', ...props }) {
  return (
    <div
      className={`bg-white rounded-3xl border border-gray-200 shadow-xs ${padding} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export default Card;
