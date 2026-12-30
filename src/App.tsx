/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AkunScreen } from './components/driver/AkunScreen';
import { BerandaScreen } from './components/driver/BerandaScreen';
import { MasukScreen } from './components/driver/MasukScreen';
import { PembayaranScreen } from './components/driver/PembayaranScreen';
import { PetaSlotScreen } from './components/driver/PetaSlotScreen';
import { ReservasiScreen } from './components/driver/ReservasiScreen';
import { TiketAktifScreen } from './components/driver/TiketAktifScreen';
import { Toast } from './components/Toast';
import { SmartParkProvider, useSmartPark } from './context/SmartParkContext';

const SmartParkRouter: React.FC = () => {
  const { mode, driverScreen } = useSmartPark();

  if (mode === 'admin') {
    return (
      <>
        <AdminDashboard />
        <Toast />
      </>
    );
  }

  return (
    <>
      {driverScreen === 'masuk' && <MasukScreen />}
      {driverScreen === 'beranda' && <BerandaScreen />}
      {driverScreen === 'peta' && <PetaSlotScreen />}
      {driverScreen === 'reservasi' && <ReservasiScreen />}
      {driverScreen === 'tiket' && <TiketAktifScreen />}
      {driverScreen === 'pembayaran' && <PembayaranScreen />}
      {driverScreen === 'akun' && <AkunScreen />}
      <Toast />
    </>
  );
};

export default function App() {
  return (
    <SmartParkProvider>
      <SmartParkRouter />
    </SmartParkProvider>
  );
}
