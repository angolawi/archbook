import { motion } from 'motion/react';
import { sampleChainPoint, type RoutedPolyline } from '@/engine/iso';
import type { DiagramEdgeSpec } from '@/engine/types';

interface IsoEdgeProps {
  edge: DiagramEdgeSpec;
  polyline: RoutedPolyline;
  reducedMotion: boolean;
}

export default function IsoEdge({ edge, polyline, reducedMotion }: IsoEdgeProps) {
  const isSevered = edge.style === 'severed';
  const isDashed = edge.style === 'dashed' || isSevered;
  const strokeColor = isSevered ? 'var(--muted)' : 'var(--iso-wire)';

  // True midpoint along full edge length for optional label pill
  const midPt = sampleChainPoint([polyline], 0.54);
  const labelX = midPt.x;
  const labelY = midPt.y;

  return (
    <motion.g
      initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
      animate={{ opacity: isSevered ? 0.45 : 0.92 }}
      exit={reducedMotion ? { opacity: 0 } : { opacity: 0 }}
      transition={{ duration: reducedMotion ? 0 : 0.25 }}
    >
      <path
        d={polyline.pathD}
        fill="none"
        stroke={strokeColor}
        strokeWidth={isSevered ? 1.5 : 1.85}
        strokeDasharray={isDashed ? '6 5' : undefined}
        strokeLinecap="round"
        strokeLinejoin="round"
        markerEnd={isSevered ? 'url(#arrow-muted)' : 'url(#arrow-wire)'}
        markerStart={edge.bidirectional ? 'url(#arrow-wire-rev)' : undefined}
      />
      {edge.label && (
        <g transform={`translate(${labelX}, ${labelY - 12})`}>
          <rect
            x={-Math.max(30, edge.label.length * 3.6 + 10)}
            y={-10}
            width={Math.max(60, edge.label.length * 7.2 + 20)}
            height={19}
            rx={9.5}
            fill="var(--card-elevated)"
            stroke="var(--iso-stroke)"
            strokeWidth={1.2}
          />
          <text
            textAnchor="middle"
            y={3}
            fontSize={9.5}
            fontWeight={600}
            fill="var(--ink)"
          >
            {edge.label}
          </text>
        </g>
      )}
    </motion.g>
  );
}
