import type { DiagramNodeSpec, IsoCoord, NodeKind, NodeTone } from '@/engine/types';

export const ISO_TILE_W = 88;
export const ISO_TILE_H = 46;
export const ISO_Z_STEP = 28;

export interface Point2D {
  x: number;
  y: number;
}

/**
 * Projects 3D isometric grid coordinates (gx, gy, gz) to 2D SVG stage space.
 * +gx goes down-right, +gy goes down-left, +gz goes straight up.
 */
export function isoToScreen(coord: IsoCoord): Point2D {
  const { gx, gy, gz = 0 } = coord;
  return {
    x: Number(((gx - gy) * (ISO_TILE_W / 2)).toFixed(2)),
    y: Number(((gx + gy) * (ISO_TILE_H / 2) - gz * ISO_Z_STEP).toFixed(2))
  };
}

export function nodeAnchorRadius(kind: NodeKind): number {
  switch (kind) {
    case 'users':
      return 64;
    case 'client':
      return 48;
    case 'database':
      return 38;
    case 'queue':
      return 52;
    case 'callout-card':
      return 0;
    default:
      return 50;
  }
}

export interface RoutedPolyline {
  points: Point2D[];
  pathD: string;
  totalLength: number;
  segmentLengths: number[];
}

/**
 * Builds an iso-aligned SVG path connecting two nodes with optional bend points,
 * trimmed cleanly at node boundaries and gently rounded at bends.
 */
export function buildRoutedPolyline(
  fromNode: DiagramNodeSpec,
  toNode: DiagramNodeSpec,
  via: IsoCoord[] = []
): RoutedPolyline {
  const rawPoints: Point2D[] = [
    isoToScreen(fromNode.pos),
    ...via.map(isoToScreen),
    isoToScreen(toNode.pos)
  ];

  // Trim first and last segments so lines start/end cleanly at the outer edge of each block
  const pts = rawPoints.map((p) => ({ ...p }));
  if (pts.length >= 2) {
    const startTrim = nodeAnchorRadius(fromNode.kind);
    const endTrim = nodeAnchorRadius(toNode.kind);

    const firstVec = { x: pts[1].x - pts[0].x, y: pts[1].y - pts[0].y };
    const firstLen = Math.hypot(firstVec.x, firstVec.y);
    if (firstLen > startTrim + 8) {
      pts[0] = {
        x: pts[0].x + (firstVec.x / firstLen) * startTrim,
        y: pts[0].y + (firstVec.y / firstLen) * startTrim
      };
    }

    const lastIdx = pts.length - 1;
    const lastVec = {
      x: pts[lastIdx].x - pts[lastIdx - 1].x,
      y: pts[lastIdx].y - pts[lastIdx - 1].y
    };
    const lastLen = Math.hypot(lastVec.x, lastVec.y);
    if (lastLen > endTrim + 8) {
      pts[lastIdx] = {
        x: pts[lastIdx].x - (lastVec.x / lastLen) * endTrim,
        y: pts[lastIdx].y - (lastVec.y / lastLen) * endTrim
      };
    }
  }

  // Construct SVG path with smooth 10px corner fillets on intermediate bends
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  const cornerRadius = 12;

  for (let i = 1; i < pts.length - 1; i++) {
    const prev = pts[i - 1];
    const curr = pts[i];
    const next = pts[i + 1];

    const v1 = { x: curr.x - prev.x, y: curr.y - prev.y };
    const v2 = { x: next.x - curr.x, y: next.y - curr.y };
    const l1 = Math.hypot(v1.x, v1.y);
    const l2 = Math.hypot(v2.x, v2.y);

    if (l1 > 4 && l2 > 4) {
      const r = Math.min(cornerRadius, l1 * 0.35, l2 * 0.35);
      const before = {
        x: curr.x - (v1.x / l1) * r,
        y: curr.y - (v1.y / l1) * r
      };
      const after = {
        x: curr.x + (v2.x / l2) * r,
        y: curr.y + (v2.y / l2) * r
      };
      d += ` L ${before.x.toFixed(1)} ${before.y.toFixed(1)} Q ${curr.x.toFixed(1)} ${curr.y.toFixed(1)} ${after.x.toFixed(1)} ${after.y.toFixed(1)}`;
    } else {
      d += ` L ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}`;
    }
  }

  const end = pts[pts.length - 1];
  d += ` L ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;

  const segmentLengths: number[] = [];
  let totalLength = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const len = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
    segmentLengths.push(len);
    totalLength += len;
  }

  return { points: pts, pathD: d, totalLength, segmentLengths };
}

/**
 * Samples a point along a multi-edge chain at normalized progress t in [0, 1].
 */
export function sampleChainPoint(polylines: RoutedPolyline[], t: number): Point2D {
  const clamped = Math.max(0, Math.min(1, t));
  const chainTotal = polylines.reduce((acc, p) => acc + p.totalLength, 0);
  if (chainTotal <= 0.001) {
    return polylines[0]?.points[0] ?? { x: 0, y: 0 };
  }

  let targetDist = clamped * chainTotal;
  for (const poly of polylines) {
    if (targetDist <= poly.totalLength || poly === polylines[polylines.length - 1]) {
      let localDist = Math.min(targetDist, poly.totalLength);
      for (let i = 0; i < poly.segmentLengths.length; i++) {
        const segLen = poly.segmentLengths[i];
        if (localDist <= segLen || i === poly.segmentLengths.length - 1) {
          const frac = segLen > 0 ? Math.max(0, Math.min(1, localDist / segLen)) : 0;
          const a = poly.points[i];
          const b = poly.points[i + 1];
          return {
            x: a.x + (b.x - a.x) * frac,
            y: a.y + (b.y - a.y) * frac
          };
        }
        localDist -= segLen;
      }
    }
    targetDist -= poly.totalLength;
  }
  return polylines[0]?.points[0] ?? { x: 0, y: 0 };
}

export interface IsoFacePalette {
  top: string;
  left: string;
  right: string;
  ink: string;
}

export const TONE_PALETTES: Record<NodeTone, IsoFacePalette> = {
  blue: {
    top: '#cde1f7',
    left: '#aecbef',
    right: '#92b6e3',
    ink: '#17283d'
  },
  amber: {
    top: '#fbd9b0',
    left: '#f3be83',
    right: '#e5a45f',
    ink: '#3a2208'
  },
  green: {
    top: '#d1ebc3',
    left: '#b0da9c',
    right: '#93c67d',
    ink: '#163315'
  },
  violet: {
    top: '#dfd4f7',
    left: '#c5b4ec',
    right: '#ac97df',
    ink: '#281a4d'
  },
  rose: {
    top: '#e5c1c3',
    left: '#cca1a5',
    right: '#b4858a',
    ink: '#3d1518'
  },
  stone: {
    top: '#ece3d7',
    left: '#d8cdbe',
    right: '#c3b6a4',
    ink: '#27231e'
  },
  teal: {
    top: '#c4e8e3',
    left: '#9ed6cf',
    right: '#7ec2ba',
    ink: '#103532'
  }
};

export const DOWN_PALETTE: IsoFacePalette = {
  top: '#c9c5bf',
  left: '#b3afa9',
  right: '#9c9892',
  ink: '#4d4a46'
};
