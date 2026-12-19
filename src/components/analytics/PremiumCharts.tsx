import { useId, useState } from 'react';

export interface ChartPoint {
  label: string;
  value: number | null; // null = missing/unlogged data (distinct from 0)
  detail?: string;
}

function buildSmoothPath(pts: { x: number; y: number }[]): string {
  if (pts.length === 0) return '';
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

interface InteractiveAreaChartProps {
  points: ChartPoint[];
  unit?: string;
  color?: string;
  height?: number;
  emptyText?: string;
  onSelectPoint?: (pt: ChartPoint) => void;
}

export function InteractiveAreaChart({
  points,
  unit = '',
  color = 'var(--accent-primary)',
  height = 150,
  emptyText = 'No logged data in this period yet.',
  onSelectPoint,
}: InteractiveAreaChartProps) {
  const gradId = useId();
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const valid = points.filter((p) => p.value !== null);
  if (valid.length === 0) {
    return (
      <div
        className="flex items-center justify-center rounded-xl border text-xs py-10"
        style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
      >
        {emptyText}
      </div>
    );
  }

  const W = 400;
  const H = height;
  const padX = 16;
  const padY = 18;
  const maxVal = Math.max(10, ...valid.map((p) => p.value ?? 0));

  const coords = points.map((p, idx) => {
    const x = points.length === 1 ? W / 2 : padX + (idx / (points.length - 1)) * (W - padX * 2);
    const y = p.value === null ? null : H - padY - ((p.value / maxVal) * (H - padY * 2));
    return { ...p, x, y, idx };
  });

  // Build contiguous segments for smooth Bezier curves (gaps stay gaps for null)
  const validCoords = coords.filter((c): c is typeof c & { y: number } => c.y !== null);
  const linePath = buildSmoothPath(validCoords);
  const areaPath =
    validCoords.length > 1
      ? `${linePath} L ${validCoords[validCoords.length - 1].x} ${H - padY} L ${validCoords[0].x} ${H - padY} Z`
      : '';

  const active = hoverIdx !== null ? coords[hoverIdx] : validCoords[validCoords.length - 1];

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs min-h-[20px]">
        <span style={{ color: 'var(--text-secondary)' }}>
          {active ? `${active.label}${active.detail ? ` · ${active.detail}` : ''}` : ''}
        </span>
        <span className="font-bold tabular-nums" style={{ color }}>
          {active && active.value !== null ? `${active.value}${unit}` : 'No data'}
        </span>
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full overflow-visible"
        style={{ height }}
        role="img"
        aria-label="Interactive trend chart"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.34" />
            <stop offset="100%" stopColor={color} stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {[0.25, 0.5, 0.75, 1].map((frac) => {
          const gy = H - padY - frac * (H - padY * 2);
          return (
            <line
              key={frac}
              x1={padX}
              y1={gy}
              x2={W - padX}
              y2={gy}
              stroke="var(--border-subtle)"
              strokeDasharray="3 3"
              strokeWidth="1"
            />
          );
        })}
        <line x1={padX} y1={H - padY} x2={W - padX} y2={H - padY} stroke="var(--border-subtle)" strokeWidth="1" />

        {areaPath && <path d={areaPath} fill={`url(#${gradId})`} />}
        {linePath && (
          <path
            d={linePath}
            fill="none"
            stroke={color}
            strokeWidth="2.5"
            strokeLinecap="round"
            style={{ filter: `drop-shadow(0 2px 6px ${color})` }}
          />
        )}

        {coords.map((c) =>
          c.y !== null ? (
            <g
              key={c.idx}
              className="cursor-pointer"
              onMouseEnter={() => setHoverIdx(c.idx)}
              onMouseLeave={() => setHoverIdx(null)}
              onClick={() => onSelectPoint?.(c)}
            >
              <circle cx={c.x} cy={c.y} r="10" fill="transparent" />
              <circle
                cx={c.x}
                cy={c.y}
                r={hoverIdx === c.idx ? 5 : 3.2}
                fill={hoverIdx === c.idx ? 'var(--bg-surface)' : color}
                stroke={color}
                strokeWidth="2"
              />
            </g>
          ) : (
            <circle
              key={c.idx}
              cx={c.x}
              cy={H - padY}
              r="2"
              fill="var(--border-subtle)"
              onMouseEnter={() => setHoverIdx(c.idx)}
              onMouseLeave={() => setHoverIdx(null)}
            />
          )
        )}
      </svg>
    </div>
  );
}
