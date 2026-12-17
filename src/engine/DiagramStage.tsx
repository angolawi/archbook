import { useMemo, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { Gauge, Maximize2, Minimize2, Pause, Play, RotateCcw, SlidersHorizontal } from 'lucide-react';
import IsoGrid from '@/engine/IsoGrid';
import IsoEdge from '@/engine/IsoEdge';
import IsoNode from '@/engine/IsoNode';
import PacketLayer, { PACKET_META } from '@/engine/PacketLayer';
import MetricsHud from '@/engine/MetricsHud';
import SandboxBar from '@/engine/SandboxBar';
import { buildRoutedPolyline, type RoutedPolyline } from '@/engine/iso';
import { getUiStrings } from '@/i18n/ui';
import type { Locale } from '@/lib/storage';
import type {
  DiagramEdgeSpec,
  DiagramNodeSpec,
  MetricCardSpec,
  PacketFlowSpec,
  PacketKind,
  SandboxDefinition,
  SandboxState
} from '@/engine/types';

interface DiagramStageProps {
  locale?: Locale;
  nodes: DiagramNodeSpec[];
  edges: DiagramEdgeSpec[];
  flows: PacketFlowSpec[];
  metrics: MetricCardSpec[];
  legend: PacketKind[];
  paused: boolean;
  speed: number;
  replayNonce: number;
  reducedMotion: boolean;
  sandbox?: SandboxDefinition;
  sandboxActive: boolean;
  sandboxState: SandboxState;
  onToggleSandbox: () => void;
  onSandboxChange: (key: string, value: number | string | boolean | string[]) => void;
  onSandboxReset: () => void;
  onToggleNodeKill?: (nodeId: string) => void;
  onTogglePause: () => void;
  onReplay: () => void;
  onCycleSpeed: () => void;
}

export default function DiagramStage({
  locale = 'en',
  nodes,
  edges,
  flows,
  metrics,
  legend,
  paused,
  speed,
  replayNonce,
  reducedMotion,
  sandbox,
  sandboxActive,
  sandboxState,
  onToggleSandbox,
  onSandboxChange,
  onSandboxReset,
  onToggleNodeKill,
  onTogglePause,
  onReplay,
  onCycleSpeed
}: DiagramStageProps) {
  const [expanded, setExpanded] = useState(false);
  const ui = getUiStrings(locale);

  const nodeMap = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);

  const polylinesByEdgeId = useMemo(() => {
    const map = new Map<string, RoutedPolyline>();
    for (const edge of edges) {
      const from = nodeMap.get(edge.from);
      const to = nodeMap.get(edge.to);
      if (!from || !to) continue;
      map.set(edge.id, buildRoutedPolyline(from, to, edge.via));
    }
    return map;
  }, [edges, nodeMap]);

  // Painter's algorithm sort: back-to-front by (gx + gy) so closer isometric blocks cleanly overlap further ones
  const sortedNodes = useMemo(() => {
    return [...nodes].sort((a, b) => {
      if (a.kind === 'callout-card') return 1;
      if (b.kind === 'callout-card') return -1;
      return a.pos.gx + a.pos.gy - (b.pos.gx + b.pos.gy);
    });
  }, [nodes]);

  const stageInner = (
    <div
      className={[
        'relative flex flex-col overflow-hidden rounded-[12px] border border-[var(--line)] bg-[var(--card)]',
        expanded ? 'h-full w-full' : 'min-h-[340px] flex-1 sm:min-h-[410px]'
      ].join(' ')}
    >
      {/* Top HUD + Controls Row */}
      <div className="z-10 flex flex-col gap-2 border-b border-[var(--line-soft)] bg-[var(--sheet)]/80 px-2.5 py-2 backdrop-blur-xs sm:flex-row sm:items-start sm:justify-between sm:px-3">
        <div className="min-w-0 flex-1">
          <MetricsHud metrics={metrics} reducedMotion={reducedMotion} />
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
          {sandbox && (
            <button
              type="button"
              onClick={onToggleSandbox}
              aria-pressed={sandboxActive}
              className={[
                'flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] px-2.5 text-[11px] font-semibold',
                sandboxActive ? 'btn-pop' : 'btn-secondary'
              ].join(' ')}
              title="Toggle interactive sandbox controls"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>{ui.stage.play}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onReplay}
            className="btn-secondary flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] px-2.5 text-[11px] font-semibold"
            title={ui.stage.replay}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{ui.stage.replay}</span>
          </button>

          <button
            type="button"
            onClick={onTogglePause}
            className="btn-secondary flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] px-2.5 text-[11px] font-semibold"
            title={paused ? ui.stage.resume : ui.stage.pause}
          >
            {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{paused ? ui.stage.resume : ui.stage.pause}</span>
          </button>

          <button
            type="button"
            onClick={onCycleSpeed}
            className="btn-secondary flex h-8 cursor-pointer items-center gap-1 rounded-[8px] px-2 text-[11px] font-semibold"
            title="Cycle animation speed"
            aria-label={`Animation speed ${speed}x`}
          >
            <Gauge className="h-3.5 w-3.5 text-[var(--muted)]" />
            <span>{speed}x</span>
          </button>

          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            className="btn-secondary grid h-8 w-8 cursor-pointer place-items-center rounded-[8px]"
            aria-label={expanded ? ui.stage.exitExpand : ui.stage.expand}
            title={expanded ? ui.stage.exitExpand : ui.stage.expand}
          >
            {expanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* Interactive Sandbox Controls */}
      {sandbox && sandboxActive && (
        <div className="z-10 border-b border-[var(--line-soft)] bg-[var(--sheet)]/90 px-2.5 py-2 sm:px-3">
          <SandboxBar
            locale={locale}
            sandbox={sandbox}
            state={sandboxState}
            onChange={onSandboxChange}
            onReset={onSandboxReset}
          />
        </div>
      )}

      {/* Main Isometric SVG Canvas */}
      <div className="relative flex min-h-[260px] flex-1 items-center justify-center p-1 sm:p-2">
        <svg
          viewBox="-415 -220 830 440"
          className="h-full max-h-[520px] w-full select-none"
          role="img"
          aria-label="Interactive isometric system architecture diagram"
        >
          <defs>
            <marker
              id="arrow-wire"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="var(--iso-wire)" />
            </marker>
            <marker
              id="arrow-wire-rev"
              viewBox="0 0 10 10"
              refX="1.5"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path d="M 9 1.5 L 1 5 L 9 8.5 z" fill="var(--iso-wire)" />
            </marker>
            <marker
              id="arrow-muted"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="var(--muted)" />
            </marker>
          </defs>

          <IsoGrid />

          {/* Edges Layer */}
          <g>
            <AnimatePresence>
              {edges.map((edge) => {
                const poly = polylinesByEdgeId.get(edge.id);
                if (!poly) return null;
                return (
                  <IsoEdge
                    key={edge.id}
                    edge={edge}
                    polyline={poly}
                    reducedMotion={reducedMotion}
                  />
                );
              })}
            </AnimatePresence>
          </g>

          {/* Animated Packet Layer */}
          <PacketLayer
            flows={flows}
            polylinesByEdgeId={polylinesByEdgeId}
            paused={paused}
            speed={speed}
            replayNonce={replayNonce}
            reducedMotion={reducedMotion}
          />

          {/* Isometric Nodes Layer */}
          <g>
            <AnimatePresence>
              {sortedNodes.map((node) => (
                <IsoNode
                  key={node.id}
                  node={node}
                  reducedMotion={reducedMotion}
                  onToggleNode={onToggleNodeKill}
                />
              ))}
            </AnimatePresence>
          </g>
        </svg>
      </div>

      {/* Bottom Legend Bar */}
      <div className="no-scrollbar flex items-center justify-between gap-3 overflow-x-auto border-t border-[var(--line-soft)] bg-[var(--sheet)]/70 px-3 py-1.5 text-[10.5px] text-[var(--muted)]">
        <div className="flex shrink-0 items-center gap-3.5">
          {legend.map((kind) => {
            const meta = PACKET_META[kind];
            return (
              <span key={kind} className="flex items-center gap-1.5 whitespace-nowrap">
                <span
                  aria-hidden="true"
                  className="inline-block h-2.5 w-2.5 shrink-0"
                  style={{
                    borderRadius: meta.shape === 'square' ? '2.5px' : '999px',
                    backgroundColor: meta.fill,
                    border: `1.5px solid ${meta.stroke}`
                  }}
                />
                <span>{ui.packets[kind]}</span>
              </span>
            );
          })}
        </div>

        {reducedMotion && (
          <span className="shrink-0 text-[10px] text-[var(--muted)]">
            {ui.stage.reducedMotion}
          </span>
        )}
      </div>
    </div>
  );

  if (expanded) {
    return (
      <div
        className="fixed inset-0 z-50 bg-[var(--paper)] p-2 sm:p-4"
        role="dialog"
        aria-modal="true"
        aria-label="Expanded architecture diagram"
      >
        {stageInner}
      </div>
    );
  }

  return stageInner;
}
