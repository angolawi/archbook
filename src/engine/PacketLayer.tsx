import { useEffect, useMemo, useRef } from 'react';
import { sampleChainPoint, type RoutedPolyline } from '@/engine/iso';
import type { PacketFlowSpec, PacketKind } from '@/engine/types';

interface PacketLayerProps {
  flows: PacketFlowSpec[];
  polylinesByEdgeId: Map<string, RoutedPolyline>;
  paused: boolean;
  speed: number;
  replayNonce: number;
  reducedMotion: boolean;
}

export const PACKET_META: Record<
  PacketKind,
  { label: string; fill: string; stroke: string; shape: 'circle' | 'square' | 'ring' | 'fail' }
> = {
  request: { label: 'request', fill: '#e88b4d', stroke: '#1d1b18', shape: 'circle' },
  heavy: { label: 'heavy request', fill: '#d65d38', stroke: '#1d1b18', shape: 'square' },
  response: { label: 'response', fill: '#64c973', stroke: '#1d1b18', shape: 'circle' },
  health: { label: 'health check', fill: '#e9f6e8', stroke: '#329644', shape: 'ring' },
  fail: { label: 'failed request', fill: '#dc4a40', stroke: '#1d1b18', shape: 'fail' },
  'cache-hit': { label: 'cache hit', fill: '#57c46b', stroke: '#1d1b18', shape: 'circle' },
  'cache-miss': { label: 'cache miss', fill: '#e8b443', stroke: '#1d1b18', shape: 'square' },
  event: { label: 'event', fill: '#9c83e6', stroke: '#1d1b18', shape: 'circle' },
  compensate: { label: 'compensation', fill: '#fbe5e3', stroke: '#d6453a', shape: 'ring' }
};

interface PacketInstance {
  key: string;
  flow: PacketFlowSpec;
  slot: number;
  slots: number;
  chain: RoutedPolyline[];
}

function renderPacketGlyph(kind: PacketKind) {
  const m = PACKET_META[kind];
  if (m.shape === 'square') {
    return (
      <rect
        x="-6.2"
        y="-6.2"
        width="12.4"
        height="12.4"
        rx="2.6"
        fill={m.fill}
        stroke={m.stroke}
        strokeWidth="1.5"
      />
    );
  }
  if (m.shape === 'ring') {
    return (
      <circle
        cx="0"
        cy="0"
        r="4.6"
        fill={m.fill}
        stroke={m.stroke}
        strokeWidth="1.8"
      />
    );
  }
  if (m.shape === 'fail') {
    return (
      <g>
        <circle cx="0" cy="0" r="6" fill={m.fill} stroke={m.stroke} strokeWidth="1.4" />
        <line x1="-2.6" y1="-2.6" x2="2.6" y2="2.6" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />
        <line x1="2.6" y1="-2.6" x2="-2.6" y2="2.6" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />
      </g>
    );
  }
  return (
    <circle
      cx="0"
      cy="0"
      r="4.8"
      fill={m.fill}
      stroke={m.stroke}
      strokeWidth="1.45"
    />
  );
}

export default function PacketLayer({
  flows,
  polylinesByEdgeId,
  paused,
  speed,
  replayNonce,
  reducedMotion
}: PacketLayerProps) {
  const nodeRefs = useRef<Map<string, SVGGElement>>(new Map());
  const elapsedRef = useRef(0);
  const pausedRef = useRef(paused);
  const speedRef = useRef(speed);

  pausedRef.current = paused;
  speedRef.current = speed;

  const instances = useMemo<PacketInstance[]>(() => {
    const out: PacketInstance[] = [];
    for (const flow of flows) {
      const chain = flow.edgeIds
        .map((id) => polylinesByEdgeId.get(id))
        .filter((p): p is RoutedPolyline => Boolean(p));
      if (chain.length === 0) continue;

      const slots = Math.max(1, Math.min(5, Math.round(flow.ratePerSec * 1.45)));
      for (let slot = 0; slot < slots; slot++) {
        out.push({
          key: `${flow.id}::${slot}`,
          flow,
          slot,
          slots,
          chain
        });
      }
    }
    return out;
  }, [flows, polylinesByEdgeId]);

  // Reset clock on replay
  useEffect(() => {
    elapsedRef.current = 0;
  }, [replayNonce]);

  useEffect(() => {
    const positionAll = (elapsedSec: number) => {
      for (const inst of instances) {
        const el = nodeRefs.current.get(inst.key);
        if (!el) continue;

        const cycleDuration = Math.max(0.85, 2.3 / Math.max(0.25, inst.flow.ratePerSec));
        const offset = ((inst.flow.phaseOffset ?? 0) + inst.slot / inst.slots) % 1;
        const rawT = reducedMotion
          ? (0.25 + (inst.slot / Math.max(1, inst.slots)) * 0.55) % 1
          : (elapsedSec / cycleDuration + offset) % 1;

        const maxT = inst.flow.failAtProgress ?? 1;
        const activeT = Math.min(rawT, maxT);
        const pt = sampleChainPoint(inst.chain, activeT);

        // Fade slightly right at entry/exit or after fail burst
        let opacity = 1;
        if (!reducedMotion) {
          if (rawT < 0.06) opacity = rawT / 0.06;
          else if (inst.flow.failAtProgress && rawT > inst.flow.failAtProgress) {
            const after = (rawT - inst.flow.failAtProgress) / Math.max(0.08, 1 - inst.flow.failAtProgress);
            opacity = Math.max(0, 1 - after * 1.6);
          } else if (rawT > 0.94) {
            opacity = (1 - rawT) / 0.06;
          }
        }

        el.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`);
        el.setAttribute('opacity', opacity.toFixed(2));
      }
    };

    positionAll(elapsedRef.current);
    if (reducedMotion) return;

    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;
      if (!pausedRef.current) {
        elapsedRef.current += dt * speedRef.current;
      }
      positionAll(elapsedRef.current);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [instances, reducedMotion, replayNonce]);

  return (
    <g pointerEvents="none" aria-hidden="true">
      {instances.map((inst) => (
        <g
          key={inst.key}
          ref={(el) => {
            if (el) nodeRefs.current.set(inst.key, el);
            else nodeRefs.current.delete(inst.key);
          }}
        >
          {renderPacketGlyph(inst.flow.kind)}
        </g>
      ))}
    </g>
  );
}
