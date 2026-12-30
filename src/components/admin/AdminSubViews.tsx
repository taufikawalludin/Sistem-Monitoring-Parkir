import React, { useMemo, useState } from 'react';
import { useSmartPark } from '../../context/SmartParkContext';
import {
  FloorNumber,
  formatRupiah,
  PaymentMethod,
  SlotStatus,
  STATUS_META,
} from '../../types';
import { Icon } from '../Icon';

/* ---------------------- Manajemen Slot ---------------------- */
export const ManajemenSlotView: React.FC = () => {
  const { slots, updateSlotStatus } = useSmartPark();
  const [floorFilter, setFloorFilter] = useState<'all' | FloorNumber>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | SlotStatus>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return slots.filter((slot) => {
      if (floorFilter !== 'all' && slot.floor !== floorFilter) return false;
      if (statusFilter !== 'all' && slot.status !== statusFilter) return false;
      if (
        q &&
        !slot.code.toLowerCase().includes(q) &&
        !slot.sensorId.toLowerCase().includes(q) &&
        !(slot.vehiclePlate ?? '').toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [slots, floorFilter, statusFilter, query]);

  return (
    <div className="flex flex-col gap-4">
      {/* Filter Toolbar */}
      <div className="flex flex-col md:flex-row gap-3 justify-between">
        <div className="relative flex items-center flex-1 max-w-md">
          <Icon name="search" size={18} className="absolute left-3 text-light-on-surface-variant" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari kode slot, sensor, atau plat nomor..."
            className="w-full min-h-[42px] pl-10 pr-3 rounded bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="inline-flex rounded bg-light-surface-container-low p-1 gap-1 border border-light-outline-variant">
            {(['all', 1, 2, 3] as const).map((f) => (
              <button
                key={String(f)}
                type="button"
                onClick={() => setFloorFilter(f)}
                className={`px-3 py-1 rounded-sm font-body text-label-sm cursor-pointer whitespace-nowrap ${
                  floorFilter === f
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container-highest'
                }`}
              >
                {f === 'all' ? 'Semua lantai' : `L${f}`}
              </button>
            ))}
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | SlotStatus)}
            aria-label="Filter status slot"
            className="min-h-[42px] px-3 rounded bg-light-surface-container-lowest border border-light-outline-variant font-body text-label-md focus:border-light-primary focus:outline-none"
          >
            <option value="all">Semua status</option>
            <option value="available">Kosong (P)</option>
            <option value="occupied">Terisi (X)</option>
            <option value="reserved">Dipesan (R)</option>
            <option value="offline">Offline (?)</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[680px]">
          <thead>
            <tr className="border-b border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant font-body text-label-sm">
              <th className="py-3 px-4 font-semibold">Slot</th>
              <th className="py-3 px-4 font-semibold">Lantai</th>
              <th className="py-3 px-4 font-semibold">Sensor ESP32</th>
              <th className="py-3 px-4 font-semibold">Status</th>
              <th className="py-3 px-4 font-semibold">Kendaraan</th>
              <th className="py-3 px-4 font-semibold text-right">Ubah Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant font-body text-body-md">
            {filtered.map((slot) => {
              const meta = STATUS_META[slot.status];
              return (
                <tr key={slot.key} className="hover:bg-light-surface-container-low/60">
                  <td className="py-2.5 px-4 font-mono text-mono-sm text-light-on-surface">
                    {slot.code}
                  </td>
                  <td className="py-2.5 px-4 text-light-on-surface-variant">
                    Lantai {slot.floor}
                  </td>
                  <td className="py-2.5 px-4 font-mono text-label-sm text-light-on-surface-variant">
                    {slot.sensorId}
                  </td>
                  <td className="py-2.5 px-4">
                    <span
                      className={`inline-flex items-center gap-1.5 font-mono text-label-sm ${meta.softTextClass}`}
                    >
                      <span
                        className={`w-4 h-4 rounded-sm ${meta.bgClass} ${meta.textClass} inline-flex items-center justify-center text-[11px]`}
                      >
                        {meta.symbol}
                      </span>
                      {meta.label}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 font-mono text-label-sm text-light-on-surface tabular-nums">
                    {slot.vehiclePlate ?? '—'}
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    <select
                      value={slot.status}
                      onChange={(e) => updateSlotStatus(slot.key, e.target.value as SlotStatus)}
                      aria-label={`Ubah status slot ${slot.code}`}
                      className="min-h-[34px] px-2.5 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant font-body text-label-sm focus:border-light-primary focus:outline-none cursor-pointer"
                    >
                      <option value="available">Kosong (P)</option>
                      <option value="occupied">Terisi (X)</option>
                      <option value="reserved">Dipesan (R)</option>
                      <option value="offline">Offline (?)</option>
                    </select>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="py-8 text-center text-light-on-surface-variant">
                  Tidak ada slot yang sesuai dengan filter pencarian.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* ---------------------- Perangkat & Sensor ---------------------- */
export const PerangkatView: React.FC = () => {
  const {
    slots,
    techTickets,
    createTechTicket,
    resolveTechTicket,
    restoreSensor,
    showToast,
  } = useSmartPark();

  const offlineSlots = slots.filter((s) => s.status === 'offline');
  const lowBatterySlots = slots.filter((s) => s.status !== 'offline' && s.sensorBattery <= 76);

  return (
    <div className="flex flex-col gap-6">
      {/* Technician Tickets */}
      <section className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            Tiket teknisi lapangan
          </h2>
          <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
            {techTickets.filter((t) => t.status !== 'Selesai').length} terbuka
          </span>
        </div>

        {techTickets.length === 0 ? (
          <p className="font-body text-body-md text-light-on-surface-variant">
            Belum ada tiket teknisi dibuat. Klik &ldquo;Buat tiket teknisi&rdquo; pada sensor yang offline.
          </p>
        ) : (
          <div className="divide-y divide-light-outline-variant">
            {techTickets.map((ticket) => (
              <div
                key={ticket.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex flex-col gap-0.5 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-mono-sm text-light-on-surface">
                      {ticket.id}
                    </span>
                    <span className="font-body text-label-sm text-light-on-surface-variant">
                      · Slot {ticket.slotCode} (Lantai {ticket.floor}) · {ticket.createdAt}
                    </span>
                  </div>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {ticket.issue}
                  </p>
                </div>
                {ticket.status !== 'Selesai' ? (
                  <button
                    type="button"
                    onClick={() => resolveTechTicket(ticket.id)}
                    className="inline-flex items-center justify-center min-h-[38px] px-4 rounded bg-light-primary text-light-on-primary font-body text-label-sm hover:bg-light-primary-container cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Tandai selesai
                  </button>
                ) : (
                  <span className="font-mono text-label-sm text-slot-available shrink-0">
                    Selesai
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Offline Nodes */}
      <section className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            Sensor offline ({offlineSlots.length})
          </h2>
          <button
            type="button"
            onClick={() => showToast('Sinyal ping MQTT dikirim ke seluruh 60 node ESP32', 'info')}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-label-sm hover:border-light-primary cursor-pointer"
          >
            <Icon name="sync" size={16} />
            <span>Ping semua sensor</span>
          </button>
        </div>

        {offlineSlots.length === 0 ? (
          <div className="rounded bg-slot-available-bg/60 border border-slot-available/30 p-4 font-body text-body-md text-on-slot-available-bg">
            Seluruh 60 sensor ESP32 merespons heartbeat MQTT dengan baik.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {offlineSlots.map((slot) => (
              <div
                key={slot.key}
                className="rounded-md bg-light-error-container border border-light-error p-4 flex flex-col gap-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-headline text-headline-sm text-light-on-error-container">
                    {slot.sensorId} (Slot {slot.code})
                  </span>
                  <span className="font-mono text-label-sm text-light-on-error-container">
                    Offline
                  </span>
                </div>
                <span className="font-body text-label-sm text-light-on-error-container">
                  Lantai {slot.floor} · Terakhir terhubung {slot.lastHeartbeat}
                </span>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => createTechTicket(slot.key)}
                    className="min-h-[38px] px-3.5 rounded bg-light-surface-container-lowest text-light-error border border-light-error font-body text-label-sm cursor-pointer"
                  >
                    Buat tiket teknisi
                  </button>
                  <button
                    type="button"
                    onClick={() => restoreSensor(slot.key)}
                    className="min-h-[38px] px-3.5 rounded bg-light-error text-light-on-error font-body text-label-sm cursor-pointer"
                  >
                    Pulihkan online
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Low battery preventive monitor */}
      <section className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col gap-3">
        <h2 className="font-headline text-headline-sm text-light-on-surface">
          Perhatian baterai node ({lowBatterySlots.length})
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {lowBatterySlots.slice(0, 6).map((slot) => (
            <div
              key={slot.key}
              className="rounded bg-light-surface-container-low border border-light-outline-variant p-3 flex items-center justify-between gap-2"
            >
              <div>
                <div className="font-mono text-mono-sm text-light-on-surface">{slot.sensorId}</div>
                <div className="font-body text-label-sm text-light-on-surface-variant">
                  Slot {slot.code} · Lantai {slot.floor}
                </div>
              </div>
              <span className="font-mono text-mono-sm text-slot-reserved tabular-nums">
                {slot.sensorBattery}%
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

/* ---------------------- Transaksi ---------------------- */
export const TransaksiView: React.FC = () => {
  const { transactions } = useSmartPark();
  const [methodFilter, setMethodFilter] = useState<'all' | PaymentMethod>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return transactions.filter((trx) => {
      if (methodFilter !== 'all' && trx.method !== methodFilter) return false;
      if (
        q &&
        !trx.id.toLowerCase().includes(q) &&
        !trx.plateNumber.toLowerCase().includes(q) &&
        !trx.slotCode.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [transactions, methodFilter, query]);

  const totalRevenue = useMemo(
    () => filtered.reduce((sum, t) => sum + t.amount, 0),
    [filtered]
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col md:flex-row gap-3 justify-between">
        <div className="relative flex items-center flex-1 max-w-md">
          <Icon name="search" size={18} className="absolute left-3 text-light-on-surface-variant" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari ID transaksi, plat nomor, atau slot..."
            className="w-full min-h-[42px] pl-10 pr-3 rounded bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md focus:border-light-primary focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded bg-light-surface-container-low p-1 gap-1 border border-light-outline-variant">
            {(
              [
                ['all', 'Semua'],
                ['qris', 'QRIS'],
                ['ewallet', 'Dompet Digital'],
                ['cash', 'Tunai'],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setMethodFilter(value)}
                className={`px-3 py-1 rounded-sm font-body text-label-sm cursor-pointer whitespace-nowrap ${
                  methodFilter === value
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container-highest'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <span className="font-mono text-mono-sm text-light-primary tabular-nums whitespace-nowrap">
            Total: {formatRupiah(totalRevenue)}
          </span>
        </div>
      </div>

      <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[700px]">
          <thead>
            <tr className="border-b border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant font-body text-label-sm">
              <th className="py-3 px-4 font-semibold">ID Transaksi</th>
              <th className="py-3 px-4 font-semibold">Plat Nomor</th>
              <th className="py-3 px-4 font-semibold">Slot</th>
              <th className="py-3 px-4 font-semibold">Durasi</th>
              <th className="py-3 px-4 font-semibold">Metode</th>
              <th className="py-3 px-4 font-semibold">Status</th>
              <th className="py-3 px-4 font-semibold text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant font-body text-body-md">
            {filtered.map((trx) => (
              <tr key={trx.id} className="hover:bg-light-surface-container-low/60">
                <td className="py-3 px-4 font-mono text-mono-sm text-light-on-surface">
                  {trx.id}
                </td>
                <td className="py-3 px-4 font-mono text-label-sm text-light-on-surface tabular-nums">
                  {trx.plateNumber}
                </td>
                <td className="py-3 px-4 text-light-on-surface-variant">
                  {trx.slotCode} · L{trx.floor}
                </td>
                <td className="py-3 px-4 font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                  {trx.durationHours} jam
                </td>
                <td className="py-3 px-4 text-light-on-surface">
                  {trx.provider ?? trx.method}
                </td>
                <td className="py-3 px-4">
                  <span
                    className={`font-body text-label-sm ${
                      trx.status === 'Lunas' ? 'text-slot-available' : 'text-slot-reserved'
                    }`}
                  >
                    {trx.status}
                  </span>
                </td>
                <td className="py-3 px-4 font-mono text-mono-sm text-light-primary text-right tabular-nums">
                  {formatRupiah(trx.amount)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* ---------------------- Laporan ---------------------- */
export const LaporanView: React.FC = () => {
  const { counts, transactions, showToast } = useSmartPark();

  const totalRevenue = transactions.reduce((sum, t) => sum + t.amount, 0);
  const avgDuration =
    transactions.length > 0
      ? (
          transactions.reduce((sum, t) => sum + t.durationHours, 0) / transactions.length
        ).toFixed(1)
      : '0';

  const handleExportCsv = () => {
    const header = 'ID,Tiket,Plat,Slot,Lantai,DurasiJam,TotalRp,Metode,Status,Waktu\n';
    const rows = transactions
      .map(
        (t) =>
          `${t.id},${t.ticketId},"${t.plateNumber}",${t.slotCode},${t.floor},${t.durationHours},${t.amount},"${t.provider ?? t.method}",${t.status},"${t.paidAt}"`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'laporan-smartpark-sentra.csv';
    link.click();
    URL.revokeObjectURL(url);
    showToast('Laporan CSV berhasil diunduh', 'success');
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <article className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col gap-1">
          <span className="font-body text-label-md text-light-on-surface-variant">
            Total pendapatan hari ini
          </span>
          <span className="font-headline text-headline-lg text-light-primary tabular-nums">
            {formatRupiah(totalRevenue)}
          </span>
          <span className="font-body text-label-sm text-light-on-surface-variant tabular-nums">
            Dari {transactions.length} transaksi tercatat
          </span>
        </article>
        <article className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col gap-1">
          <span className="font-body text-label-md text-light-on-surface-variant">
            Rata-rata durasi parkir
          </span>
          <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            {avgDuration} jam
          </span>
          <span className="font-body text-label-sm text-light-on-surface-variant">
            Puncak kepadatan 12.00 WIB
          </span>
        </article>
        <article className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col gap-1">
          <span className="font-body text-label-md text-light-on-surface-variant">
            Okupansi saat ini
          </span>
          <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            {counts.occupancyPct}%
          </span>
          <span className="font-body text-label-sm text-light-on-surface-variant tabular-nums">
            {counts.occupied} dari {counts.total} slot terisi
          </span>
        </article>
      </div>

      <section className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            Utilisasi per lantai
          </h2>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 rounded bg-light-primary text-light-on-primary font-body text-label-md hover:bg-light-primary-container cursor-pointer whitespace-nowrap"
          >
            <Icon name="download" size={18} />
            <span>Unduh CSV</span>
          </button>
        </div>

        <div className="flex flex-col gap-4">
          {([1, 2, 3] as FloorNumber[]).map((floor) => {
            const fc = counts.byFloor[floor];
            const usedPct = Math.round(((fc.occupied + fc.reserved) / fc.total) * 100);
            return (
              <div key={floor} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between font-body text-label-md">
                  <span className="text-light-on-surface">Lantai {floor}</span>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    {fc.occupied} terisi · {fc.reserved} dipesan · {fc.available} kosong ({usedPct}%)
                  </span>
                </div>
                <div className="w-full h-3 rounded-full bg-light-surface-container-high overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      usedPct >= 75 ? 'bg-slot-reserved' : 'bg-light-primary'
                    }`}
                    style={{ width: `${usedPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

/* ---------------------- Pengaturan ---------------------- */
export const PengaturanView: React.FC = () => {
  const { settings, updateSettings, resetDemoData } = useSmartPark();
  const [buildingName, setBuildingName] = useState(settings.buildingName);
  const [hourlyRate, setHourlyRate] = useState(String(settings.hourlyRate));
  const [holdMinutes, setHoldMinutes] = useState(String(settings.holdMinutes));
  const [autoRelease, setAutoRelease] = useState(settings.autoReleaseExpired);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      buildingName: buildingName.trim() || settings.buildingName,
      hourlyRate: Math.max(1000, Number(hourlyRate) || settings.hourlyRate),
      holdMinutes: Math.max(5, Math.min(60, Number(holdMinutes) || settings.holdMinutes)),
      autoReleaseExpired: autoRelease,
    });
  };

  return (
    <div className="max-w-2xl flex flex-col gap-6">
      <form
        onSubmit={handleSubmit}
        className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col gap-4"
      >
        <h2 className="font-headline text-headline-sm text-light-on-surface">
          Parameter gedung & tarif
        </h2>

        <label className="flex flex-col gap-1.5">
          <span className="font-body text-label-md text-light-on-surface">Nama gedung</span>
          <input
            type="text"
            value={buildingName}
            onChange={(e) => setBuildingName(e.target.value)}
            className="min-h-[46px] px-3.5 rounded bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-body text-label-md text-light-on-surface">
              Tarif parkir per jam (Rp)
            </span>
            <input
              type="number"
              min={1000}
              step={500}
              value={hourlyRate}
              onChange={(e) => setHourlyRate(e.target.value)}
              className="min-h-[46px] px-3.5 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-sm focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-body text-label-md text-light-on-surface">
              Batas tahan reservasi (menit)
            </span>
            <input
              type="number"
              min={5}
              max={60}
              value={holdMinutes}
              onChange={(e) => setHoldMinutes(e.target.value)}
              className="min-h-[46px] px-3.5 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-sm focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
            />
          </label>
        </div>

        <label className="flex items-center justify-between gap-4 py-2 border-t border-light-outline-variant cursor-pointer">
          <div className="flex flex-col">
            <span className="font-body text-label-md text-light-on-surface">
              Lepas slot otomatis saat kedaluwarsa
            </span>
            <span className="font-body text-label-sm text-light-on-surface-variant">
              Kembalikan status menjadi Kosong (P) bila pengemudi belum memindai QR.
            </span>
          </div>
          <input
            type="checkbox"
            checked={autoRelease}
            onChange={(e) => setAutoRelease(e.target.checked)}
            className="w-5 h-5 accent-light-primary rounded cursor-pointer"
          />
        </label>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded bg-light-primary text-light-on-primary font-body text-label-md hover:bg-light-primary-container cursor-pointer"
          >
            <Icon name="save" size={18} />
            <span>Simpan pengaturan</span>
          </button>
        </div>
      </form>

      <section className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col">
          <h3 className="font-headline text-headline-sm text-light-on-surface">
            Reset data simulasi
          </h3>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Kembalikan kondisi 60 slot, sensor C4 offline, dan riwayat awal gedung.
          </p>
        </div>
        <button
          type="button"
          onClick={resetDemoData}
          className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 rounded bg-light-surface-container-low border border-light-outline-variant text-light-error font-body text-label-md hover:bg-light-error-container/40 cursor-pointer whitespace-nowrap"
        >
          <Icon name="restart_alt" size={18} />
          <span>Reset data</span>
        </button>
      </section>
    </div>
  );
};
