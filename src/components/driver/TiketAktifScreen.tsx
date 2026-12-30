import React, { useState } from 'react';
import { useSmartPark } from '../../context/SmartParkContext';
import { FLOOR_META } from '../../data/initialData';
import { formatCountdown, formatRupiah } from '../../types';
import { Icon } from '../Icon';
import { QrCodeSvg } from '../QrCodeSvg';
import { DriverLayout } from './DriverLayout';

export const TiketAktifScreen: React.FC = () => {
  const {
    activeTicket,
    lastPaidTransaction,
    now,
    checkInActiveTicket,
    cancelActiveTicket,
    clearLastPaidTransaction,
    navigateDriver,
  } = useSmartPark();

  const [showNavSheet, setShowNavSheet] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);

  if (!activeTicket) {
    return (
      <DriverLayout title="Tiket Aktif">
        <div className="flex-1 flex flex-col items-center justify-center py-10 max-w-md mx-auto text-center gap-5">
          {lastPaidTransaction ? (
            <div className="w-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col items-center gap-3 shadow-sm">
              <div className="w-12 h-12 rounded-full bg-slot-available-bg text-on-slot-available-bg flex items-center justify-center">
                <Icon name="verified" size={26} />
              </div>
              <h1 className="font-headline text-headline-md text-light-on-surface">
                {lastPaidTransaction.status === 'Lunas'
                  ? 'Pembayaran selesai'
                  : 'Kode tunai aktif'}
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Transaksi <span className="font-mono">{lastPaidTransaction.id}</span> untuk Slot{' '}
                {lastPaidTransaction.slotCode} (Lantai {lastPaidTransaction.floor}) telah dicatat.
              </p>
              <div className="w-full rounded bg-light-surface-container-low border border-light-outline-variant p-3.5 flex flex-col gap-1.5 text-left">
                <div className="flex justify-between font-body text-body-md">
                  <span className="text-light-on-surface-variant">Plat nomor</span>
                  <span className="font-mono tabular-nums">{lastPaidTransaction.plateNumber}</span>
                </div>
                <div className="flex justify-between font-body text-body-md">
                  <span className="text-light-on-surface-variant">Metode</span>
                  <span>{lastPaidTransaction.provider ?? lastPaidTransaction.method}</span>
                </div>
                <div className="flex justify-between font-body text-label-lg pt-1.5 border-t border-light-outline-variant">
                  <span>Total</span>
                  <span className="font-mono text-light-primary tabular-nums">
                    {formatRupiah(lastPaidTransaction.amount)}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  clearLastPaidTransaction();
                  navigateDriver('peta');
                }}
                className="w-full mt-2 inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer"
              >
                <Icon name="map" size={20} />
                <span>Pesan slot lagi</span>
              </button>
            </div>
          ) : (
            <div className="w-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-8 flex flex-col items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-light-surface-variant text-light-primary flex items-center justify-center">
                <Icon name="qr_code_2" size={30} />
              </div>
              <div className="flex flex-col gap-1">
                <h1 className="font-headline text-headline-md text-light-on-surface">
                  Belum ada tiket aktif
                </h1>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Pilih slot kosong di peta parkir untuk mendapatkan kode QR reservasi Anda.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigateDriver('peta')}
                className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer"
              >
                <Icon name="grid_view" size={20} />
                <span>Lihat peta slot</span>
              </button>
            </div>
          )}
        </div>
      </DriverLayout>
    );
  }

  const remainingMs = activeTicket.expiresAt - now;
  const isParked = activeTicket.status === 'parked';
  const floorMeta = FLOOR_META[activeTicket.floor];

  return (
    <DriverLayout title="Tiket Aktif">
      <div className="max-w-lg mx-auto w-full flex flex-col gap-4">
        {/* Status Confirmation Label */}
        <div className="flex items-center justify-center">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slot-available-bg text-on-slot-available-bg border border-slot-available/20">
            <Icon name="check_circle" size={18} />
            <span className="font-body text-label-md">
              {isParked ? 'Kendaraan sudah di dalam area' : 'Reservasi berhasil'}
            </span>
          </span>
        </div>

        {/* Boarding-Pass Style QR Ticket Card */}
        <section className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant shadow-sm overflow-hidden">
          {/* Top QR Zone */}
          <div className="p-6 flex flex-col items-center gap-3">
            <div
              className="p-3 rounded-md bg-light-surface-container-low border border-light-outline-variant"
              aria-label="Kode QR Tiket Parkir"
            >
              <QrCodeSvg
                value={`${activeTicket.id}|${activeTicket.slotKey}|${activeTicket.plateNumber}`}
                className="w-40 h-40"
                label={`QR Code Tiket Slot ${activeTicket.slotCode}`}
              />
            </div>
            <div className="text-center flex flex-col gap-0.5">
              <p className="font-body text-body-md text-light-on-surface-variant">
                {isParked
                  ? 'Pindai kode QR ini saat keluar di palang pembayaran'
                  : 'Pindai kode QR ini di palang gerbang masuk'}
              </p>
              <span className="font-mono text-label-sm text-light-outline tabular-nums">
                {activeTicket.id}
              </span>
            </div>
          </div>

          {/* Perforation Divider */}
          <div className="relative flex items-center">
            <div className="w-4 h-8 rounded-r-full bg-light-surface border-y border-r border-light-outline-variant -ml-px" />
            <div className="flex-1 border-t-2 border-dashed border-light-outline-variant mx-2" />
            <div className="w-4 h-8 rounded-l-full bg-light-surface border-y border-l border-light-outline-variant -mr-px" />
          </div>

          {/* Bottom Ticket Details */}
          <div className="p-4 bg-light-surface-container-low flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex flex-col min-w-0">
                <span className="font-body text-label-sm text-light-on-surface-variant">
                  Lokasi Slot
                </span>
                <span className="font-headline text-headline-md text-light-on-surface truncate">
                  Slot {activeTicket.slotCode} — Lantai {activeTicket.floor}
                </span>
              </div>
              <span className="font-mono text-mono-sm px-2.5 py-1 rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface tabular-nums shrink-0">
                {activeTicket.plateNumber}
              </span>
            </div>

            <div
              className={`rounded px-3.5 py-2.5 flex items-center justify-between border ${
                isParked
                  ? 'bg-slot-available-bg border-slot-available/30 text-on-slot-available-bg'
                  : 'bg-slot-reserved-bg border-slot-reserved/30 text-on-slot-reserved-bg'
              }`}
            >
              <span className="inline-flex items-center gap-1.5 font-body text-label-md">
                <Icon name={isParked ? 'schedule' : 'timer'} size={18} />
                {isParked ? 'Waktu masuk' : 'Sisa waktu tiba'}
              </span>
              <span className="font-mono text-mono-lg tabular-nums">
                {isParked ? activeTicket.entryTimeLabel : formatCountdown(remainingMs)}
              </span>
            </div>
          </div>
        </section>

        {/* Actions */}
        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => setShowNavSheet((prev) => !prev)}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container active:scale-[0.98] transition-all cursor-pointer"
          >
            <Icon name="navigation" size={20} />
            <span>{showNavSheet ? 'Tutup panduan rute' : 'Navigasi ke slot'}</span>
          </button>

          {showNavSheet && (
            <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-4 flex flex-col gap-2.5">
              <h3 className="font-headline text-headline-sm text-light-on-surface">
                Panduan menuju Slot {activeTicket.slotCode}
              </h3>
              <ol className="flex flex-col gap-2 font-body text-body-md text-light-on-surface-variant">
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-label-sm text-light-primary mt-0.5">01.</span>
                  <span>Pindai QR di {floorMeta.gateInfo} untuk membuka palang otomatis.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-label-sm text-light-primary mt-0.5">02.</span>
                  <span>Ikuti jalur kendaraan menuju baris <strong>{activeTicket.slotCode[0]}</strong> di Lantai {activeTicket.floor}.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-label-sm text-light-primary mt-0.5">03.</span>
                  <span>Parkir di slot <strong>{activeTicket.slotCode}</strong> (ditandai lampu indikator kuning Dipesan).</span>
                </li>
              </ol>
              {!isParked && (
                <button
                  type="button"
                  onClick={checkInActiveTicket}
                  className="mt-1 inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded bg-light-surface-variant text-light-primary font-body text-label-md hover:bg-light-primary hover:text-light-on-primary transition-colors cursor-pointer"
                >
                  <Icon name="qr_code_scanner" size={18} />
                  <span>Simulasikan scan gerbang masuk</span>
                </button>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => navigateDriver('pembayaran')}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded bg-light-surface-container-lowest text-light-primary border border-light-primary/40 font-body text-label-lg hover:bg-light-surface-variant/60 active:scale-[0.98] transition-all cursor-pointer"
          >
            <Icon name="payments" size={20} />
            <span>Lanjut ke pembayaran</span>
          </button>

          {!confirmCancel ? (
            <button
              type="button"
              onClick={() => setConfirmCancel(true)}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded bg-light-surface-container-lowest text-light-error border border-light-outline-variant font-body text-label-lg hover:bg-light-error-container/40 active:scale-[0.98] transition-all cursor-pointer"
            >
              <span>Batalkan reservasi</span>
            </button>
          ) : (
            <div className="rounded-md bg-light-error-container/70 border border-light-error/40 p-3.5 flex flex-col gap-2.5">
              <p className="font-body text-body-md text-light-on-error-container">
                Yakin ingin membatalkan reservasi Slot {activeTicket.slotCode}? Slot akan langsung dilepas untuk pengemudi lain.
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmCancel(false)}
                  className="min-h-[44px] rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-body text-label-md cursor-pointer"
                >
                  Kembali
                </button>
                <button
                  type="button"
                  onClick={() => {
                    cancelActiveTicket();
                    setConfirmCancel(false);
                  }}
                  className="min-h-[44px] rounded bg-light-error text-light-on-error font-body text-label-md cursor-pointer"
                >
                  Ya, batalkan
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </DriverLayout>
  );
};
