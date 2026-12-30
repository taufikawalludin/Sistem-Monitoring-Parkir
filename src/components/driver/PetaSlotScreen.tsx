import React, { useMemo, useState } from 'react';
import { useSmartPark } from '../../context/SmartParkContext';
import { FLOOR_META } from '../../data/initialData';
import { FloorNumber, ParkingSlot, STATUS_META } from '../../types';
import { Icon } from '../Icon';
import { DriverLayout } from './DriverLayout';

export const PetaSlotScreen: React.FC = () => {
  const {
    slots,
    counts,
    selectedFloor,
    setSelectedFloor,
    selectedSlotKey,
    setSelectedSlotKey,
    navigateDriver,
    settings,
  } = useSmartPark();

  const [inspectedNonAvailable, setInspectedNonAvailable] = useState<ParkingSlot | null>(null);

  const floorSlots = useMemo(
    () => slots.filter((s) => s.floor === selectedFloor),
    [slots, selectedFloor]
  );

  const topRows = useMemo(
    () => floorSlots.filter((s) => s.row === 'A' || s.row === 'B'),
    [floorSlots]
  );
  const bottomRows = useMemo(
    () => floorSlots.filter((s) => s.row === 'C' || s.row === 'D'),
    [floorSlots]
  );

  const selectedSlot = useMemo(
    () => slots.find((s) => s.key === selectedSlotKey && s.floor === selectedFloor && s.status === 'available'),
    [slots, selectedSlotKey, selectedFloor]
  );

  const recommendedSlot = useMemo(
    () =>
      floorSlots.find((s) => s.key === 'L1-A2' && s.status === 'available') ??
      floorSlots.find((s) => s.status === 'available') ??
      null,
    [floorSlots]
  );

  const activeChoice = selectedSlot ?? recommendedSlot;
  const floorMeta = FLOOR_META[selectedFloor];

  const handleFloorChange = (floor: FloorNumber) => {
    setSelectedFloor(floor);
    setInspectedNonAvailable(null);
    const firstAvail = slots.find((s) => s.floor === floor && s.status === 'available');
    if (firstAvail) {
      setSelectedSlotKey(firstAvail.key);
    }
  };

  const handleSlotTap = (slot: ParkingSlot) => {
    if (slot.status === 'available') {
      setSelectedSlotKey(slot.key);
      setInspectedNonAvailable(null);
    } else {
      setInspectedNonAvailable(slot);
    }
  };

  const handleProceed = () => {
    if (!activeChoice) return;
    setSelectedSlotKey(activeChoice.key);
    setSelectedFloor(activeChoice.floor);
    navigateDriver('reservasi');
  };

  const renderSlotButton = (slot: ParkingSlot) => {
    const meta = STATUS_META[slot.status];
    const isSelected = activeChoice?.key === slot.key && slot.status === 'available';

    return (
      <button
        key={slot.key}
        type="button"
        onClick={() => handleSlotTap(slot)}
        aria-pressed={slot.status === 'available' ? isSelected : undefined}
        aria-label={`Slot ${slot.code} ${meta.label}${isSelected ? ', Dipilih' : ''}`}
        className={`min-h-[58px] lg:min-h-[68px] rounded ${meta.bgClass} ${meta.textClass} flex flex-col items-center justify-center gap-0.5 transition-transform active:scale-[0.97] cursor-pointer ${
          isSelected
            ? 'ring-4 ring-light-secondary-container shadow-md z-10'
            : slot.status === 'available'
            ? 'hover:opacity-90'
            : 'opacity-90 hover:opacity-100'
        }`}
      >
        <span className="font-mono text-mono-sm leading-none">{slot.code}</span>
        <span className="font-mono text-label-sm leading-none">{meta.symbol}</span>
      </button>
    );
  };

  return (
    <DriverLayout title="Peta Slot">
      <div className="flex flex-col gap-4">
        {/* Floor Tabs */}
        <div
          role="tablist"
          aria-label="Pilih lantai parkir"
          className="grid grid-cols-3 gap-2 p-1 rounded-md bg-light-surface-container-low border border-light-outline-variant"
        >
          {([1, 2, 3] as FloorNumber[]).map((floor) => {
            const active = selectedFloor === floor;
            const fc = counts.byFloor[floor];
            return (
              <button
                key={floor}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => handleFloorChange(floor)}
                className={`min-h-[44px] px-3 py-2 rounded font-body text-label-md transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                  active
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-transparent text-light-on-surface-variant hover:bg-light-surface-container-highest'
                }`}
              >
                <span className="whitespace-nowrap">Lantai {floor}</span>
                <span
                  className={`hidden sm:inline font-mono text-label-sm tabular-nums ${
                    active ? 'text-light-on-primary-container' : 'text-light-outline'
                  }`}
                >
                  ({fc.available})
                </span>
              </button>
            );
          })}
        </div>

        {/* Accessible 4-Status Legend */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          {(['available', 'occupied', 'reserved', 'offline'] as const).map((status) => {
            const meta = STATUS_META[status];
            return (
              <span
                key={status}
                className="inline-flex items-center gap-1.5 font-body text-label-sm text-light-on-surface"
              >
                <span
                  className={`inline-flex items-center justify-center w-5 h-5 rounded-sm ${meta.bgClass} ${meta.textClass} font-mono text-label-sm`}
                >
                  {meta.symbol}
                </span>
                <span>{meta.label}</span>
              </span>
            );
          })}
        </div>

        {/* Map + Side Selection Panel on Desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Parking Lot Map Container */}
          <section className="lg:col-span-8 rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-3.5 sm:p-5 flex flex-col gap-3.5">
            {/* Gate & Lift Indicators */}
            <div className="flex items-center justify-between gap-2 text-light-on-surface-variant">
              <span className="inline-flex items-center gap-1.5 font-body text-label-sm text-light-primary">
                <Icon name="login" size={16} />
                {floorMeta.gateInfo}
              </span>
              <span className="inline-flex items-center gap-1.5 font-body text-label-sm text-light-on-surface-variant">
                <Icon name="elevator" size={16} />
                {floorMeta.liftInfo}
              </span>
            </div>

            {/* Row A & B */}
            <div className="grid grid-cols-5 gap-2 sm:gap-2.5">
              {topRows.map(renderSlotButton)}
            </div>

            {/* Driving Lane */}
            <div className="py-2 px-3 rounded-sm bg-light-surface-container flex items-center justify-center gap-3 border-y border-dashed border-light-outline-variant">
              <Icon name="east" size={16} className="text-light-on-surface-variant" />
              <span className="font-mono text-label-sm tracking-widest text-light-on-surface-variant">
                JALUR KENDARAAN
              </span>
              <Icon name="east" size={16} className="text-light-on-surface-variant" />
            </div>

            {/* Row C & D */}
            <div className="grid grid-cols-5 gap-2 sm:gap-2.5">
              {bottomRows.map(renderSlotButton)}
            </div>
          </section>

          {/* Selection Info & Primary CTA */}
          <aside className="lg:col-span-4 flex flex-col gap-3.5">
            {inspectedNonAvailable ? (
              <div
                className={`rounded-md border p-4 flex flex-col gap-1.5 ${STATUS_META[inspectedNonAvailable.status].softBgClass} ${STATUS_META[inspectedNonAvailable.status].borderClass}`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`font-headline text-headline-sm ${STATUS_META[inspectedNonAvailable.status].softTextClass}`}
                  >
                    Slot {inspectedNonAvailable.code} — {STATUS_META[inspectedNonAvailable.status].label}
                  </span>
                  <span
                    className={`font-mono text-label-sm ${STATUS_META[inspectedNonAvailable.status].softTextClass}`}
                  >
                    {STATUS_META[inspectedNonAvailable.status].symbol}
                  </span>
                </div>
                <p
                  className={`font-body text-body-md ${STATUS_META[inspectedNonAvailable.status].softTextClass}`}
                >
                  {inspectedNonAvailable.status === 'occupied'
                    ? `Sedang terisi kendaraan sejak ${inspectedNonAvailable.occupiedSince ?? 'tadi'}. Silakan pilih slot hijau (P).`
                    : inspectedNonAvailable.status === 'reserved'
                    ? 'Slot sedang ditahan oleh pengemudi lain. Pilih slot kosong lainnya.'
                    : 'Sensor ESP32 sedang offline. Slot dikunci sementara untuk keamanan.'}
                </p>
              </div>
            ) : null}

            {/* Recommended / Selected Slot Banner */}
            <div className="rounded-md bg-slot-available-bg border border-slot-available/30 px-4 py-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <Icon
                  name="stars"
                  size={20}
                  className="text-on-slot-available-bg"
                />
                <div className="flex flex-col min-w-0">
                  <span className="font-body text-label-md text-on-slot-available-bg truncate">
                    {activeChoice
                      ? activeChoice.key === recommendedSlot?.key
                        ? `Disarankan: ${activeChoice.code} (terdekat ke lift)`
                        : `Dipilih: Slot ${activeChoice.code} — Lantai ${activeChoice.floor}`
                      : `Lantai ${selectedFloor} penuh`}
                  </span>
                  {activeChoice && (
                    <span className="font-body text-label-sm text-on-slot-available-bg/80 truncate">
                      {activeChoice.feature ?? 'Area reguler mobil'}
                    </span>
                  )}
                </div>
              </div>
              <span className="font-mono text-label-sm text-on-slot-available-bg tabular-nums shrink-0">
                {settings.holdMinutes}m
              </span>
            </div>

            <button
              type="button"
              disabled={!activeChoice}
              onClick={handleProceed}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
            >
              <span>
                {activeChoice ? `Pilih slot ${activeChoice.code}` : 'Tidak ada slot kosong'}
              </span>
              <Icon name="arrow_forward" size={20} />
            </button>
          </aside>
        </div>
      </div>
    </DriverLayout>
  );
};
