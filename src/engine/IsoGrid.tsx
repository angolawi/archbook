import { ISO_TILE_H, ISO_TILE_W } from '@/engine/iso';

interface IsoGridProps {
  cols?: number;
  rows?: number;
}

export default function IsoGrid({ cols = 13, rows = 13 }: IsoGridProps) {
  const lines: Array<{ x1: number; y1: number; x2: number; y2: number; key: string }> = [];
  const halfW = ISO_TILE_W / 2;
  const halfH = ISO_TILE_H / 2;

  for (let i = -cols; i <= cols; i++) {
    // Lines along +gx (constant gy = i)
    const x1 = (-rows - i) * halfW;
    const y1 = (-rows + i) * halfH;
    const x2 = (rows - i) * halfW;
    const y2 = (rows + i) * halfH;
    lines.push({ x1, y1, x2, y2, key: `gy-${i}` });

    // Lines along +gy (constant gx = i)
    const bx1 = (i - -rows) * halfW;
    const by1 = (i + -rows) * halfH;
    const bx2 = (i - rows) * halfW;
    const by2 = (i + rows) * halfH;
    lines.push({ x1: bx1, y1: by1, x2: bx2, y2: by2, key: `gx-${i}` });
  }

  return (
    <g aria-hidden="true" pointerEvents="none">
      <defs>
        <radialGradient id="iso-grid-fade" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="white" stopOpacity="1" />
          <stop offset="68%" stopColor="white" stopOpacity="0.65" />
          <stop offset="100%" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <mask id="iso-grid-mask">
          <rect x="-460" y="-260" width="920" height="520" fill="url(#iso-grid-fade)" />
        </mask>
      </defs>
      <g mask="url(#iso-grid-mask)">
        {lines.map((l) => (
          <line
            key={l.key}
            x1={l.x1}
            y1={l.y1}
            x2={l.x2}
            y2={l.y2}
            stroke="var(--iso-grid)"
            strokeWidth="1"
          />
        ))}
      </g>
    </g>
  );
}
