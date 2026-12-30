import React, { useMemo } from 'react';

interface QrCodeSvgProps {
  value: string;
  className?: string;
  label?: string;
}

/**
 * Generates a crisp deterministic QR-style vector matrix matching the Tiket Aktif design.
 */
export const QrCodeSvg: React.FC<QrCodeSvgProps> = ({
  value,
  className = 'w-40 h-40',
  label = 'Kode QR Tiket Parkir',
}) => {
  const modules = useMemo(() => {
    // Simple deterministic hash from string
    let seed = 2166136261;
    for (let i = 0; i < value.length; i++) {
      seed ^= value.charCodeAt(i);
      seed = Math.imul(seed, 16777619);
    }
    const rand = () => {
      seed ^= seed << 13;
      seed ^= seed >>> 17;
      seed ^= seed << 5;
      return ((seed >>> 0) % 1000) / 1000;
    };

    const grid = 15;
    const cells: Array<{ x: number; y: number }> = [];

    const inFinder = (x: number, y: number) =>
      (x < 5 && y < 5) || (x >= grid - 5 && y < 5) || (x < 5 && y >= grid - 5);

    for (let y = 0; y < grid; y++) {
      for (let x = 0; x < grid; x++) {
        if (inFinder(x, y)) continue;
        // Timing pattern
        if ((x === 5 && y % 2 === 0) || (y === 5 && x % 2 === 0)) {
          cells.push({ x, y });
          continue;
        }
        if (rand() > 0.44) {
          cells.push({ x, y });
        }
      }
    }
    return cells;
  }, [value]);

  const size = 120;
  const cell = 6.4;
  const offset = 12;

  return (
    <svg
      className={`${className} text-light-on-surface`}
      viewBox={`0 0 ${size} ${size}`}
      fill="currentColor"
      role="img"
      aria-label={label}
    >
      {/* Top-Left Finder */}
      <rect
        x="8"
        y="8"
        width="30"
        height="30"
        rx="3"
        fill="none"
        stroke="currentColor"
        strokeWidth="5.5"
      />
      <rect x="16" y="16" width="14" height="14" rx="1.5" />

      {/* Top-Right Finder */}
      <rect
        x="82"
        y="8"
        width="30"
        height="30"
        rx="3"
        fill="none"
        stroke="currentColor"
        strokeWidth="5.5"
      />
      <rect x="90" y="16" width="14" height="14" rx="1.5" />

      {/* Bottom-Left Finder */}
      <rect
        x="8"
        y="82"
        width="30"
        height="30"
        rx="3"
        fill="none"
        stroke="currentColor"
        strokeWidth="5.5"
      />
      <rect x="16" y="90" width="14" height="14" rx="1.5" />

      {/* Data Modules */}
      {modules.map((m, idx) => (
        <rect
          key={idx}
          x={offset + m.x * cell}
          y={offset + m.y * cell}
          width={cell - 0.6}
          height={cell - 0.6}
          rx="1"
        />
      ))}
    </svg>
  );
};
