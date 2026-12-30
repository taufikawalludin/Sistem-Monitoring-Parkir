import React, { useMemo, useState } from 'react';
import { useSmartPark } from '../../context/SmartParkContext';
import {
  FloorNumber,
  formatCountdown,
  ParkingSlot,
  SlotStatus,
  STATUS_META,
} from '../../types';
import { Icon } from '../Icon';

export const MonitoringView: React.FC = () => {
  const {
    slots,
    counts,
    hourlyOccupancy,
    techTickets,
    now,
    updateSlotStatus,
    releaseSlotReservation,
    createTechTicket,
    restoreSensor,
  } = useSmartPark();

  const [floorTab, setFloorTab] = useState<FloorNumber>(1);
  const [selectedSlotKey, setSelectedSlotKey] = useState<string | null>(null);
  const [hoveredBar, setHoveredBar] = useState<string | null>(null);

  const floorSlots = useMemo(
    () => slots.filter((s) => s.floor === floorTab),
    [slots, floorTab]
  );

  const selectedSlot: ParkingSlot | undefined = useMemo(
    () => slots.find((s) => s.key === selectedSlotKey),
    [slots, selectedSlotKey]
  );

  const offlineSlots = useMemo(() => slots.filter((s) => s.status === 'offline'), [slots]);

  const expiringReservation = useMemo(() => {
    const b1 = slots.find((s) => s.key === 'L1-B1' && s.status === 'reserved');
    if (b1) return b1;
    return slots
      .filter((s) => s.status === 'reserved' && s.reservedUntil)
      .sort((a, b) => (a.reservedUntil ?? 0) - (b.reservedUntil ?? 0))[0];
  }, [slots]);

  const activeAlertsCount = offlineSlots.length + (expiringReservation ? 1 : 0);

  const averageOccupancy = useMemo(() => {
    const sum = hourlyOccupancy.reduce((acc, item) => acc + item.percentage, 0);
    return (sum / hourlyOccupancy.length).toFixed(1);
  }, [hourlyOccupancy]);

  const peakItem = useMemo(
    () => hourlyOccupancy.reduce((max, item) => (item.percentage > max.percentage ? item : max)),
    [hourlyOccupancy]
  );

  return (
    <div className="flex flex-col gap-6">
      {/* 5 KPI Summary Cards */}
      <section
        aria-label="Ringkasan kapasitas slot"
        className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-4 items-stretch"
      >
        <article className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-4 flex flex-col justify-between gap-1">
          <span className="font-body text-label-md text-light-on-surface-variant">
            Total slot
          </span>
          <span className="font-headline text-display-lg-mobile xl:text-display-lg text-light-on-surface tabular-nums">
            {counts.total}
          </span>
          <span className="font-body text-label-sm text-light-on-surface-variant">
            3 lantai aktif
          </span>
        </article>

        <article className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-4 flex flex-col justify-between gap-1">
          <span className="font-body text-label-md text-light-on-surface-variant">
            Kosong (P)
          </span>
          <span className="font-headline text-display-lg-mobile xl:text-display-lg text-slot-available tabular-nums">
            {counts.available}
          </span>
          <span className="font-body text-label-sm text-slot-available tabular-nums">
            {counts.availablePct}% tersedia
          </span>
        </article>

        <article className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-4 flex flex-col justify-between gap-1">
          <span className="font-body text-label-md text-light-on-surface-variant">
            Terisi (X)
          </span>
          <span className="font-headline text-display-lg-mobile xl:text-display-lg text-slot-occupied tabular-nums">
            {counts.occupied}
          </span>
          <span className="font-body text-label-sm text-light-on-surface-variant tabular-nums">
            {counts.occupancyPct}% okupansi
          </span>
        </article>

        <article className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-4 flex flex-col justify-between gap-1">
          <span className="font-body text-label-md text-light-on-surface-variant">
            Dipesan (R)
          </span>
          <span className="font-headline text-display-lg-mobile xl:text-display-lg text-slot-reserved tabular-nums">
            {counts.reserved}
          </span>
          <span className="font-body text-label-sm text-light-on-surface-variant">
            Menunggu kedatangan
          </span>
        </article>

        <article
          className={`col-span-2 sm:col-span-1 rounded-md p-4 flex flex-col justify-between gap-1 border ${
            counts.offline > 0
              ? 'bg-light-error-container/50 border-light-error/40'
              : 'bg-slot-available-bg/60 border-slot-available/30'
          }`}
        >
          <span
            className={`font-body text-label-md ${
              counts.offline > 0 ? 'text-light-on-error-container' : 'text-on-slot-available-bg'
            }`}
          >
            Offline (?)
          </span>
          <span
            className={`font-headline text-display-lg-mobile xl:text-display-lg tabular-nums ${
              counts.offline > 0 ? 'text-light-error' : 'text-slot-available'
            }`}
          >
            {counts.offline}
          </span>
          <span
            className={`font-body text-label-sm ${
              counts.offline > 0 ? 'text-light-on-error-container' : 'text-on-slot-available-bg'
            }`}
          >
            {offlineSlots.length > 0
              ? `Perlu cek sensor ${offlineSlots.map((s) => s.code).join(', ')}`
              : 'Semua sensor sehat'}
          </span>
        </article>
      </section>

      {/* Middle 12-Col Grid: Denah Lantai & Peringatan */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        {/* Left 7 Cols: Denah Lantai */}
        <div className="xl:col-span-7 rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-4 sm:p-5 flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="font-headline text-headline-sm text-light-on-surface shrink-0">
                Denah Lantai {floorTab}
              </h2>
              <div className="inline-flex rounded bg-light-surface-container-low p-1 gap-1">
                {([1, 2, 3] as FloorNumber[]).map((floor) => (
                  <button
                    key={floor}
                    type="button"
                    onClick={() => {
                      setFloorTab(floor);
                      setSelectedSlotKey(null);
                    }}
                    className={`px-3 py-1 rounded-sm font-body text-label-sm transition-colors cursor-pointer whitespace-nowrap ${
                      floorTab === floor
                        ? 'bg-light-primary text-light-on-primary'
                        : 'text-light-on-surface-variant hover:bg-light-surface-container-highest'
                    }`}
                  >
                    Lantai {floor}
                  </button>
                ))}
              </div>
            </div>

            {/* Legend */}
            <div className="flex flex-wrap items-center gap-3">
              {(['available', 'occupied', 'reserved', 'offline'] as const).map((status) => {
                const meta = STATUS_META[status];
                return (
                  <span
                    key={status}
                    className="inline-flex items-center gap-1 font-body text-label-sm text-light-on-surface"
                  >
                    <span
                      className={`w-4 h-4 rounded-sm ${meta.bgClass} ${meta.textClass} inline-flex items-center justify-center font-mono text-label-sm`}
                    >
                      {meta.symbol}
                    </span>
                    {meta.label}
                  </span>
                );
              })}
            </div>
          </div>

          {/* 5x4 Slot Matrix */}
          <div className="grid grid-cols-5 gap-2 sm:gap-2.5">
            {floorSlots.map((slot) => {
              const meta = STATUS_META[slot.status];
              const isSelected = selectedSlotKey === slot.key;
              return (
                <button
                  key={slot.key}
                  type="button"
                  onClick={() => setSelectedSlotKey(isSelected ? null : slot.key)}
                  aria-label={`Slot ${slot.code} Lantai ${slot.floor} ${meta.label}`}
                  className={`min-h-14 rounded ${meta.bgClass} ${meta.textClass} flex flex-col items-center justify-center transition-transform active:scale-[0.97] cursor-pointer ${
                    slot.status === 'offline'
                      ? 'ring-2 ring-light-error'
                      : isSelected
                      ? 'ring-4 ring-light-secondary-container shadow-sm'
                      : 'hover:opacity-90'
                  }`}
                >
                  <span className="font-mono text-mono-sm leading-none">{slot.code}</span>
                  <span className="font-mono text-label-sm mt-0.5 leading-none">
                    {meta.symbol}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Inline Selected Slot Inspector */}
          {selectedSlot ? (
            <div className="rounded bg-light-surface-container-low border border-light-outline-variant p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-col gap-0.5 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-headline text-headline-sm text-light-on-surface">
                    Slot {selectedSlot.code} — Lantai {selectedSlot.floor}
                  </span>
                  <span className="font-mono text-label-sm text-light-on-surface-variant">
                    {selectedSlot.sensorId}
                  </span>
                </div>
                <span className="font-body text-label-sm text-light-on-surface-variant">
                  Heartbeat: {selectedSlot.lastHeartbeat}
                  {selectedSlot.vehiclePlate ? ` · Plat ${selectedSlot.vehiclePlate}` : ''}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                {(['available', 'occupied', 'reserved', 'offline'] as SlotStatus[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => updateSlotStatus(selectedSlot.key, st)}
                    className={`px-2.5 py-1.5 rounded-sm font-body text-label-sm transition-colors cursor-pointer ${
                      selectedSlot.status === st
                        ? `${STATUS_META[st].bgClass} ${STATUS_META[st].textClass}`
                        : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:border-light-primary'
                    }`}
                  >
                    {STATUS_META[st].label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <p className="font-body text-label-sm text-light-on-surface-variant">
              Klik salah satu kotak slot pada denah untuk melihat sensor atau mengubah status secara manual.
            </p>
          )}
        </div>

        {/* Right 5 Cols: Peringatan Panel */}
        <div className="xl:col-span-5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-4 sm:p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Peringatan
            </h2>
            <span
              className={`inline-flex items-center justify-center px-2.5 py-0.5 rounded-full font-mono text-label-sm tabular-nums ${
                activeAlertsCount > 0
                  ? 'bg-light-error-container text-light-on-error-container'
                  : 'bg-slot-available-bg text-on-slot-available-bg'
              }`}
            >
              {activeAlertsCount} aktif
            </span>
          </div>

          <div className="flex flex-col gap-3">
            {offlineSlots.map((slot) => {
              const existingTicket = techTickets.find(
                (t) => t.slotKey === slot.key && t.status !== 'Selesai'
              );
              return (
                <article
                  key={slot.key}
                  className="rounded-md bg-light-error-container border border-light-error p-4 flex flex-col gap-3"
                >
                  <header className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Icon
                        name="sensors_off"
                        size={20}
                        className="text-light-on-error-container"
                      />
                      <h3 className="font-headline text-headline-sm text-light-on-error-container truncate">
                        Sensor {slot.code} offline
                      </h3>
                    </div>
                    <span className="font-mono text-label-sm text-light-on-error-container tabular-nums shrink-0">
                      Sejak {slot.lastHeartbeat.replace(' WIB', '')}
                    </span>
                  </header>
                  <p className="font-body text-body-md text-light-on-error-container">
                    Node ESP32 tidak merespons heartbeat MQTT. Slot otomatis dikunci agar tidak
                    dipesan pengemudi.
                  </p>
                  <footer className="flex flex-wrap items-center gap-2">
                    {!existingTicket ? (
                      <button
                        type="button"
                        onClick={() => createTechTicket(slot.key)}
                        className="inline-flex items-center justify-center min-h-[40px] px-4 py-2 rounded bg-light-surface-container-lowest text-light-error border border-light-error font-body text-label-md hover:bg-light-surface-container-low cursor-pointer"
                      >
                        Buat tiket teknisi
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 font-mono text-label-sm text-light-on-error-container">
                        <Icon name="build" size={16} />
                        Tiket {existingTicket.id} terbuka
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => restoreSensor(slot.key)}
                      className="inline-flex items-center justify-center min-h-[40px] px-4 py-2 rounded bg-light-error text-light-on-error font-body text-label-md hover:opacity-90 cursor-pointer"
                    >
                      Pulihkan sensor
                    </button>
                  </footer>
                </article>
              );
            })}

            {expiringReservation && (
              <article className="rounded-md bg-slot-reserved-bg border border-slot-reserved/30 p-4 flex flex-col gap-2">
                <header className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Icon
                      name="timer"
                      size={20}
                      className="text-on-slot-reserved-bg"
                    />
                    <h3 className="font-headline text-headline-sm text-on-slot-reserved-bg truncate">
                      Reservasi {expiringReservation.code}
                    </h3>
                  </div>
                  <span className="font-mono text-label-sm text-on-slot-reserved-bg tabular-nums shrink-0">
                    {expiringReservation.reservedUntil
                      ? formatCountdown(expiringReservation.reservedUntil - now)
                      : '3 menit lagi'}
                  </span>
                </header>
                <p className="font-body text-body-md text-on-slot-reserved-bg">
                  Kendaraan ({expiringReservation.vehiclePlate ?? '—'}) belum memindai QR di
                  gerbang. Slot akan dilepas otomatis jika melewati batas waktu.
                </p>
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => releaseSlotReservation(expiringReservation.key)}
                    className="inline-flex items-center justify-center min-h-[38px] px-3.5 py-1.5 rounded bg-light-surface-container-lowest text-on-slot-reserved-bg border border-slot-reserved/40 font-body text-label-sm hover:bg-white cursor-pointer"
                  >
                    Lepas slot sekarang
                  </button>
                </div>
              </article>
            )}

            {activeAlertsCount === 0 && (
              <div className="rounded-md bg-slot-available-bg/60 border border-slot-available/30 p-5 flex flex-col items-center text-center gap-2">
                <Icon name="check_circle" size={28} className="text-slot-available" />
                <span className="font-headline text-headline-sm text-on-slot-available-bg">
                  Semua sistem berjalan normal
                </span>
                <span className="font-body text-body-md text-on-slot-available-bg/80">
                  Tidak ada sensor offline atau reservasi yang mendekati batas waktu.
                </span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Bottom Hourly Occupancy Chart */}
      <section className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-4 sm:p-5 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Okupansi per jam hari ini (%)
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Puncak kepadatan tercatat pada pukul {peakItem.hour} WIB ({peakItem.percentage}%)
            </p>
          </div>
          <span className="font-mono text-label-sm px-3 py-1 rounded bg-light-surface-container-low text-light-on-surface tabular-nums self-start sm:self-auto">
            Rata-rata: {averageOccupancy}%
          </span>
        </div>

        <div className="overflow-x-auto">
          <div className="grid grid-cols-9 gap-3 sm:gap-4 items-end h-44 pt-6 px-2 min-w-[540px]">
            {hourlyOccupancy.map((item) => {
              const isPeak = item.isPeak || item.hour === peakItem.hour;
              const isHovered = hoveredBar === item.hour;
              const barOpacityClass =
                item.percentage >= 70
                  ? 'bg-light-primary'
                  : item.percentage >= 50
                  ? 'bg-light-primary/80'
                  : item.percentage >= 30
                  ? 'bg-light-primary/70'
                  : 'bg-light-primary/60';

              return (
                <div
                  key={item.hour}
                  onMouseEnter={() => setHoveredBar(item.hour)}
                  onMouseLeave={() => setHoveredBar(null)}
                  className="flex flex-col items-center gap-2 h-full justify-end cursor-default"
                >
                  <span
                    className={`font-mono text-label-sm tabular-nums transition-colors ${
                      isPeak
                        ? 'text-light-secondary font-bold'
                        : isHovered
                        ? 'text-light-primary font-bold'
                        : 'text-light-on-surface-variant'
                    }`}
                  >
                    {item.percentage}%
                  </span>
                  <div
                    className={`w-full max-w-[44px] rounded-t transition-all duration-150 ${
                      isPeak ? 'bg-light-secondary-container' : barOpacityClass
                    } ${isHovered ? 'scale-x-105 brightness-105' : ''}`}
                    style={{ height: `${item.percentage}%` }}
                  />
                  <span
                    className={`font-mono text-label-sm tabular-nums ${
                      isPeak ? 'text-light-on-surface font-bold' : 'text-light-on-surface-variant'
                    }`}
                  >
                    {item.hour}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
