import React, { useState } from 'react';
import { useSmartPark } from '../../context/SmartParkContext';
import { EWalletProvider, formatRupiah, PaymentMethod } from '../../types';
import { Icon } from '../Icon';
import { QrCodeSvg } from '../QrCodeSvg';
import { DriverLayout } from './DriverLayout';

const EWALLETS: EWalletProvider[] = ['GoPay', 'OVO', 'DANA', 'ShopeePay'];

export const PembayaranScreen: React.FC = () => {
  const {
    activeTicket,
    selectedSlot,
    settings,
    driverProfile,
    payActiveTicket,
    navigateDriver,
  } = useSmartPark();

  const [method, setMethod] = useState<PaymentMethod>('qris');
  const [ewalletProvider, setEwalletProvider] = useState<EWalletProvider>('GoPay');
  const [showQrisModal, setShowQrisModal] = useState(false);

  const slotCode = activeTicket?.slotCode ?? selectedSlot?.code ?? 'A2';
  const floor = activeTicket?.floor ?? selectedSlot?.floor ?? 1;
  const plateNumber = activeTicket?.plateNumber ?? driverProfile.plateNumber;
  const durationHours = activeTicket?.durationHours ?? 2;
  const hourlyRate = activeTicket?.hourlyRate ?? settings.hourlyRate;
  const totalAmount = durationHours * hourlyRate;
  const entryTime = activeTicket?.entryTimeLabel ?? '09.50 WIB';
  const exitTime = activeTicket?.exitTimeLabel ?? '11.45 WIB';

  const handlePay = () => {
    if (method === 'qris' && !showQrisModal) {
      setShowQrisModal(true);
      return;
    }
    const provider =
      method === 'qris'
        ? 'QRIS Instan'
        : method === 'ewallet'
        ? ewalletProvider
        : 'Pos Keluar Utama';
    const record = payActiveTicket(method, provider);
    if (record) {
      setShowQrisModal(false);
      navigateDriver('tiket');
    }
  };

  return (
    <DriverLayout
      title="Pembayaran"
      subtitle={settings.buildingName}
      showBack
      onBack={() => navigateDriver('tiket')}
      hideBottomNav
    >
      <div className="flex-1 flex flex-col justify-between gap-5 pb-6 max-w-2xl mx-auto w-full">
        <div className="flex flex-col gap-5">
          {/* Total Parking Fee Hero */}
          <section className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-5 text-center flex flex-col items-center gap-1 shadow-sm">
            <span className="font-body text-label-md text-light-on-surface-variant">
              Total biaya parkir
            </span>
            <span className="font-headline text-display-lg-mobile text-light-primary tabular-nums">
              {formatRupiah(totalAmount)}
            </span>
            <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
              Slot {slotCode} · Lantai {floor} · {plateNumber}
            </span>
          </section>

          {/* Session Breakdown */}
          <section className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-4 flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="font-body text-body-md text-light-on-surface-variant">
                Waktu masuk
              </span>
              <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                {entryTime}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-body text-body-md text-light-on-surface-variant">
                Waktu keluar
              </span>
              <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                {exitTime}
              </span>
            </div>
            <div className="border-t border-light-outline-variant pt-2.5 flex items-center justify-between">
              <span className="font-body text-body-md text-light-on-surface-variant">
                Durasi (dibulatkan)
              </span>
              <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                {durationHours} jam × {formatRupiah(hourlyRate)}
              </span>
            </div>
          </section>

          {/* Payment Methods */}
          <section className="flex flex-col gap-3">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Metode pembayaran
            </h2>

            <div
              className="flex flex-col gap-2.5"
              role="radiogroup"
              aria-label="Pilih metode pembayaran"
            >
              {/* QRIS */}
              <button
                type="button"
                role="radio"
                aria-checked={method === 'qris'}
                onClick={() => {
                  setMethod('qris');
                  setShowQrisModal(false);
                }}
                className={`w-full text-left rounded-md bg-light-surface-container-lowest p-4 flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                  method === 'qris'
                    ? 'border-2 border-light-primary'
                    : 'border border-light-outline-variant hover:border-light-primary'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded flex items-center justify-center shrink-0 ${
                      method === 'qris'
                        ? 'bg-light-surface-variant text-light-primary'
                        : 'bg-light-surface-container-low text-light-on-surface-variant'
                    }`}
                  >
                    <Icon name="qr_code_scanner" size={22} />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-headline text-headline-sm text-light-on-surface">
                      QRIS
                    </span>
                    <span className="font-body text-body-md text-light-on-surface-variant truncate">
                      Instan, bebas antre di pos keluar
                    </span>
                  </div>
                </div>
                <Icon
                  name={method === 'qris' ? 'radio_button_checked' : 'radio_button_unchecked'}
                  size={22}
                  filled={method === 'qris'}
                  className={
                    method === 'qris' ? 'text-light-primary' : 'text-light-on-surface-variant'
                  }
                />
              </button>

              {/* E-Wallet */}
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  role="radio"
                  aria-checked={method === 'ewallet'}
                  onClick={() => {
                    setMethod('ewallet');
                    setShowQrisModal(false);
                  }}
                  className={`w-full text-left rounded-md bg-light-surface-container-lowest p-4 flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                    method === 'ewallet'
                      ? 'border-2 border-light-primary'
                      : 'border border-light-outline-variant hover:border-light-primary'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded flex items-center justify-center shrink-0 ${
                        method === 'ewallet'
                          ? 'bg-light-surface-variant text-light-primary'
                          : 'bg-light-surface-container-low text-light-on-surface-variant'
                      }`}
                    >
                      <Icon name="account_balance_wallet" size={22} />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="font-headline text-headline-sm text-light-on-surface">
                        Dompet digital
                      </span>
                      <span className="font-body text-body-md text-light-on-surface-variant truncate">
                        GoPay, OVO, DANA, ShopeePay
                      </span>
                    </div>
                  </div>
                  <Icon
                    name={
                      method === 'ewallet' ? 'radio_button_checked' : 'radio_button_unchecked'
                    }
                    size={22}
                    filled={method === 'ewallet'}
                    className={
                      method === 'ewallet'
                        ? 'text-light-primary'
                        : 'text-light-on-surface-variant'
                    }
                  />
                </button>

                {method === 'ewallet' && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pl-2">
                    {EWALLETS.map((wallet) => (
                      <button
                        key={wallet}
                        type="button"
                        onClick={() => setEwalletProvider(wallet)}
                        className={`min-h-[40px] px-3 rounded font-body text-label-md transition-colors cursor-pointer ${
                          ewalletProvider === wallet
                            ? 'bg-light-primary text-light-on-primary'
                            : 'bg-light-surface-container-low border border-light-outline-variant text-light-on-surface'
                        }`}
                      >
                        {wallet}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Cash */}
              <button
                type="button"
                role="radio"
                aria-checked={method === 'cash'}
                onClick={() => {
                  setMethod('cash');
                  setShowQrisModal(false);
                }}
                className={`w-full text-left rounded-md bg-light-surface-container-lowest p-4 flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                  method === 'cash'
                    ? 'border-2 border-light-primary'
                    : 'border border-light-outline-variant hover:border-light-primary'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded flex items-center justify-center shrink-0 ${
                      method === 'cash'
                        ? 'bg-light-surface-variant text-light-primary'
                        : 'bg-light-surface-container-low text-light-on-surface-variant'
                    }`}
                  >
                    <Icon name="payments" size={22} />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-headline text-headline-sm text-light-on-surface">
                      Tunai di pos keluar
                    </span>
                    <span className="font-body text-body-md text-light-on-surface-variant truncate">
                      Bayar langsung ke petugas gerbang
                    </span>
                  </div>
                </div>
                <Icon
                  name={method === 'cash' ? 'radio_button_checked' : 'radio_button_unchecked'}
                  size={22}
                  filled={method === 'cash'}
                  className={
                    method === 'cash' ? 'text-light-primary' : 'text-light-on-surface-variant'
                  }
                />
              </button>
            </div>
          </section>

          {/* Inline QRIS Scan Card */}
          {showQrisModal && method === 'qris' && (
            <section className="rounded-lg bg-light-surface-container-lowest border border-light-primary p-5 flex flex-col items-center gap-3 text-center">
              <span className="font-headline text-headline-sm text-light-on-surface">
                Pindai QRIS SmartPark Sentra
              </span>
              <div className="p-3 rounded-md bg-light-surface-container-low border border-light-outline-variant">
                <QrCodeSvg
                  value={`QRIS|SMARTPARK|${slotCode}|${totalAmount}`}
                  className="w-36 h-36"
                  label="Kode QRIS Pembayaran SmartPark"
                />
              </div>
              <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                Nominal: {formatRupiah(totalAmount)}
              </span>
            </section>
          )}
        </div>

        {/* Primary Pay Button */}
        <button
          type="button"
          onClick={handlePay}
          className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container active:scale-[0.98] transition-all cursor-pointer"
        >
          <span>
            {showQrisModal && method === 'qris'
              ? 'Konfirmasi pembayaran QRIS'
              : 'Bayar sekarang'}
          </span>
          <Icon name={showQrisModal ? 'check_circle' : 'lock'} size={20} />
        </button>
      </div>
    </DriverLayout>
  );
};
