import React, { useMemo, useState } from 'react';
import { useSmartPark } from '../../context/SmartParkContext';
import { FLOOR_META } from '../../data/initialData';
import { FloorNumber, formatCountdown } from '../../types';
import { Icon } from '../Icon';
import { DriverLayout } from './DriverLayout';

export const BerandaScreen: React.FC = () => {
  const {
    counts,
    slots,
    settings,
    driverProfile,
    activeTicket,
    now,
    setSelectedFloor,
    setSelectedSlotKey,
    navigateDriver,
  } = useSmartPark();

  const [searchQuery, setSearchQuery] = useState('');

  // Pick nearest available slot (prefer L1-A2 if available, otherwise first available on lowest floor)
  const nearestSlot = useMemo(() => {
    const a2 = slots.find((s) => s.key === 'L1-A2' && s.status === 'available');
    if (a2) return a2;
    return slots.find((s) => s.status === 'available') ?? null;
  }, [slots]);

  const floorList = useMemo(() => {
    const floors: FloorNumber[] = [1, 2, 3];
    const items = floors.map((floor) => {
      const f = counts.byFloor[floor];
      const meta = FLOOR_META[floor];
      const statusLabel =
        f.available >= 12 ? 'Lega' : f.available >= 7 ? 'Dekat lobi' : 'Padat';
      const tone: 'available' | 'reserved' | 'neutral' =
        f.available >= 12 ? 'available' : f.available >= 7 ? 'neutral' : 'reserved';
      const pct = Math.round((f.available / f.total) * 100);
      return { floor, meta, counts: f, statusLabel, tone, pct };
    });

    const q = searchQuery.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.meta.name.toLowerCase().includes(q) ||
        item.meta.subtitle.toLowerCase().includes(q) ||
        item.statusLabel.toLowerCase().includes(q) ||
        settings.buildingName.toLowerCase().includes(q)
    );
  }, [counts.byFloor, searchQuery, settings.buildingName]);

  // SVG Radial ring math (r = 32, circumference = 2 * pi * 32 ≈ 201.06)
  const circumference = 201.06;
  const strokeDashoffset = circumference * (1 - counts.availablePct / 100);

  const openFloorMap = (floor: FloorNumber) => {
    setSelectedFloor(floor);
    navigateDriver('peta');
  };

  const openNearestReservation = () => {
    if (!nearestSlot) {
      navigateDriver('peta');
      return;
    }
    setSelectedFloor(nearestSlot.floor);
    setSelectedSlotKey(nearestSlot.key);
    navigateDriver('reservasi');
  };

  return (
    <DriverLayout title="SmartPark">
      <div className="flex flex-col gap-5">
        {/* Greeting & Search */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h1 className="font-headline text-headline-md lg:text-headline-lg text-light-on-surface truncate">
                Halo, {driverProfile.isGuest ? 'Pengunjung' : driverProfile.name}
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant truncate">
                Siap parkir di {settings.buildingName}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateDriver('akun')}
              className="font-mono text-mono-sm px-2.5 py-1.5 rounded bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:border-light-primary transition-colors tabular-nums shrink-0 cursor-pointer"
              title="Ubah plat nomor kendaraan"
            >
              {driverProfile.plateNumber}
            </button>
          </div>

          <label className="relative flex items-center">
            <Icon
              name="search"
              size={20}
              className="absolute left-3.5 text-light-on-surface-variant"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari gedung atau area parkir..."
              className="w-full min-h-[48px] pl-11 pr-4 py-2.5 rounded bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
            />
          </label>
        </section>

        {/* Active Ticket Shortcut Banner (when a reservation is live) */}
        {activeTicket && (
          <button
            type="button"
            onClick={() => navigateDriver('tiket')}
            className="w-full rounded-md bg-slot-reserved-bg border border-slot-reserved/40 px-4 py-3 flex items-center justify-between gap-3 text-left hover:border-slot-reserved transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded bg-slot-reserved text-on-slot-reserved flex items-center justify-center shrink-0">
                <Icon name="qr_code_2" size={20} />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-body text-label-md text-on-slot-reserved-bg truncate">
                  {activeTicket.status === 'parked'
                    ? `Sedang parkir di Slot ${activeTicket.slotCode}`
                    : `Reservasi aktif: Slot ${activeTicket.slotCode} (Lantai ${activeTicket.floor})`}
                </span>
                <span className="font-body text-label-sm text-on-slot-reserved-bg/80 truncate">
                  {activeTicket.status === 'parked'
                    ? 'Ketuk untuk lihat tiket & pembayaran'
                    : 'Ketuk untuk buka kode QR gerbang'}
                </span>
              </div>
            </div>
            <span className="font-mono text-mono-sm text-on-slot-reserved-bg tabular-nums shrink-0">
              {activeTicket.status === 'parked'
                ? 'Aktif'
                : formatCountdown(activeTicket.expiresAt - now)}
            </span>
          </button>
        )}

        {/* Responsive 2-Column Split on Desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Hero Status Ring Card */}
          <section className="lg:col-span-6 rounded-lg bg-light-primary text-light-on-primary p-5 shadow-sm flex flex-col justify-between gap-5">
            <div className="flex items-center justify-between gap-4">
              <div className="flex flex-col gap-1">
                <span className="font-body text-label-md text-light-on-primary-container">
                  Slot kosong saat ini
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="font-headline text-display-lg-mobile lg:text-display-lg text-light-on-primary tabular-nums">
                    {counts.available}
                  </span>
                  <span className="font-body text-body-lg text-light-on-primary-container tabular-nums">
                    dari {counts.total} slot
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 font-body text-label-sm text-light-on-primary-container">
                  <Icon name="sync" size={14} />
                  Diperbarui 3 detik lalu
                </span>
              </div>

              {/* Radial Availability Ring */}
              <div
                className="relative w-20 h-20 lg:w-24 lg:h-24 flex items-center justify-center shrink-0"
                aria-label={`${counts.availablePct}% slot tersedia`}
              >
                <svg className="w-full h-full -rotate-90" viewBox="0 0 80 80">
                  <circle
                    cx="40"
                    cy="40"
                    r="32"
                    fill="none"
                    stroke="rgba(255,255,255,0.2)"
                    strokeWidth="8"
                  />
                  <circle
                    cx="40"
                    cy="40"
                    r="32"
                    fill="none"
                    stroke="#FEA619"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-all duration-300"
                  />
                </svg>
                <span className="absolute font-mono text-mono-sm text-light-on-primary tabular-nums">
                  {counts.availablePct}%
                </span>
              </div>
            </div>

            {/* Quick Nearest Slot Shortcut */}
            <button
              type="button"
              onClick={openNearestReservation}
              className="w-full rounded bg-light-primary-container/80 border border-light-on-primary-container/20 px-3.5 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-light-primary-container transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-mono text-mono-sm shrink-0">
                  {nearestSlot ? nearestSlot.code : '--'}
                </span>
                <div className="flex flex-col min-w-0">
                  <span className="font-body text-label-md text-light-on-primary">
                    {nearestSlot ? 'Saran slot terdekat' : 'Semua slot sedang penuh'}
                  </span>
                  <span className="font-body text-label-sm text-light-on-primary-container truncate">
                    {nearestSlot
                      ? `Lantai ${nearestSlot.floor} · ${nearestSlot.feature ?? 'Dekat lift utama'}`
                      : 'Cek kembali beberapa saat lagi'}
                  </span>
                </div>
              </div>
              <Icon
                name="near_me"
                size={20}
                className="text-light-secondary-container"
              />
            </button>
          </section>

          {/* Floor Availability Bento List */}
          <section className="lg:col-span-6 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                Ketersediaan per lantai
              </h2>
              <span className="font-body text-label-sm text-light-on-surface-variant tabular-nums">
                20 slot / lantai
              </span>
            </div>

            {floorList.length === 0 ? (
              <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-6 text-center flex flex-col items-center gap-2">
                <Icon name="search_off" size={28} className="text-light-on-surface-variant" />
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Area &ldquo;{searchQuery}&rdquo; tidak ditemukan.
                </p>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="font-body text-label-md text-light-primary hover:underline cursor-pointer"
                >
                  Tampilkan semua lantai
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3">
                {floorList.map(({ floor, meta, counts: fc, statusLabel, tone, pct }) => (
                  <button
                    key={floor}
                    type="button"
                    onClick={() => openFloorMap(floor)}
                    className="w-full text-left block rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-4 hover:border-light-primary transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-headline text-headline-sm text-light-on-surface">
                          {meta.name}
                        </span>
                        <span
                          className={`font-body text-label-sm ${
                            tone === 'available'
                              ? 'text-slot-available'
                              : tone === 'reserved'
                              ? 'text-slot-reserved'
                              : 'text-light-on-surface-variant'
                          }`}
                        >
                          · {statusLabel}
                        </span>
                      </div>
                      <span
                        className={`font-mono text-mono-sm tabular-nums whitespace-nowrap ${
                          fc.available <= 5 ? 'text-slot-reserved' : 'text-slot-available'
                        }`}
                      >
                        {fc.available} kosong
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-light-surface-container-high overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          fc.available <= 5 ? 'bg-slot-reserved' : 'bg-slot-available'
                        }`}
                        style={{ width: `${Math.max(4, pct)}%` }}
                      />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Primary Action CTA */}
        <div className="pt-1 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={() => navigateDriver('peta')}
            className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container active:scale-[0.98] transition-all cursor-pointer"
          >
            <Icon name="map" size={20} />
            <span>Lihat peta slot</span>
          </button>
          {activeTicket && (
            <button
              type="button"
              onClick={() => navigateDriver('pembayaran')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded bg-light-surface-container-lowest text-light-primary border border-light-outline-variant font-body text-label-lg hover:bg-light-surface-container-low active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
            >
              <Icon name="payments" size={20} />
              <span>Pembayaran</span>
            </button>
          )}
        </div>
      </div>
    </DriverLayout>
  );
};
