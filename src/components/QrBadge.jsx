'use client';

import React, { useMemo } from 'react';

// Generates a crisp, deterministic high-contrast 21x21 QR-style matrix SVG for a member code
export default function QrBadge({ value = 'BC-0000', size = 124 }) {
  const cells = useMemo(() => {
    const N = 21;
    const grid = Array.from({ length: N }, () => Array(N).fill(false));

    const drawFinder = (r0, c0) => {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          const border = r === 0 || r === 6 || c === 0 || c === 6;
          const center = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          grid[r0 + r][c0 + c] = border || center;
        }
      }
    };
    drawFinder(0, 0);
    drawFinder(0, N - 7);
    drawFinder(N - 7, 0);

    // Timing patterns
    for (let i = 8; i < N - 8; i++) {
      grid[6][i] = i % 2 === 0;
      grid[i][6] = i % 2 === 0;
    }

    // Deterministic hash bits from value
    let seed = 2166136261;
    for (let i = 0; i < value.length; i++) {
      seed ^= value.charCodeAt(i);
      seed = Math.imul(seed, 16777619);
    }

    const isReserved = (r, c) =>
      (r < 8 && c < 8) || (r < 8 && c >= N - 8) || (r >= N - 8 && c < 8) || r === 6 || c === 6;

    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (isReserved(r, c)) continue;
        seed ^= seed << 13;
        seed ^= seed >>> 17;
        seed ^= seed << 5;
        grid[r][c] = (seed & 1) === 1;
      }
    }
    return grid;
  }, [value]);

  const N = 21;
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${N + 2} ${N + 2}`}
      className="rounded-xl bg-white p-1.5 shadow-inner"
      aria-label={`Código QR ${value}`}
    >
      <rect width={N + 2} height={N + 2} fill="#FFFFFF" rx="1.5" />
      {cells.map((row, r) =>
        row.map((on, c) =>
          on ? <rect key={`${r}-${c}`} x={c + 1} y={r + 1} width="1" height="1" rx="0.2" fill="#06182B" /> : null
        )
      )}
    </svg>
  );
}
