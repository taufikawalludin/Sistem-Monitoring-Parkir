import React from 'react';
import { useSmartPark } from '../../context/SmartParkContext';
import { DriverScreen } from '../../types';
import { Icon } from '../Icon';

interface DriverLayoutProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  onBack?: () => void;
  hideBottomNav?: boolean;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{
  id: DriverScreen;
  label: string;
  icon: string;
}> = [
  { id: 'beranda', label: 'Beranda', icon: 'home' },
  { id: 'peta', label: 'Peta', icon: 'grid_view' },
  { id: 'tiket', label: 'Tiket', icon: 'qr_code_2' },
  { id: 'akun', label: 'Akun', icon: 'person' },
];

export const DriverLayout: React.FC<DriverLayoutProps> = ({
  title,
  subtitle,
  showBack = false,
  onBack,
  hideBottomNav = false,
  children,
}) => {
  const {
    driverScreen,
    navigateDriver,
    setMode,
    settings,
    counts,
    activeTicket,
    driverProfile,
  } = useSmartPark();

  const resolvedSubtitle = subtitle ?? settings.buildingName;

  const isActive = (id: DriverScreen) => {
    if (id === 'tiket' && driverScreen === 'pembayaran') return true;
    if (id === 'peta' && driverScreen === 'reservasi') return true;
    return driverScreen === id;
  };

  return (
    <div className="min-h-screen flex bg-light-surface text-light-on-surface">
      {/* Desktop Emerald Sidebar Rail */}
      <aside className="hidden lg:flex w-64 min-h-screen bg-light-primary text-light-on-primary flex-col justify-between p-4 shrink-0 sticky top-0 h-screen">
        <div className="flex flex-col gap-6">
          <button
            type="button"
            onClick={() => navigateDriver('beranda')}
            className="flex items-center gap-3 px-2 py-1 text-left rounded hover:bg-light-primary-container/50 transition-colors cursor-pointer"
          >
            <div className="w-10 h-10 rounded bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
              <span className="font-headline text-headline-md leading-none">P</span>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-headline text-headline-sm text-light-on-primary leading-tight truncate">
                SmartPark
              </span>
              <span className="font-body text-label-sm text-light-on-primary-container truncate">
                {settings.buildingName}
              </span>
            </div>
          </button>

          <nav aria-label="Navigasi pengemudi" className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateDriver(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center justify-between px-3 py-2.5 rounded font-body text-label-lg transition-colors cursor-pointer ${
                    active
                      ? 'bg-light-secondary-container text-light-on-secondary-container'
                      : 'text-light-on-primary-container hover:bg-light-primary-container'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon name={item.icon} size={20} filled={active} />
                    <span className="whitespace-nowrap">{item.label}</span>
                  </span>
                  {item.id === 'tiket' && activeTicket && (
                    <span
                      className={`inline-flex items-center justify-center px-1.5 h-5 rounded-sm font-mono text-label-sm tabular-nums ${
                        active
                          ? 'bg-light-on-secondary-container/15 text-light-on-secondary-container'
                          : 'bg-light-secondary-container text-light-on-secondary-container'
                      }`}
                    >
                      {activeTicket.slotCode}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="border-t border-light-on-primary-container/20 pt-4">
            <button
              type="button"
              onClick={() => setMode('admin')}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded text-light-on-primary-container hover:bg-light-primary-container font-body text-label-md transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                <Icon name="monitoring" size={18} />
                <span className="whitespace-nowrap">Panel Admin IoT</span>
              </span>
              <Icon name="arrow_forward" size={16} />
            </button>
          </div>
        </div>

        <div className="rounded bg-light-primary-container/70 p-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center font-headline text-label-lg shrink-0">
            {(driverProfile.name || 'R').charAt(0).toUpperCase()}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-body text-label-md text-light-on-primary truncate">
              {driverProfile.isGuest ? 'Pengunjung' : driverProfile.name}
            </span>
            <span className="font-mono text-label-sm text-light-on-primary-container truncate tabular-nums">
              {driverProfile.plateNumber}
            </span>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className={`flex-1 flex flex-col min-w-0 ${hideBottomNav ? '' : 'pb-20 lg:pb-8'}`}>
        {/* Mobile & Contextual Top Header */}
        <header className="sticky top-0 z-20 bg-light-primary lg:bg-light-surface-container-lowest text-light-on-primary lg:text-light-on-surface border-b border-transparent lg:border-light-outline-variant px-4 lg:px-8 py-3 lg:py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            {showBack ? (
              <button
                type="button"
                onClick={onBack}
                aria-label="Kembali"
                className="w-10 h-10 -ml-1.5 rounded flex items-center justify-center hover:bg-light-primary-container lg:hover:bg-light-surface-container-low transition-colors cursor-pointer shrink-0"
              >
                <Icon name="arrow_back" size={22} />
              </button>
            ) : (
              <div className="w-9 h-9 lg:hidden rounded bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
                <span className="font-headline text-headline-sm leading-none">P</span>
              </div>
            )}
            <div className="flex flex-col min-w-0">
              <span className="font-headline text-headline-sm lg:text-headline-md leading-tight truncate">
                {title}
              </span>
              <span className="font-body text-label-sm lg:text-body-md text-light-on-primary-container lg:text-light-on-surface-variant truncate">
                {resolvedSubtitle}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline-flex items-center font-mono text-label-sm text-light-on-primary-container lg:text-light-on-surface-variant tabular-nums whitespace-nowrap">
              {counts.available}/{counts.total} kosong
            </span>
            <button
              type="button"
              onClick={() => setMode('admin')}
              className="lg:hidden inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-light-primary-container text-light-on-primary-container font-mono text-label-sm hover:bg-light-secondary-container hover:text-light-on-secondary-container transition-colors cursor-pointer whitespace-nowrap"
            >
              <Icon name="monitoring" size={14} />
              Admin
            </button>
            <div className="hidden lg:inline-flex items-center gap-1.5 font-mono text-label-sm text-slot-available tabular-nums whitespace-nowrap">
              <span className="w-2 h-2 rounded-full bg-slot-available" aria-hidden="true" />
              Live
            </div>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 w-full max-w-5xl mx-auto px-4 lg:px-8 pt-4 lg:pt-6 flex flex-col">
          {children}
        </main>
      </div>

      {/* Shared Mobile Bottom Navigation */}
      {!hideBottomNav && (
        <nav
          aria-label="Navigasi utama"
          className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-light-surface-container-lowest border-t border-light-outline-variant px-2 py-1.5 grid grid-cols-4 gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateDriver(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`relative min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded transition-colors cursor-pointer ${
                  active
                    ? 'bg-light-surface-variant text-light-primary'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
                }`}
              >
                <Icon name={item.icon} size={22} filled={active} />
                <span className="font-body text-label-sm leading-none whitespace-nowrap">
                  {item.label}
                </span>
                {item.id === 'tiket' && activeTicket && (
                  <span
                    className="absolute top-1.5 right-3 w-2 h-2 rounded-full bg-light-secondary-container"
                    aria-label="Ada tiket aktif"
                  />
                )}
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
};
