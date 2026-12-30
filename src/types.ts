export type SlotStatus = 'available' | 'occupied' | 'reserved' | 'offline';

export type FloorNumber = 1 | 2 | 3;

export type AppMode = 'driver' | 'admin';

export type DriverScreen =
  | 'masuk'
  | 'beranda'
  | 'peta'
  | 'reservasi'
  | 'tiket'
  | 'pembayaran'
  | 'akun';

export type AdminSection =
  | 'monitoring'
  | 'manajemen-slot'
  | 'perangkat'
  | 'transaksi'
  | 'laporan'
  | 'pengaturan';

export type PaymentMethod = 'qris' | 'ewallet' | 'cash';

export type EWalletProvider = 'GoPay' | 'OVO' | 'DANA' | 'ShopeePay';

export interface ParkingSlot {
  id: string; // e.g., "A2" on L1, "2-A2" internally or code "A2" with floor
  key: string; // unique "L1-A2"
  code: string; // "A1".."D5"
  floor: FloorNumber;
  row: 'A' | 'B' | 'C' | 'D';
  column: 1 | 2 | 3 | 4 | 5;
  status: SlotStatus;
  feature?: string;
  sensorId: string;
  sensorBattery: number;
  lastHeartbeat: string;
  vehiclePlate?: string;
  reservedBy?: string;
  reservedUntil?: number; // timestamp ms
  occupiedSince?: string;
}

export interface ActiveTicket {
  id: string;
  slotKey: string;
  slotCode: string;
  floor: FloorNumber;
  plateNumber: string;
  durationHours: number;
  hourlyRate: number;
  createdAt: number;
  expiresAt: number;
  entryTimeLabel: string;
  exitTimeLabel: string;
  status: 'reserved' | 'parked' | 'paid' | 'cancelled';
}

export interface TransactionRecord {
  id: string;
  ticketId: string;
  plateNumber: string;
  slotCode: string;
  floor: FloorNumber;
  entryTime: string;
  exitTime: string;
  durationHours: number;
  amount: number;
  method: PaymentMethod;
  provider?: string;
  paidAt: string;
  status: 'Lunas' | 'Menunggu Pos';
}

export interface TechnicianTicket {
  id: string;
  sensorId: string;
  slotKey: string;
  slotCode: string;
  floor: FloorNumber;
  issue: string;
  createdAt: string;
  status: 'Terbuka' | 'Ditangani' | 'Selesai';
}

export interface HourlyOccupancy {
  hour: string;
  percentage: number;
  isPeak?: boolean;
}

export interface AppSettings {
  buildingName: string;
  hourlyRate: number;
  holdMinutes: number;
  autoReleaseExpired: boolean;
}

export interface DriverProfile {
  name: string;
  email: string;
  phone: string;
  plateNumber: string;
  isGuest: boolean;
}

export const STATUS_META: Record<
  SlotStatus,
  {
    symbol: string;
    label: string;
    bgClass: string;
    textClass: string;
    softBgClass: string;
    softTextClass: string;
    borderClass: string;
  }
> = {
  available: {
    symbol: 'P',
    label: 'Kosong',
    bgClass: 'bg-slot-available',
    textClass: 'text-on-slot-available',
    softBgClass: 'bg-slot-available-bg',
    softTextClass: 'text-on-slot-available-bg',
    borderClass: 'border-slot-available/30',
  },
  occupied: {
    symbol: 'X',
    label: 'Terisi',
    bgClass: 'bg-slot-occupied',
    textClass: 'text-on-slot-occupied',
    softBgClass: 'bg-slot-occupied-bg',
    softTextClass: 'text-on-slot-occupied-bg',
    borderClass: 'border-slot-occupied/30',
  },
  reserved: {
    symbol: 'R',
    label: 'Dipesan',
    bgClass: 'bg-slot-reserved',
    textClass: 'text-on-slot-reserved',
    softBgClass: 'bg-slot-reserved-bg',
    softTextClass: 'text-on-slot-reserved-bg',
    borderClass: 'border-slot-reserved/30',
  },
  offline: {
    symbol: '?',
    label: 'Offline',
    bgClass: 'bg-slot-offline',
    textClass: 'text-on-slot-offline',
    softBgClass: 'bg-slot-offline-bg',
    softTextClass: 'text-on-slot-offline-bg',
    borderClass: 'border-slot-offline/30',
  },
};

export function formatRupiah(amount: number): string {
  return `Rp${Math.round(amount).toLocaleString('id-ID')}`;
}

export function formatCountdown(msRemaining: number): string {
  const totalSeconds = Math.max(0, Math.floor(msRemaining / 1000));
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatWibTime(date: Date): string {
  const h = String(date.getHours()).padStart(2, '0');
  const m = String(date.getMinutes()).padStart(2, '0');
  return `${h}.${m} WIB`;
}
