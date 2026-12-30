import {
  ActiveTicket,
  AppSettings,
  DriverProfile,
  FloorNumber,
  HourlyOccupancy,
  ParkingSlot,
  SlotStatus,
  TechnicianTicket,
  TransactionRecord,
} from '../types';

const ROWS: Array<'A' | 'B' | 'C' | 'D'> = ['A', 'B', 'C', 'D'];
const COLS: Array<1 | 2 | 3 | 4 | 5> = [1, 2, 3, 4, 5];

/**
 * Exact floor layouts matching the SmartPark Stitch exports:
 * Total: 60 slots (27 Kosong, 28 Terisi, 4 Dipesan, 1 Offline)
 * - Lantai 1: 8 Kosong, 9 Terisi, 2 Dipesan, 1 Offline (C4)
 * - Lantai 2: 5 Kosong, 13 Terisi, 2 Dipesan, 0 Offline
 * - Lantai 3: 14 Kosong, 6 Terisi, 0 Dipesan, 0 Offline
 */
const FLOOR_STATUS_MAPS: Record<FloorNumber, Record<string, SlotStatus>> = {
  1: {
    A1: 'occupied',
    A2: 'available',
    A3: 'occupied',
    A4: 'occupied',
    A5: 'available',
    B1: 'reserved',
    B2: 'occupied',
    B3: 'available',
    B4: 'occupied',
    B5: 'occupied',
    C1: 'available',
    C2: 'occupied',
    C3: 'available',
    C4: 'offline',
    C5: 'available',
    D1: 'occupied',
    D2: 'reserved',
    D3: 'occupied',
    D4: 'available',
    D5: 'available',
  },
  2: {
    A1: 'occupied',
    A2: 'occupied',
    A3: 'available',
    A4: 'occupied',
    A5: 'occupied',
    B1: 'occupied',
    B2: 'reserved',
    B3: 'occupied',
    B4: 'available',
    B5: 'occupied',
    C1: 'occupied',
    C2: 'available',
    C3: 'occupied',
    C4: 'reserved',
    C5: 'available',
    D1: 'occupied',
    D2: 'occupied',
    D3: 'occupied',
    D4: 'occupied',
    D5: 'available',
  },
  3: {
    A1: 'available',
    A2: 'available',
    A3: 'occupied',
    A4: 'available',
    A5: 'available',
    B1: 'occupied',
    B2: 'available',
    B3: 'available',
    B4: 'occupied',
    B5: 'available',
    C1: 'available',
    C2: 'occupied',
    C3: 'available',
    C4: 'available',
    C5: 'available',
    D1: 'occupied',
    D2: 'available',
    D3: 'occupied',
    D4: 'available',
    D5: 'available',
  },
};

const SAMPLE_PLATES = [
  'B 4821 KLA',
  'D 1920 RTY',
  'B 8832 SJA',
  'F 2219 BNM',
  'B 3011 HQP',
  'L 5540 YZA',
  'B 7721 MNB',
  'AB 1409 KL',
  'B 6392 VXZ',
  'B 9024 WRS',
  'D 7418 PQR',
  'B 2175 JKL',
  'B 4412 EFG',
  'F 8801 ZXC',
];

const SLOT_FEATURES: Record<string, string> = {
  'L1-A2': 'Dekat lift utama',
  'L1-A5': 'Dekat tangga darurat',
  'L1-B3': 'Akses mudah kursi roda',
  'L1-C1': 'Dekat pos gerbang masuk',
  'L2-A3': 'Dekat lift utama',
  'L2-B4': 'Area teduh dekat koridor',
  'L3-A1': 'Dekat lift utama',
  'L3-A2': 'Area lega & mudah manuver',
  'L3-B2': 'Atap terlindung kanopi',
};

export const FLOOR_META: Record<
  FloorNumber,
  { name: string; subtitle: string; gateInfo: string; liftInfo: string }
> = {
  1: {
    name: 'Lantai 1',
    subtitle: 'Dekat lobi',
    gateInfo: 'Masuk Gerbang Utama',
    liftInfo: 'Lift Utama & Lobi',
  },
  2: {
    name: 'Lantai 2',
    subtitle: 'Akses koridor kantor',
    gateInfo: 'Ramp Naik Lantai 2',
    liftInfo: 'Lift Barat & Timur',
  },
  3: {
    name: 'Lantai 3',
    subtitle: 'Area atap berkanopi',
    gateInfo: 'Ramp Naik Lantai 3',
    liftInfo: 'Lift Timur',
  },
};

