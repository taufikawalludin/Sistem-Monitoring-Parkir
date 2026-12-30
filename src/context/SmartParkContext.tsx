import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  createInitialSlots,
  INITIAL_ACTIVE_TICKET,
  INITIAL_DRIVER_PROFILE,
  INITIAL_HOURLY_OCCUPANCY,
  INITIAL_SETTINGS,
  INITIAL_TECH_TICKETS,
  INITIAL_TRANSACTIONS,
} from '../data/initialData';
import {
  ActiveTicket,
  AdminSection,
  AppMode,
  AppSettings,
  DriverProfile,
  DriverScreen,
  FloorNumber,
  formatWibTime,
  HourlyOccupancy,
  ParkingSlot,
  PaymentMethod,
  SlotStatus,
  TechnicianTicket,
  TransactionRecord,
} from '../types';

const STORAGE_KEY = 'smartpark_sentra_state_v1';

interface PersistedState {
  slots: ParkingSlot[];
  activeTicket: ActiveTicket | null;
  transactions: TransactionRecord[];
  techTickets: TechnicianTicket[];
  settings: AppSettings;
  driverProfile: DriverProfile;
  lastPaidTransaction: TransactionRecord | null;
}

interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'info' | 'warning' | 'error';
}

interface SmartParkContextValue {
  mode: AppMode;
  setMode: (mode: AppMode) => void;
  driverScreen: DriverScreen;
  navigateDriver: (screen: DriverScreen) => void;
  adminSection: AdminSection;
  setAdminSection: (section: AdminSection) => void;

  slots: ParkingSlot[];
  hourlyOccupancy: HourlyOccupancy[];
  activeTicket: ActiveTicket | null;
  lastPaidTransaction: TransactionRecord | null;
  transactions: TransactionRecord[];
  techTickets: TechnicianTicket[];
  settings: AppSettings;
  driverProfile: DriverProfile;

  selectedFloor: FloorNumber;
  setSelectedFloor: (floor: FloorNumber) => void;
  selectedSlotKey: string;
  setSelectedSlotKey: (key: string) => void;
  selectedSlot: ParkingSlot | undefined;

  now: number;
  toast: ToastMessage | null;
  showToast: (text: string, tone?: ToastMessage['tone']) => void;
  dismissToast: () => void;

  // Derived KPI counts
  counts: {
    total: number;
    available: number;
    occupied: number;
    reserved: number;
    offline: number;
    activeSensors: number;
    availablePct: number;
    occupancyPct: number;
    byFloor: Record<
      FloorNumber,
      { total: number; available: number; occupied: number; reserved: number; offline: number }
    >;
  };

  // Actions
  loginDriver: (email: string, name?: string) => void;
  loginAsGuest: () => void;
  logoutDriver: () => void;
  updateDriverProfile: (patch: Partial<DriverProfile>) => void;

  reserveSlot: (slotKey: string, plateNumber: string, durationHours: number) => ActiveTicket | null;
  checkInActiveTicket: () => void;
  cancelActiveTicket: () => void;
  payActiveTicket: (method: PaymentMethod, provider?: string) => TransactionRecord | null;
  clearLastPaidTransaction: () => void;

  updateSlotStatus: (slotKey: string, status: SlotStatus) => void;
  releaseSlotReservation: (slotKey: string) => void;
  createTechTicket: (slotKey: string, issue?: string) => TechnicianTicket | null;
  resolveTechTicket: (ticketId: string) => void;
  restoreSensor: (slotKey: string) => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  resetDemoData: () => void;
}

const SmartParkContext = createContext<SmartParkContextValue | null>(null);

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (Array.isArray(parsed.slots) && parsed.slots.length === 60) {
        return {
          slots: parsed.slots,
          activeTicket: parsed.activeTicket ?? null,
          transactions: Array.isArray(parsed.transactions)
            ? parsed.transactions
            : INITIAL_TRANSACTIONS,
          techTickets: Array.isArray(parsed.techTickets) ? parsed.techTickets : INITIAL_TECH_TICKETS,
          settings: { ...INITIAL_SETTINGS, ...(parsed.settings ?? {}) },
          driverProfile: { ...INITIAL_DRIVER_PROFILE, ...(parsed.driverProfile ?? {}) },
          lastPaidTransaction: parsed.lastPaidTransaction ?? null,
        };
      }
    }
  } catch {
    // Ignore storage parse errors and use defaults
  }

  return {
    slots: createInitialSlots(),
    activeTicket: INITIAL_ACTIVE_TICKET,
    transactions: INITIAL_TRANSACTIONS,
    techTickets: INITIAL_TECH_TICKETS,
    settings: INITIAL_SETTINGS,
    driverProfile: INITIAL_DRIVER_PROFILE,
    lastPaidTransaction: null,
  };
}

