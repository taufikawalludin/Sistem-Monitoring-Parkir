import React, { useMemo, useState } from 'react';
import { useSmartPark } from '../../context/SmartParkContext';
import { AdminSection, formatWibTime } from '../../types';
import { Icon } from '../Icon';
import {
  LaporanView,
  ManajemenSlotView,
  PengaturanView,
  PerangkatView,
  TransaksiView,
} from './AdminSubViews';
import { MonitoringView } from './MonitoringView';

const MENU_ITEMS: Array<{
  id: AdminSection;
  label: string;
  icon: string;
}> = [
  { id: 'monitoring', label: 'Monitoring', icon: 'monitoring' },
  { id: 'manajemen-slot', label: 'Manajemen Slot', icon: 'local_parking' },
  { id: 'perangkat', label: 'Perangkat', icon: 'sensors' },
  { id: 'transaksi', label: 'Transaksi', icon: 'receipt_long' },
  { id: 'laporan', label: 'Laporan', icon: 'bar_chart' },
  { id: 'pengaturan', label: 'Pengaturan', icon: 'settings' },
];

const SECTION_TITLES: Record<AdminSection, { title: string; subtitle: string }> = {
  monitoring: {
    title: 'Monitoring Real-Time',
    subtitle: '3 Lantai · Sensor ESP32 MQTT',
  },
  'manajemen-slot': {
    title: 'Manajemen Slot',
    subtitle: 'Ubah status atau periksa rincian seluruh 60 slot parkir',
  },
  perangkat: {
    title: 'Perangkat & Sensor',
    subtitle: 'Pemantauan node ESP32 MQTT dan tiket teknisi aktif',
  },
  transaksi: {
    title: 'Transaksi Parkir',
    subtitle: 'Riwayat pembayaran QRIS, dompet digital, dan tunai',
  },
  laporan: {
    title: 'Laporan Okupansi',
    subtitle: 'Analisis kepadatan per lantai dan ringkasan pendapatan',
  },
  pengaturan: {
    title: 'Pengaturan Operasional',
    subtitle: 'Atur tarif per jam, batas waktu reservasi, dan simulasi',
  },
};

export const AdminDashboard: React.FC = () => {
  const {
    adminSection,
    setAdminSection,
    counts,
    settings,
    now,
    setMode,
    navigateDriver,
  } = useSmartPark();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const wibTime = useMemo(() => formatWibTime(new Date(now)), [now]);
  const headerInfo = SECTION_TITLES[adminSection];

  const handleSelectSection = (id: AdminSection) => {
    setAdminSection(id);
    setMobileMenuOpen(false);
  };

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between p-4">
      <div className="flex flex-col gap-6">
        {/* Brand Header */}
        <div className="flex items-center justify-between gap-2 px-2 py-1">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
              <span className="font-headline text-headline-md leading-none">P</span>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-headline text-headline-sm text-light-on-primary leading-tight truncate">
                SmartPark
              </span>
              <span className="font-body text-label-sm text-light-on-primary-container truncate">
                Panel Admin IoT
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Tutup menu"
            className="lg:hidden w-9 h-9 rounded flex items-center justify-center text-light-on-primary-container hover:bg-light-primary-container cursor-pointer"
          >
            <Icon name="close" size={20} />
          </button>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Menu Admin" className="flex flex-col gap-1.5">
          {MENU_ITEMS.map((item) => {
            const active = adminSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectSection(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded font-body text-label-lg transition-colors cursor-pointer ${
                  active
                    ? 'bg-light-secondary-container text-light-on-secondary-container'
                    : 'text-light-on-primary-container hover:bg-light-primary-container'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon name={item.icon} size={20} filled={active} />
                  <span className="whitespace-nowrap truncate">{item.label}</span>
                </span>
                {item.id === 'perangkat' && counts.offline > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-light-error text-light-on-error font-mono text-label-sm tabular-nums shrink-0">
                    {counts.offline}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-light-on-primary-container/20 pt-4">
          <button
            type="button"
            onClick={() => {
              setMode('driver');
              navigateDriver('beranda');
            }}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded text-light-on-primary-container hover:bg-light-primary-container font-body text-label-md transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2.5">
              <Icon name="smartphone" size={18} />
              <span className="whitespace-nowrap">Mode Pengemudi</span>
            </span>
            <Icon name="arrow_forward" size={16} />
          </button>
        </div>
      </div>

      {/* Operator Profile */}
      <div className="rounded bg-light-primary-container/70 p-3 flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center font-headline text-label-lg shrink-0">
          S
        </div>
        <div className="flex flex-col min-w-0">
          <span className="font-body text-label-md text-light-on-primary truncate">
            Sari Wijaya
          </span>
          <span className="font-body text-label-sm text-light-on-primary-container truncate">
            Admin Operasional
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-light-surface text-light-on-surface">
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:block w-60 bg-light-primary text-light-on-primary shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] bg-light-primary text-light-on-primary h-full z-10 shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Dashboard Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 bg-light-surface-container-lowest border-b border-light-outline-variant px-4 lg:px-6 py-3.5 lg:py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Buka menu admin"
              className="lg:hidden w-10 h-10 -ml-1 rounded flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low cursor-pointer shrink-0"
            >
              <Icon name="menu" size={22} />
            </button>
            <div className="min-w-0">
              <h1 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface truncate">
                {headerInfo.title}
              </h1>
              <p className="font-body text-label-sm lg:text-body-md text-light-on-surface-variant truncate">
                {settings.buildingName} · {headerInfo.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border whitespace-nowrap ${
                counts.offline > 0
                  ? 'bg-slot-available-bg text-on-slot-available-bg border-slot-available/20'
                  : 'bg-slot-available-bg text-on-slot-available-bg border-slot-available/30'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-slot-available" aria-hidden="true" />
              <span className="font-mono text-label-sm tabular-nums">
                {counts.activeSensors}/{counts.total} Sensor Aktif
              </span>
            </span>
            <span className="hidden sm:inline font-mono text-mono-sm text-light-on-surface-variant tabular-nums whitespace-nowrap">
              {wibTime}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6 flex flex-col gap-6">
          {adminSection === 'monitoring' && <MonitoringView />}
          {adminSection === 'manajemen-slot' && <ManajemenSlotView />}
          {adminSection === 'perangkat' && <PerangkatView />}
          {adminSection === 'transaksi' && <TransaksiView />}
          {adminSection === 'laporan' && <LaporanView />}
          {adminSection === 'pengaturan' && <PengaturanView />}
        </main>
      </div>
    </div>
  );
};
