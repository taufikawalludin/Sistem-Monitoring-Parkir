import React, { useState } from 'react';
import { useSmartPark } from '../../context/SmartParkContext';
import { Icon } from '../Icon';

export const MasukScreen: React.FC = () => {
  const {
    loginDriver,
    loginAsGuest,
    setMode,
    counts,
    settings,
    driverProfile,
    showToast,
  } = useSmartPark();

  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState(driverProfile.email || 'raka@email.com');
  const [password, setPassword] = useState('smartpark2026');
  const [showPassword, setShowPassword] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      showToast('Masukkan email atau nomor HP terlebih dahulu', 'warning');
      return;
    }
    if (isRegisterMode && !name.trim()) {
      showToast('Masukkan nama lengkap Anda untuk mendaftar', 'warning');
      return;
    }
    loginDriver(email, isRegisterMode ? name : undefined);
  };

  return (
    <div className="min-h-screen flex flex-col lg:grid lg:grid-cols-12 bg-light-surface text-light-on-surface">
      {/* Emerald Brand Hero Header / Left Panel on Desktop */}
      <header className="lg:col-span-6 bg-light-primary text-light-on-primary px-4 sm:px-8 lg:px-14 pt-10 pb-8 lg:py-16 rounded-b-xl lg:rounded-none flex flex-col justify-between relative overflow-hidden">
        <div className="flex items-center justify-between mb-8 lg:mb-12">
          <div className="inline-flex items-center gap-3">
            <div className="w-11 h-11 rounded bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shadow-sm">
              <span className="font-headline text-headline-md leading-none">P</span>
            </div>
            <div className="flex flex-col">
              <span className="font-headline text-headline-sm text-light-on-primary">
                SmartPark
              </span>
              <span className="font-body text-label-sm text-light-on-primary-container">
                IoT Real-Time Parking
              </span>
            </div>
          </div>

          <span className="font-mono text-label-sm text-light-on-primary-container tabular-nums">
            {counts.available}/{counts.total} Kosong
          </span>
        </div>

        <div className="max-w-lg my-auto">
          <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-light-on-primary text-balance mb-3">
            Parkir cepat tanpa berputar.
          </h1>
          <p className="font-body text-body-md lg:text-body-lg text-light-on-primary-container text-pretty">
            Pantau slot kosong secara real-time di {settings.buildingName} dan pesan tempat
            sebelum tiba di gedung.
          </p>

          {/* Desktop subtle live summary */}
          <div className="hidden lg:grid grid-cols-3 gap-4 mt-10 pt-8 border-t border-light-on-primary-container/20">
            <div>
              <span className="font-headline text-headline-lg text-light-on-primary tabular-nums block">
                {counts.total}
              </span>
              <span className="font-body text-label-sm text-light-on-primary-container">
                Total slot aktif
              </span>
            </div>
            <div>
              <span className="font-headline text-headline-lg text-light-secondary-container tabular-nums block">
                {counts.available}
              </span>
              <span className="font-body text-label-sm text-light-on-primary-container">
                Siap dipesan
              </span>
            </div>
            <div>
              <span className="font-headline text-headline-lg text-light-on-primary tabular-nums block">
                3
              </span>
              <span className="font-body text-label-sm text-light-on-primary-container">
                Lantai terpantau
              </span>
            </div>
          </div>
        </div>

        <div className="hidden lg:flex items-center justify-between pt-8 text-light-on-primary-container font-body text-label-sm">
          <span>Sensor ESP32 MQTT</span>
          <button
            type="button"
            onClick={() => setMode('admin')}
            className="inline-flex items-center gap-1.5 text-light-secondary-container hover:underline cursor-pointer"
          >
            <span>Buka Panel Admin IoT</span>
            <Icon name="arrow_forward" size={16} />
          </button>
        </div>
      </header>

      {/* Auth Form Card / Right Panel on Desktop */}
      <main className="lg:col-span-6 flex-1 px-4 sm:px-8 lg:px-14 py-6 lg:py-16 flex flex-col justify-between lg:justify-center gap-6 max-w-xl mx-auto w-full">
        <div>
          <h2 className="hidden lg:block font-headline text-headline-lg text-light-on-surface mb-1">
            {isRegisterMode ? 'Buat akun SmartPark' : 'Masuk ke akun'}
          </h2>
          <p className="hidden lg:block font-body text-body-md text-light-on-surface-variant mb-6">
            {isRegisterMode
              ? 'Daftar sekali untuk reservasi instan dan riwayat parkir digital.'
              : 'Gunakan email atau nomor HP terdaftar untuk mengelola tiket Anda.'}
          </p>

          <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
            {isRegisterMode && (
              <label className="flex flex-col gap-1.5 w-full">
                <span className="font-body text-label-md text-light-on-surface">
                  Nama lengkap
                </span>
                <div className="relative flex items-center">
                  <Icon
                    name="person"
                    size={20}
                    className="absolute left-3.5 text-light-on-surface-variant"
                  />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Raka Pratama"
                    className="w-full min-h-[48px] pl-11 pr-4 py-2.5 rounded bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-lg text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                  />
                </div>
              </label>
            )}

            <label className="flex flex-col gap-1.5 w-full">
              <span className="font-body text-label-md text-light-on-surface">
                Email atau Nomor HP
              </span>
              <div className="relative flex items-center">
                <Icon
                  name="mail"
                  size={20}
                  className="absolute left-3.5 text-light-on-surface-variant"
                />
                <input
                  type="text"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setResetSent(false);
                  }}
                  placeholder="raka@email.com"
                  inputMode="email"
                  className="w-full min-h-[48px] pl-11 pr-4 py-2.5 rounded bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-lg text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                />
              </div>
            </label>

            <div className="flex flex-col gap-1.5 w-full">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="password-input"
                  className="font-body text-label-md text-light-on-surface"
                >
                  Kata sandi
                </label>
                {!isRegisterMode && (
                  <button
                    type="button"
                    onClick={() => {
                      setResetSent(true);
                      showToast('Tautan atur ulang kata sandi dikirim ke email Anda', 'info');
                    }}
                    className="font-body text-label-sm text-light-primary hover:underline cursor-pointer"
                  >
                    Lupa kata sandi?
                  </button>
                )}
              </div>
              <div className="relative flex items-center">
                <Icon
                  name="lock"
                  size={20}
                  className="absolute left-3.5 text-light-on-surface-variant"
                />
                <input
                  id="password-input"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  autoComplete={isRegisterMode ? 'new-password' : 'current-password'}
                  className="w-full min-h-[48px] pl-11 pr-12 py-2.5 rounded bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-lg text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                  className="absolute right-1.5 w-10 h-10 rounded flex items-center justify-center text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
                >
                  <Icon name={showPassword ? 'visibility_off' : 'visibility'} size={20} />
                </button>
              </div>
              {resetSent && (
                <p className="font-body text-label-sm text-slot-available">
                  Instruksi pemulihan kata sandi telah dikirim ke {email || 'email Anda'}.
                </p>
              )}
            </div>

            <div className="flex flex-col gap-3 pt-2">
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container active:scale-[0.98] transition-all cursor-pointer"
              >
                <span>{isRegisterMode ? 'Daftar & masuk' : 'Masuk ke SmartPark'}</span>
                <Icon name="arrow_forward" size={20} />
              </button>

              <button
                type="button"
                onClick={() => setIsRegisterMode((prev) => !prev)}
                className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded bg-light-surface-container-lowest text-light-primary border border-light-outline-variant font-body text-label-lg hover:bg-light-surface-container-low active:scale-[0.98] transition-all cursor-pointer"
              >
                <span>
                  {isRegisterMode ? 'Sudah punya akun? Masuk' : 'Daftar akun baru'}
                </span>
              </button>
            </div>
          </form>
        </div>

        {/* Guest Quick Access Banner */}
        <div className="flex flex-col gap-3">
          <div className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded bg-slot-available-bg text-on-slot-available-bg flex items-center justify-center shrink-0">
                <Icon name="local_parking" size={20} />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-body text-label-md text-light-on-surface">
                  Sedang terburu-buru?
                </span>
                <span className="font-body text-body-md text-light-on-surface-variant truncate">
                  Cek ketersediaan slot tanpa masuk
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={loginAsGuest}
              className="inline-flex items-center justify-center min-h-[44px] px-3 rounded font-body text-label-md text-light-primary hover:bg-light-surface-variant shrink-0 cursor-pointer whitespace-nowrap"
            >
              Lihat slot
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMode('admin')}
            className="lg:hidden inline-flex items-center justify-center gap-1.5 min-h-[44px] font-body text-label-md text-light-on-surface-variant hover:text-light-primary cursor-pointer"
          >
            <Icon name="monitoring" size={18} />
            <span>Masuk ke Panel Admin IoT</span>
          </button>
        </div>
      </main>
    </div>
  );
};
