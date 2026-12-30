import React, { useState } from 'react';
import { useSmartPark } from '../../context/SmartParkContext';
import { formatRupiah, STATUS_META } from '../../types';
import { Icon } from '../Icon';
import { DriverLayout } from './DriverLayout';

const DURATION_OPTIONS = [
  { label: '1 jam', value: 1 },
  { label: '2 jam', value: 2 },
  { label: '3 jam', value: 3 },
  { label: '4+ jam', value: 4 },
];

export const ReservasiScreen: React.FC = () => {
  const {
    selectedSlot,
    slots,
    settings,
    driverProfile,
    reserveSlot,
    navigateDriver,
  } = useSmartPark();

  const slot =
    selectedSlot && selectedSlot.status === 'available'
      ? selectedSlot
      : slots.find((s) => s.status === 'available') ?? selectedSlot ?? slots[1];

  const [plateNumber, setPlateNumber] = useState(driverProfile.plateNumber || 'B 1234 XYZ');
  const [durationHours, setDurationHours] = useState<number>(2);
  const [customHours, setCustomHours] = useState<number>(4);
  const [isFourPlus, setIsFourPlus] = useState<boolean>(false);

  const effectiveDuration = isFourPlus ? customHours : durationHours;
  const totalCost = effectiveDuration * settings.hourlyRate;
  const statusMeta = STATUS_META[slot.status];

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    reserveSlot(slot.key, plateNumber, effectiveDuration);
  };

  return (
    <DriverLayout
      title={`Reservasi Slot ${slot.code}`}
      subtitle={settings.buildingName}
      showBack
      onBack={() => navigateDriver('peta')}
      hideBottomNav
    >
      <form
        onSubmit={handleConfirm}
        className="flex-1 flex flex-col justify-between gap-5 pb-6"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Column: Summary & Form */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            {/* Selected Slot Summary Card */}
            <section className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-4 flex items-center gap-4">
              <div
                className={`w-16 h-16 rounded ${statusMeta.bgClass} ${statusMeta.textClass} flex flex-col items-center justify-center shrink-0`}
              >
                <span className="font-mono text-mono-lg leading-none">{slot.code}</span>
                <span className="font-mono text-label-sm mt-1 leading-none">
                  {statusMeta.symbol}
                </span>
              </div>
              <div className="flex flex-col gap-1 min-w-0">
                <h2 className="font-headline text-headline-sm text-light-on-surface truncate">
                  Slot {slot.code} — Lantai {slot.floor}
                </h2>
                <span className="inline-flex items-center gap-1.5 font-body text-label-md text-slot-available">
                  <span className="w-2 h-2 rounded-full bg-slot-available" aria-hidden="true" />
                  Status: {statusMeta.label}
                </span>
                <span className="font-body text-body-md text-light-on-surface-variant truncate">
                  {slot.feature ?? 'Dekat lift utama'} · Kendaraan mobil
                </span>
              </div>
            </section>

            {/* License Plate Input */}
            <label className="flex flex-col gap-1.5 w-full">
              <span className="font-body text-label-md text-light-on-surface">
                Plat nomor kendaraan
              </span>
              <input
                type="text"
                value={plateNumber}
                onChange={(e) => setPlateNumber(e.target.value.toUpperCase())}
                placeholder="B 1234 XYZ"
                maxLength={14}
                className="w-full min-h-[48px] px-4 py-2.5 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-sm text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
              />
            </label>

            {/* Duration Selector */}
            <div className="flex flex-col gap-2">
              <span className="font-body text-label-md text-light-on-surface">
                Perkiraan durasi parkir
              </span>
              <div className="grid grid-cols-4 gap-2">
                {DURATION_OPTIONS.map((opt) => {
                  const active = opt.value === 4 ? isFourPlus : !isFourPlus && durationHours === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        if (opt.value === 4) {
                          setIsFourPlus(true);
                        } else {
                          setIsFourPlus(false);
                          setDurationHours(opt.value);
                        }
                      }}
                      className={`min-h-[48px] rounded font-body text-label-md transition-colors cursor-pointer ${
                        active
                          ? 'bg-light-primary text-light-on-primary'
                          : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:border-light-primary'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              {isFourPlus && (
                <div className="mt-1 rounded bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 flex items-center justify-between gap-3">
                  <span className="font-body text-label-md text-light-on-surface">
                    Atur jumlah jam
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCustomHours((h) => Math.max(4, h - 1))}
                      aria-label="Kurangi jam"
                      className="w-9 h-9 rounded bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-center hover:border-light-primary cursor-pointer"
                    >
                      <Icon name="remove" size={18} />
                    </button>
                    <span className="font-mono text-mono-sm min-w-[54px] text-center tabular-nums">
                      {customHours} jam
                    </span>
                    <button
                      type="button"
                      onClick={() => setCustomHours((h) => Math.min(24, h + 1))}
                      aria-label="Tambah jam"
                      className="w-9 h-9 rounded bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-center hover:border-light-primary cursor-pointer"
                    >
                      <Icon name="add" size={18} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Cost Breakdown & Warning */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <section className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-4 flex flex-col gap-3">
              <h3 className="font-headline text-headline-sm text-light-on-surface">
                Rincian biaya
              </h3>
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="font-body text-body-md text-light-on-surface-variant">
                    Tarif per jam
                  </span>
                  <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                    {formatRupiah(settings.hourlyRate)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-body text-body-md text-light-on-surface-variant">
                    Perkiraan durasi
                  </span>
                  <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                    {effectiveDuration} jam
                  </span>
                </div>
                <div className="border-t border-light-outline-variant pt-2.5 flex items-center justify-between">
                  <span className="font-body text-label-lg text-light-on-surface">
                    Estimasi total
                  </span>
                  <span className="font-headline text-headline-md text-light-primary tabular-nums">
                    {formatRupiah(totalCost)}
                  </span>
                </div>
              </div>
            </section>

            {/* 15-Minute Hold Warning */}
            <div className="rounded-md bg-slot-reserved-bg border border-slot-reserved/30 p-3.5 flex items-start gap-3">
              <Icon
                name="timer"
                size={20}
                className="text-on-slot-reserved-bg mt-0.5"
              />
              <p className="font-body text-body-md text-on-slot-reserved-bg text-pretty">
                Slot ditahan selama <strong>{settings.holdMinutes} menit</strong>. Jika melewati
                batas waktu, reservasi otomatis dibatalkan.
              </p>
            </div>

            <button
              type="submit"
              disabled={slot.status !== 'available'}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container active:scale-[0.98] disabled:opacity-50 transition-all cursor-pointer"
            >
              <span>Konfirmasi reservasi</span>
              <Icon name="check_circle" size={20} />
            </button>
          </div>
        </div>
      </form>
    </DriverLayout>
  );
};