export function createInitialSlots(now = Date.now()): ParkingSlot[] {
  const slots: ParkingSlot[] = [];
  let plateIdx = 0;

  ([1, 2, 3] as FloorNumber[]).forEach((floor) => {
    const statusMap = FLOOR_STATUS_MAPS[floor];
    ROWS.forEach((row) => {
      COLS.forEach((column) => {
        const code = `${row}${column}`;
        const key = `L${floor}-${code}`;
        const status = statusMap[code];
        const sensorNum = String((floor - 1) * 20 + ROWS.indexOf(row) * 5 + column).padStart(
          2,
          '0'
        );
        const sensorId = `ESP32-L${floor}-${sensorNum}`;

        const slot: ParkingSlot = {
          id: code,
          key,
          code,
          floor,
          row,
          column,
          status,
          feature: SLOT_FEATURES[key] ?? (row === 'A' ? 'Baris dekat lift' : 'Area reguler mobil'),
          sensorId,
          sensorBattery: status === 'offline' ? 0 : 72 + ((floor * 7 + column * 5) % 27),
          lastHeartbeat: status === 'offline' ? '09.12 WIB' : '3 detik lalu',
        };

        if (status === 'occupied') {
          slot.vehiclePlate = SAMPLE_PLATES[plateIdx % SAMPLE_PLATES.length];
          plateIdx += 1;
          slot.occupiedSince = `${String(7 + (plateIdx % 3)).padStart(2, '0')}.${String(
            10 + ((plateIdx * 7) % 45)
          ).padStart(2, '0')} WIB`;
        }

        if (status === 'reserved') {
          if (key === 'L1-B1') {
            slot.vehiclePlate = 'B 7742 HND';
            slot.reservedBy = 'Nadia Kusuma';
            slot.reservedUntil = now + 3 * 60 * 1000; // 3 mins left matching Admin alert
          } else {
            slot.vehiclePlate = `B ${3100 + floor * 120 + column * 17} SPK`;
            slot.reservedBy = floor === 1 ? 'Dimas Saputra' : 'Bagus Pratama';
            slot.reservedUntil = now + (9 + floor * 2) * 60 * 1000;
          }
        }

        slots.push(slot);
      });
    });
  });

  return slots;
}

export const INITIAL_SETTINGS: AppSettings = {
  buildingName: 'Gedung Parkir Sentra',
  hourlyRate: 5000,
  holdMinutes: 15,
  autoReleaseExpired: true,
};

export const INITIAL_DRIVER_PROFILE: DriverProfile = {
  name: 'Raka',
  email: 'raka@email.com',
  phone: '0812-3456-7890',
  plateNumber: 'B 1234 XYZ',
  isGuest: false,
};

export const INITIAL_HOURLY_OCCUPANCY: HourlyOccupancy[] = [
  { hour: '07.00', percentage: 20 },
  { hour: '08.00', percentage: 35 },
  { hour: '09.00', percentage: 52 },
  { hour: '10.00', percentage: 61 },
  { hour: '11.00', percentage: 70 },
  { hour: '12.00', percentage: 82, isPeak: true },
  { hour: '13.00', percentage: 76 },
  { hour: '14.00', percentage: 64 },
  { hour: '15.00', percentage: 55 },
];

export const INITIAL_TRANSACTIONS: TransactionRecord[] = [
  {
    id: 'TRX-240901',
    ticketId: 'TKT-8921',
    plateNumber: 'B 4821 KLA',
    slotCode: 'A1',
    floor: 1,
    entryTime: '07.30 WIB',
    exitTime: '09.20 WIB',
    durationHours: 2,
    amount: 10000,
    method: 'qris',
    provider: 'QRIS Instan',
    paidAt: '09.20 WIB',
    status: 'Lunas',
  },
  {
    id: 'TRX-240902',
    ticketId: 'TKT-8922',
    plateNumber: 'D 1920 RTY',
    slotCode: 'B4',
    floor: 1,
    entryTime: '08.00 WIB',
    exitTime: '09.05 WIB',
    durationHours: 2,
    amount: 10000,
    method: 'ewallet',
    provider: 'GoPay',
    paidAt: '09.05 WIB',
    status: 'Lunas',
  },
  {
    id: 'TRX-240903',
    ticketId: 'TKT-8923',
    plateNumber: 'B 8832 SJA',
    slotCode: 'C3',
    floor: 2,
    entryTime: '06.45 WIB',
    exitTime: '09.35 WIB',
    durationHours: 3,
    amount: 15000,
    method: 'qris',
    provider: 'QRIS Instan',
    paidAt: '09.35 WIB',
    status: 'Lunas',
  },
  {
    id: 'TRX-240904',
    ticketId: 'TKT-8924',
    plateNumber: 'F 2219 BNM',
    slotCode: 'A4',
    floor: 3,
    entryTime: '08.15 WIB',
    exitTime: '09.10 WIB',
    durationHours: 1,
    amount: 5000,
    method: 'cash',
    provider: 'Pos Keluar 1',
    paidAt: '09.10 WIB',
    status: 'Lunas',
  },
  {
    id: 'TRX-240905',
    ticketId: 'TKT-8925',
    plateNumber: 'B 3011 HQP',
    slotCode: 'D1',
    floor: 2,
    entryTime: '07.00 WIB',
    exitTime: '09.38 WIB',
    durationHours: 3,
    amount: 15000,
    method: 'ewallet',
    provider: 'OVO',
    paidAt: '09.38 WIB',
    status: 'Lunas',
  },
];

export const INITIAL_ACTIVE_TICKET: ActiveTicket | null = null;

export const INITIAL_TECH_TICKETS: TechnicianTicket[] = [];