export const SmartParkProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [persisted, setPersisted] = useState<PersistedState>(loadInitialState);
  const [mode, setMode] = useState<AppMode>('driver');
  const [driverScreen, setDriverScreen] = useState<DriverScreen>('beranda');
  const [adminSection, setAdminSection] = useState<AdminSection>('monitoring');
  const [selectedFloor, setSelectedFloor] = useState<FloorNumber>(1);
  const [selectedSlotKey, setSelectedSlotKey] = useState<string>('L1-A2');
  const [now, setNow] = useState<number>(() => Date.now());
  const [toast, setToast] = useState<ToastMessage | null>(null);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // Ignore quota errors
    }
  }, [persisted]);

  // Live 1-second tick for timers and clock
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const showToast = useCallback((text: string, tone: ToastMessage['tone'] = 'info') => {
    setToast({ id: Date.now(), text, tone });
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => {
      setToast((prev) => (prev?.id === toast.id ? null : prev));
    }, 3400);
    return () => window.clearTimeout(t);
  }, [toast]);

  const navigateDriver = useCallback((screen: DriverScreen) => {
    setMode('driver');
    setDriverScreen(screen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const selectedSlot = useMemo(
    () => persisted.slots.find((s) => s.key === selectedSlotKey),
    [persisted.slots, selectedSlotKey]
  );

  const counts = useMemo(() => {
    const byFloor: Record<
      FloorNumber,
      { total: number; available: number; occupied: number; reserved: number; offline: number }
    > = {
      1: { total: 0, available: 0, occupied: 0, reserved: 0, offline: 0 },
      2: { total: 0, available: 0, occupied: 0, reserved: 0, offline: 0 },
      3: { total: 0, available: 0, occupied: 0, reserved: 0, offline: 0 },
    };

    let available = 0;
    let occupied = 0;
    let reserved = 0;
    let offline = 0;

    persisted.slots.forEach((slot) => {
      byFloor[slot.floor].total += 1;
      byFloor[slot.floor][slot.status] += 1;
      if (slot.status === 'available') available += 1;
      else if (slot.status === 'occupied') occupied += 1;
      else if (slot.status === 'reserved') reserved += 1;
      else offline += 1;
    });

    const total = persisted.slots.length;
    const activeSensors = total - offline;
    return {
      total,
      available,
      occupied,
      reserved,
      offline,
      activeSensors,
      availablePct: Math.round((available / total) * 100),
      occupancyPct: Number(((occupied / total) * 100).toFixed(1)),
      byFloor,
    };
  }, [persisted.slots]);

  const loginDriver = useCallback(
    (email: string, name?: string) => {
      const derivedName =
        name?.trim() ||
        email
          .split('@')[0]
          .replace(/[._-]+/g, ' ')
          .replace(/\b\w/g, (c) => c.toUpperCase()) ||
        'Raka';

      setPersisted((prev) => ({
        ...prev,
        driverProfile: {
          ...prev.driverProfile,
          email: email.trim() || prev.driverProfile.email,
          name: derivedName,
          isGuest: false,
        },
      }));
      setMode('driver');
      setDriverScreen('beranda');
      showToast(`Selamat datang kembali, ${derivedName}`, 'success');
    },
    [showToast]
  );

  const loginAsGuest = useCallback(() => {
    setPersisted((prev) => ({
      ...prev,
      driverProfile: { ...prev.driverProfile, isGuest: true },
    }));
    setMode('driver');
    setDriverScreen('beranda');
    showToast('Menampilkan ketersediaan slot secara langsung', 'info');
  }, [showToast]);

  const logoutDriver = useCallback(() => {
    setMode('driver');
    setDriverScreen('masuk');
  }, []);

  const updateDriverProfile = useCallback(
    (patch: Partial<DriverProfile>) => {
      setPersisted((prev) => ({
        ...prev,
        driverProfile: { ...prev.driverProfile, ...patch },
      }));
      showToast('Profil kendaraan diperbarui', 'success');
    },
    [showToast]
  );

  const reserveSlot = useCallback(
    (slotKey: string, plateNumber: string, durationHours: number): ActiveTicket | null => {
      const target = persisted.slots.find((s) => s.key === slotKey);
      if (!target || target.status !== 'available') {
        showToast('Slot ini sedang tidak tersedia. Silakan pilih slot lain.', 'warning');
        return null;
      }

      const cleanPlate = plateNumber.trim().toUpperCase() || persisted.driverProfile.plateNumber;
      const createdAt = Date.now();
      const expiresAt = createdAt + persisted.settings.holdMinutes * 60 * 1000;
      const exitDate = new Date(createdAt + durationHours * 60 * 60 * 1000);

      const newTicket: ActiveTicket = {
        id: `TKT-${String(Math.floor(1000 + Math.random() * 8999))}`,
        slotKey: target.key,
        slotCode: target.code,
        floor: target.floor,
        plateNumber: cleanPlate,
        durationHours,
        hourlyRate: persisted.settings.hourlyRate,
        createdAt,
        expiresAt,
        entryTimeLabel: formatWibTime(new Date(createdAt)),
        exitTimeLabel: formatWibTime(exitDate),
        status: 'reserved',
      };

      setPersisted((prev) => ({
        ...prev,
        activeTicket: newTicket,
        lastPaidTransaction: null,
        driverProfile: { ...prev.driverProfile, plateNumber: cleanPlate },
        slots: prev.slots.map((s) => {
          // If driver had an older reserved slot, free it
          if (prev.activeTicket && s.key === prev.activeTicket.slotKey && s.key !== slotKey) {
            return {
              ...s,
              status: 'available',
              vehiclePlate: undefined,
              reservedBy: undefined,
              reservedUntil: undefined,
            };
          }
          if (s.key === slotKey) {
            return {
              ...s,
              status: 'reserved',
              vehiclePlate: cleanPlate,
              reservedBy: prev.driverProfile.name,
              reservedUntil: expiresAt,
            };
          }
          return s;
        }),
      }));

      setSelectedSlotKey(slotKey);
      setSelectedFloor(target.floor);
      setDriverScreen('tiket');
      showToast(`Slot ${target.code} berhasil dipesan selama ${persisted.settings.holdMinutes} menit`, 'success');
      return newTicket;
    },
    [persisted.driverProfile.plateNumber, persisted.settings.holdMinutes, persisted.settings.hourlyRate, persisted.slots, showToast]
  );

  const checkInActiveTicket = useCallback(() => {
    setPersisted((prev) => {
      if (!prev.activeTicket) return prev;
      const nowTime = Date.now();
      return {
        ...prev,
        activeTicket: {
          ...prev.activeTicket,
          status: 'parked',
          entryTimeLabel: formatWibTime(new Date(nowTime)),
        },
        slots: prev.slots.map((s) =>
          s.key === prev.activeTicket?.slotKey
            ? {
                ...s,
                status: 'occupied',
                occupiedSince: formatWibTime(new Date(nowTime)),
                reservedUntil: undefined,
              }
            : s
        ),
      };
    });
    showToast('QR dipindai di gerbang masuk. Sesi parkir dimulai.', 'success');
  }, [showToast]);

  const cancelActiveTicket = useCallback(() => {
    setPersisted((prev) => {
      if (!prev.activeTicket) return prev;
      const slotKey = prev.activeTicket.slotKey;
      return {
        ...prev,
        activeTicket: null,
        slots: prev.slots.map((s) =>
          s.key === slotKey
            ? {
                ...s,
                status: 'available',
                vehiclePlate: undefined,
                reservedBy: undefined,
                reservedUntil: undefined,
                occupiedSince: undefined,
              }
            : s
        ),
      };
    });
    showToast('Reservasi dibatalkan dan slot dikembalikan menjadi kosong', 'info');
  }, [showToast]);

  const payActiveTicket = useCallback(
    (method: PaymentMethod, provider?: string): TransactionRecord | null => {
      const ticket = persisted.activeTicket;
      const fallbackSlot = selectedSlot ?? persisted.slots[1];
      const nowTime = new Date();
      const durationHours = ticket?.durationHours ?? 2;
      const hourlyRate = ticket?.hourlyRate ?? persisted.settings.hourlyRate;
      const amount = durationHours * hourlyRate;

      const record: TransactionRecord = {
        id: `TRX-${String(Date.now()).slice(-6)}`,
        ticketId: ticket?.id ?? 'TKT-9012',
        plateNumber: ticket?.plateNumber ?? persisted.driverProfile.plateNumber,
        slotCode: ticket?.slotCode ?? fallbackSlot.code,
        floor: ticket?.floor ?? fallbackSlot.floor,
        entryTime: ticket?.entryTimeLabel ?? '09.50 WIB',
        exitTime: ticket?.exitTimeLabel ?? '11.45 WIB',
        durationHours,
        amount,
        method,
        provider:
          provider ??
          (method === 'qris'
            ? 'QRIS Instan'
            : method === 'ewallet'
            ? 'GoPay'
            : 'Pos Keluar Utama'),
        paidAt: formatWibTime(nowTime),
        status: method === 'cash' ? 'Menunggu Pos' : 'Lunas',
      };

      setPersisted((prev) => ({
        ...prev,
        transactions: [record, ...prev.transactions],
        lastPaidTransaction: record,
        activeTicket: null,
        slots: prev.slots.map((s) =>
          ticket && s.key === ticket.slotKey
            ? {
                ...s,
                status: 'available',
                vehiclePlate: undefined,
                reservedBy: undefined,
                reservedUntil: undefined,
                occupiedSince: undefined,
              }
            : s
        ),
      }));

      showToast(
        method === 'cash'
          ? 'Kode bayar tunai siap ditunjukkan di pos keluar'
          : `Pembayaran ${record.id} berhasil diverifikasi`,
        'success'
      );
      return record;
    },
    [persisted.activeTicket, persisted.driverProfile.plateNumber, persisted.settings.hourlyRate, persisted.slots, selectedSlot, showToast]
  );

  const clearLastPaidTransaction = useCallback(() => {
    setPersisted((prev) => ({ ...prev, lastPaidTransaction: null }));
  }, []);

  const updateSlotStatus = useCallback(
    (slotKey: string, status: SlotStatus) => {
      setPersisted((prev) => ({
        ...prev,
        slots: prev.slots.map((s) => {
          if (s.key !== slotKey) return s;
          return {
            ...s,
            status,
            lastHeartbeat: status === 'offline' ? s.lastHeartbeat : 'Baru saja',
            sensorBattery: status === 'offline' ? 0 : Math.max(s.sensorBattery, 84),
            vehiclePlate:
              status === 'available' || status === 'offline' ? undefined : s.vehiclePlate ?? 'B 5012 JKT',
            reservedBy: status === 'reserved' ? s.reservedBy ?? 'Manual Admin' : undefined,
            reservedUntil:
              status === 'reserved'
                ? s.reservedUntil ?? Date.now() + prev.settings.holdMinutes * 60 * 1000
                : undefined,
            occupiedSince:
              status === 'occupied' ? s.occupiedSince ?? formatWibTime(new Date()) : undefined,
          };
        }),
      }));
      showToast(`Status slot ${slotKey.split('-')[1]} diperbarui`, 'success');
    },
    [showToast]
  );

  const releaseSlotReservation = useCallback(
    (slotKey: string) => {
      setPersisted((prev) => ({
        ...prev,
        activeTicket:
          prev.activeTicket?.slotKey === slotKey ? null : prev.activeTicket,
        slots: prev.slots.map((s) =>
          s.key === slotKey
            ? {
                ...s,
                status: 'available',
                vehiclePlate: undefined,
                reservedBy: undefined,
                reservedUntil: undefined,
              }
            : s
        ),
      }));
      showToast(`Reservasi slot ${slotKey.split('-')[1]} dilepas`, 'info');
    },
    [showToast]
  );

  const createTechTicket = useCallback(
    (slotKey: string, issue?: string): TechnicianTicket | null => {
      const slot = persisted.slots.find((s) => s.key === slotKey);
      if (!slot) return null;

      const existing = persisted.techTickets.find(
        (t) => t.slotKey === slotKey && t.status !== 'Selesai'
      );
      if (existing) {
        showToast(`Tiket teknisi ${existing.id} untuk slot ${slot.code} sudah aktif`, 'info');
        return existing;
      }

      const newTicket: TechnicianTicket = {
        id: `TEC-${String(Math.floor(100 + Math.random() * 899))}`,
        sensorId: slot.sensorId,
        slotKey: slot.key,
        slotCode: slot.code,
        floor: slot.floor,
        issue:
          issue ??
          'Node ESP32 tidak merespons heartbeat MQTT. Perlu pemeriksaan catu daya dan sinyal.',
        createdAt: formatWibTime(new Date()),
        status: 'Terbuka',
      };

      setPersisted((prev) => ({
        ...prev,
        techTickets: [newTicket, ...prev.techTickets],
      }));
      showToast(`Tiket teknisi ${newTicket.id} dibuat untuk sensor ${slot.code}`, 'success');
      return newTicket;
    },
    [persisted.slots, persisted.techTickets, showToast]
  );

  const resolveTechTicket = useCallback(
    (ticketId: string) => {
      setPersisted((prev) => {
        const ticket = prev.techTickets.find((t) => t.id === ticketId);
        return {
          ...prev,
          techTickets: prev.techTickets.map((t) =>
            t.id === ticketId ? { ...t, status: 'Selesai' } : t
          ),
          slots: ticket
            ? prev.slots.map((s) =>
                s.key === ticket.slotKey
                  ? {
                      ...s,
                      status: 'available',
                      sensorBattery: 96,
                      lastHeartbeat: 'Baru saja',
                    }
                  : s
              )
            : prev.slots,
        };
      });
      showToast('Tiket teknisi selesai dan sensor kembali online', 'success');
    },
    [showToast]
  );

  const restoreSensor = useCallback(
    (slotKey: string) => {
      setPersisted((prev) => ({
        ...prev,
        techTickets: prev.techTickets.map((t) =>
          t.slotKey === slotKey ? { ...t, status: 'Selesai' } : t
        ),
        slots: prev.slots.map((s) =>
          s.key === slotKey
            ? {
                ...s,
                status: 'available',
                sensorBattery: 98,
                lastHeartbeat: 'Baru saja',
              }
            : s
        ),
      }));
      showToast(`Sensor ${slotKey.split('-')[1]} kembali aktif & online`, 'success');
    },
    [showToast]
  );

  const updateSettings = useCallback(
    (patch: Partial<AppSettings>) => {
      setPersisted((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...patch },
      }));
      showToast('Pengaturan operasional disimpan', 'success');
    },
    [showToast]
  );

  const resetDemoData = useCallback(() => {
    const fresh: PersistedState = {
      slots: createInitialSlots(),
      activeTicket: INITIAL_ACTIVE_TICKET,
      transactions: INITIAL_TRANSACTIONS,
      techTickets: INITIAL_TECH_TICKETS,
      settings: INITIAL_SETTINGS,
      driverProfile: INITIAL_DRIVER_PROFILE,
      lastPaidTransaction: null,
    };
    setPersisted(fresh);
    setSelectedFloor(1);
    setSelectedSlotKey('L1-A2');
    showToast('Data simulasi dikembalikan ke kondisi awal', 'info');
  }, [showToast]);

  const value = useMemo<SmartParkContextValue>(
    () => ({
      mode,
      setMode,
      driverScreen,
      navigateDriver,
      adminSection,
      setAdminSection,
      slots: persisted.slots,
      hourlyOccupancy: INITIAL_HOURLY_OCCUPANCY,
      activeTicket: persisted.activeTicket,
      lastPaidTransaction: persisted.lastPaidTransaction,
      transactions: persisted.transactions,
      techTickets: persisted.techTickets,
      settings: persisted.settings,
      driverProfile: persisted.driverProfile,
      selectedFloor,
      setSelectedFloor,
      selectedSlotKey,
      setSelectedSlotKey,
      selectedSlot,
      now,
      toast,
      showToast,
      dismissToast,
      counts,
      loginDriver,
      loginAsGuest,
      logoutDriver,
      updateDriverProfile,
      reserveSlot,
      checkInActiveTicket,
      cancelActiveTicket,
      payActiveTicket,
      clearLastPaidTransaction,
      updateSlotStatus,
      releaseSlotReservation,
      createTechTicket,
      resolveTechTicket,
      restoreSensor,
      updateSettings,
      resetDemoData,
    }),
    [
      mode,
      driverScreen,
      navigateDriver,
      adminSection,
      persisted,
      selectedFloor,
      selectedSlotKey,
      selectedSlot,
      now,
      toast,
      showToast,
      dismissToast,
      counts,
      loginDriver,
      loginAsGuest,
      logoutDriver,
      updateDriverProfile,
      reserveSlot,
      checkInActiveTicket,
      cancelActiveTicket,
      payActiveTicket,
      clearLastPaidTransaction,
      updateSlotStatus,
      releaseSlotReservation,
      createTechTicket,
      resolveTechTicket,
      restoreSensor,
      updateSettings,
      resetDemoData,
    ]
  );

  return <SmartParkContext.Provider value={value}>{children}</SmartParkContext.Provider>;
};

export function useSmartPark() {
  const ctx = useContext(SmartParkContext);
  if (!ctx) {
    throw new Error('useSmartPark must be used inside SmartParkProvider');
  }
  return ctx;
}
