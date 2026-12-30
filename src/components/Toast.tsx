import React from 'react';
import { useSmartPark } from '../context/SmartParkContext';
import { Icon } from './Icon';

export const Toast: React.FC = () => {
  const { toast, dismissToast } = useSmartPark();

  if (!toast) return null;

  const toneClasses =
    toast.tone === 'success'
      ? 'bg-light-primary text-light-on-primary border-light-primary-container'
      : toast.tone === 'warning'
      ? 'bg-slot-reserved-bg text-on-slot-reserved-bg border-slot-reserved/40'
      : toast.tone === 'error'
      ? 'bg-light-error-container text-light-on-error-container border-light-error/40'
      : 'bg-light-inverse-surface text-light-inverse-on-surface border-transparent';

  const iconName =
    toast.tone === 'success'
      ? 'check_circle'
      : toast.tone === 'warning'
      ? 'warning'
      : toast.tone === 'error'
      ? 'error'
      : 'info';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-md pointer-events-none"
    >
      <div
        className={`pointer-events-auto rounded-md border px-4 py-3 shadow-lg flex items-center justify-between gap-3 ${toneClasses}`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <Icon name={iconName} size={18} />
          <span className="font-body text-body-md leading-snug">{toast.text}</span>
        </div>
        <button
          type="button"
          onClick={dismissToast}
          aria-label="Tutup notifikasi"
          className="w-7 h-7 rounded flex items-center justify-center opacity-80 hover:opacity-100 cursor-pointer shrink-0"
        >
          <Icon name="close" size={16} />
        </button>
      </div>
    </div>
  );
};
