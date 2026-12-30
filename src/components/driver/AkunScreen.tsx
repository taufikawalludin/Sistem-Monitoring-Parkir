import React, { useState } from 'react';
import { useSmartPark } from '../../context/SmartParkContext';
import { formatRupiah } from '../../types';
import { Icon } from '../Icon';
import { DriverLayout } from './DriverLayout';

export const AkunScreen: React.FC = () => {
  const {
    driverProfile,
    updateDriverProfile,
    transactions,
    setMode,
    logoutDriver,
    navigateDriver,
  } = useSmartPark();

  const [name, setName] = useState(driverProfile.name);
  const [plate, setPlate] = useState(driverProfile.plateNumber);
  const [editing, setEditing] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateDriverProfile({
      name: name.trim() || driverProfile.name,
      plateNumber: plate.trim().toUpperCase() || driverProfile.plateNumber,
    });
    setEditing(false);
  };

  return (
    <DriverLayout title="Akun Saya">
      <div className="max-w-3xl flex flex-col gap-5">
        {/* Profile Header Card */}
        <section className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-14 h-14 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-headline text-headline-md shrink-0">
              {(driverProfile.name || 'R').charAt(0).toUpperCase()}
            </div>
            <div className="flex flex-col min-w-0">
              <h1 className="font-headline text-headline-md text-light-on-surface truncate">
                {driverProfile.isGuest ? 'Pengunjung Tamu' : driverProfile.name}
              </h1>
              <span className="font-body text-body-md text-light-on-surface-variant truncate">
                {driverProfile.email}
              </span>
              <span className="font-mono text-mono-sm text-light-primary tabular-nums mt-0.5">
                {driverProfile.plateNumber}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setEditing((prev) => !prev)}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-label-md hover:border-light-primary transition-colors cursor-pointer whitespace-nowrap"
          >
            <Icon name={editing ? 'close' : 'edit'} size={18} />
            <span>{editing ? 'Batal' : 'Edit kendaraan'}</span>
          </button>
        </section>

        {editing && (
          <form
            onSubmit={handleSave}
            className="rounded-md bg-light-surface-container-lowest border border-light-primary p-5 flex flex-col gap-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-body text-label-md text-light-on-surface">
                  Nama tampilan
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="min-h-[46px] px-3.5 rounded bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-body text-label-md text-light-on-surface">
                  Plat nomor utama
                </span>
                <input
                  type="text"
                  value={plate}
                  onChange={(e) => setPlate(e.target.value.toUpperCase())}
                  className="min-h-[46px] px-3.5 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-sm focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                />
              </label>
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded bg-light-primary text-light-on-primary font-body text-label-md hover:bg-light-primary-container cursor-pointer"
              >
                <Icon name="save" size={18} />
                <span>Simpan perubahan</span>
              </button>
            </div>
          </form>
        )}

        {/* Switch to Admin Console */}
        <section className="rounded-md bg-light-primary text-light-on-primary p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
              <Icon name="monitoring" size={20} />
            </div>
            <div className="flex flex-col">
              <h2 className="font-headline text-headline-sm text-light-on-primary">
                Panel Admin IoT
              </h2>
              <p className="font-body text-body-md text-light-on-primary-container">
                Pantau seluruh sensor ESP32, kelola slot, transaksi, dan laporan okupansi secara real-time.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMode('admin')}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded bg-light-secondary-container text-light-on-secondary-container font-body text-label-md hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Buka Dasbor Admin</span>
            <Icon name="arrow_forward" size={18} />
          </button>
        </section>

        {/* Recent Parking History */}
        <section className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden">
          <div className="px-5 py-3.5 border-b border-light-outline-variant flex items-center justify-between">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Riwayat transaksi terbaru
            </h2>
            <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
              {transactions.length} catatan
            </span>
          </div>
          <div className="divide-y divide-light-outline-variant">
            {transactions.slice(0, 4).map((trx) => (
              <div
                key={trx.id}
                className="px-5 py-3.5 flex items-center justify-between gap-3"
              >
                <div className="flex flex-col min-w-0">
                  <span className="font-body text-label-md text-light-on-surface truncate">
                    Slot {trx.slotCode} · Lantai {trx.floor} · {trx.plateNumber}
                  </span>
                  <span className="font-body text-label-sm text-light-on-surface-variant tabular-nums">
                    {trx.entryTime} — {trx.exitTime} · {trx.provider ?? trx.method}
                  </span>
                </div>
                <span className="font-mono text-mono-sm text-light-primary tabular-nums shrink-0">
                  {formatRupiah(trx.amount)}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Sign Out */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={() => navigateDriver('pembayaran')}
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded bg-light-surface-container-lowest text-light-primary border border-light-outline-variant font-body text-label-md hover:border-light-primary transition-colors cursor-pointer"
          >
            <Icon name="payments" size={18} />
            <span>Buka layar pembayaran</span>
          </button>
          <button
            type="button"
            onClick={logoutDriver}
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded bg-light-surface-container-lowest text-light-error border border-light-outline-variant font-body text-label-md hover:bg-light-error-container/40 transition-colors cursor-pointer"
          >
            <Icon name="logout" size={18} />
            <span>Keluar akun</span>
          </button>
        </div>
      </div>
    </DriverLayout>
  );
};
