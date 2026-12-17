import { motion } from 'motion/react';
import { DOWN_PALETTE, isoToScreen, TONE_PALETTES } from '@/engine/iso';
import type { DiagramNodeSpec, NodeStatus } from '@/engine/types';

interface IsoNodeProps {
  node: DiagramNodeSpec;
  reducedMotion: boolean;
  onToggleNode?: (nodeId: string) => void;
}

const HALO_STROKE: Record<NodeStatus, { stroke: string; fill: string; dashed?: boolean; pulse?: boolean } | null> = {
  healthy: { stroke: '#49a857', fill: 'rgba(92, 214, 116, 0.14)' },
  warning: { stroke: '#d69524', fill: 'rgba(232, 180, 67, 0.16)' },
  overloaded: { stroke: '#d6453a', fill: 'rgba(240, 107, 99, 0.22)', pulse: true },
  down: { stroke: '#7b7872', fill: 'rgba(130, 126, 120, 0.12)', dashed: true },
  draining: { stroke: '#d69524', fill: 'rgba(232, 180, 67, 0.12)', dashed: true },
  idle: null
};

function meterColor(value: number): string {
  if (value >= 85) return '#d9483e';
  if (value >= 65) return '#d99526';
  return '#47a854';
}

function renderPrismShape(
  palette: { top: string; left: string; right: string },
  status: NodeStatus,
  rx = 52,
  ry = 28,
  depth = 22
) {
  const halo = HALO_STROKE[status];
  // Diamond vertices: Top (0, -ry), Right (rx, 0), Bottom (0, ry), Left (-rx, 0)
  const topD = `
    M 0 ${-ry}
    L ${rx - 6} ${-4}
    Q ${rx} 0 ${rx - 6} 4
    L 6 ${ry - 3}
    Q 0 ${ry} -6 ${ry - 3}
    L ${-(rx - 6)} 4
    Q ${-rx} 0 ${-(rx - 6)} -4
    L -6 ${-(ry - 3)}
    Q 0 ${-ry} 0 ${-ry}
    Z
  `;
  const leftFace = `
    M ${-rx} 0
    L 0 ${ry}
    L 0 ${ry + depth}
    L ${-rx + 3} ${depth + 1}
    Q ${-rx} ${depth - 2} ${-rx} ${depth - 6}
    Z
  `;
  const rightFace = `
    M ${rx} 0
    L 0 ${ry}
    L 0 ${ry + depth}
    L ${rx - 3} ${depth + 1}
    Q ${rx} ${depth - 2} ${rx} ${depth - 6}
    Z
  `;

  const haloRx = rx + 11;
  const haloRy = ry + 8;

  return (
    <g>
      {/* Ground status halo */}
      {halo && (
        <g transform={`translate(0, ${depth + 2})`} className={halo.pulse ? 'iso-danger-pulse' : undefined}>
          <polygon
            points={`0,${-haloRy} ${haloRx},0 0,${haloRy} ${-haloRx},0`}
            fill={halo.fill}
            stroke={halo.stroke}
            strokeWidth={1.7}
            strokeLinejoin="round"
            strokeDasharray={halo.dashed ? '5 4' : undefined}
          />
        </g>
      )}

      {/* Soft ground shadow */}
      <polygon
        points={`0,${-ry + depth + 6} ${rx + 2},${depth + 6} 0,${ry + depth + 7} ${-(rx + 2)},${depth + 6}`}
        fill="var(--iso-shadow)"
      />

      {/* Left & Right extruded side walls */}
      <path d={leftFace} fill={palette.left} stroke="var(--iso-stroke)" strokeWidth={1.55} strokeLinejoin="round" />
      <path d={rightFace} fill={palette.right} stroke="var(--iso-stroke)" strokeWidth={1.55} strokeLinejoin="round" />

      {/* Top diamond face */}
      <path d={topD} fill={palette.top} stroke="var(--iso-stroke)" strokeWidth={1.65} strokeLinejoin="round" />
      {/* Subtle top edge specular highlight */}
      <line
        x1={-rx + 12}
        y1={-4}
        x2={0}
        y2={-ry + 5}
        stroke="rgba(255,255,255,0.45)"
        strokeWidth={1.2}
        strokeLinecap="round"
      />
    </g>
  );
}

function renderGlyph(kind: DiagramNodeSpec['kind'], ink: string) {
  switch (kind) {
    case 'server':
      return (
        <g transform="translate(-10, -23)" stroke={ink} strokeWidth={1.5} fill="none">
          <rect x="1" y="1" width="18" height="6.5" rx="1.5" fill="rgba(255,255,255,0.45)" />
          <rect x="1" y="9.5" width="18" height="6.5" rx="1.5" fill="rgba(255,255,255,0.45)" />
          <circle cx="5" cy="4.3" r="1" fill={ink} stroke="none" />
          <circle cx="5" cy="12.7" r="1" fill={ink} stroke="none" />
          <line x1="9" y1="4.3" x2="15" y2="4.3" strokeLinecap="round" />
          <line x1="9" y1="12.7" x2="15" y2="12.7" strokeLinecap="round" />
        </g>
      );
    case 'load-balancer':
      return (
        <g transform="translate(-11, -24)" stroke={ink} strokeWidth={1.6} fill="none" strokeLinecap="round">
          <circle cx="3" cy="8" r="2" fill={ink} />
          <circle cx="19" cy="2.5" r="1.9" fill={ink} />
          <circle cx="19" cy="8" r="1.9" fill={ink} />
          <circle cx="19" cy="13.5" r="1.9" fill={ink} />
          <path d="M5.2 8 H11 L17 2.5 M11 8 H17 M11 8 L17 13.5" />
        </g>
      );
    case 'cache':
      return (
        <g transform="translate(-8, -22)" stroke={ink} strokeWidth={1.6} fill="rgba(255,255,255,0.5)" strokeLinejoin="round">
          <polygon points="9,1 2,11 8,11 7,18 14,8 8,8" />
        </g>
      );
    case 'orchestrator':
      return (
        <g transform="translate(-10, -21)" stroke={ink} strokeWidth={1.5} fill="rgba(255,255,255,0.45)">
          <circle cx="4" cy="9" r="2.6" />
          <circle cx="16" cy="4" r="2.6" />
          <circle cx="16" cy="14" r="2.6" />
          <line x1="6.5" y1="7.8" x2="13.5" y2="5.1" />
          <line x1="6.5" y1="10.2" x2="13.5" y2="12.9" />
        </g>
      );
    case 'gateway':
      return (
        <g transform="translate(-9, -22)" stroke={ink} strokeWidth={1.55} fill="rgba(255,255,255,0.45)" strokeLinejoin="round">
          <path d="M9 1 L17 4.5 V10 C17 14 13.5 16.5 9 18 C4.5 16.5 1 14 1 10 V4.5 Z" />
        </g>
      );
    default:
      return null;
  }
}

function renderUsersCluster(status: NodeStatus) {
  const halo = HALO_STROKE[status];
  const peopleColors = [
    '#d9c2f0', '#b7d6f5', '#f6c89f', '#bde2b0',
    '#f4b8c1', '#c7e3dd', '#f7df9d', '#d3c9f2',
    '#b8d8f7', '#f6c4a4', '#c1e5b5', '#e4c2ef'
  ];

  // 3x4 miniature crowd arranged in isometric coordinates on pedestal
  const figures: Array<{ x: number; y: number; color: string; idx: number }> = [];
  let idx = 0;
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 4; col++) {
      const gx = col - 1.5;
      const gy = row - 1.0;
      figures.push({
        x: (gx - gy) * 18,
        y: (gx + gy) * 9.5 - 10,
        color: peopleColors[idx % peopleColors.length],
        idx
      });
      idx++;
    }
  }
  figures.sort((a, b) => a.y - b.y);

  return (
    <g>
      {halo && (
        <polygon
          points="0,-36 74,4 0,44 -74,4"
          transform="translate(0, 12)"
          fill={halo.fill}
          stroke={halo.stroke}
          strokeWidth={1.6}
          strokeLinejoin="round"
        />
      )}
      {/* Pedestal */}
      <polygon points="0,-28 64,6 0,40 -64,6" transform="translate(0, 14)" fill="var(--iso-shadow)" />
      <path d="M -64 6 L 0 40 L 0 50 L -64 16 Z" fill="#dcd3c6" stroke="var(--iso-stroke)" strokeWidth={1.5} strokeLinejoin="round" />
      <path d="M 64 6 L 0 40 L 0 50 L 64 16 Z" fill="#c9bfb0" stroke="var(--iso-stroke)" strokeWidth={1.5} strokeLinejoin="round" />
      <polygon points="0,-28 64,6 0,40 -64,6" fill="#f3ece1" stroke="var(--iso-stroke)" strokeWidth={1.6} strokeLinejoin="round" />

      {/* Crowd figures */}
      {figures.map((fig) => (
        <g key={fig.idx} transform={`translate(${fig.x.toFixed(1)}, ${fig.y.toFixed(1)})`}>
          <rect
            x="-4.5"
            y="-4"
            width="9"
            height="14"
            rx="4.2"
            fill={fig.color}
            stroke="var(--iso-stroke)"
            strokeWidth={1.35}
          />
          <circle
            cx="0"
            cy="-9"
            r="4.2"
            fill="#faf4eb"
            stroke="var(--iso-stroke)"
            strokeWidth={1.35}
          />
        </g>
      ))}
    </g>
  );
}

function renderDatabase(palette: { top: string; left: string; right: string; ink: string }, status: NodeStatus) {
  const halo = HALO_STROKE[status];
  return (
    <g>
      {halo && (
        <ellipse
          cx="0"
          cy="22"
          rx="42"
          ry="21"
          fill={halo.fill}
          stroke={halo.stroke}
          strokeWidth={1.6}
          strokeDasharray={halo.dashed ? '5 4' : undefined}
        />
      )}
      <ellipse cx="0" cy="24" rx="34" ry="16" fill="var(--iso-shadow)" />
      <path
        d="M -32 -12 V 16 A 32 14 0 0 0 32 16 V -12 Z"
        fill={palette.left}
        stroke="var(--iso-stroke)"
        strokeWidth={1.6}
      />
      <path
        d="M 0 -12 V 30 A 32 14 0 0 0 32 16 V -12 Z"
        fill={palette.right}
        opacity={0.55}
      />
      <path d="M -32 2 A 32 14 0 0 0 32 2" fill="none" stroke="var(--iso-stroke)" strokeWidth={1.15} opacity={0.55} />
      <ellipse cx="0" cy="-12" rx="32" ry="14" fill={palette.top} stroke="var(--iso-stroke)" strokeWidth={1.6} />
    </g>
  );
}

function renderQueue(palette: { top: string; left: string; right: string }, status: NodeStatus) {
  return (
    <g>
      {renderPrismShape(palette, status, 56, 22, 18)}
      {/* Partition ticks on top face */}
      <line x1="-22" y1="-11" x2="2" y2="1" stroke="var(--iso-stroke)" strokeWidth={1.15} opacity={0.45} />
      <line x1="-2" y1="-17" x2="22" y2="-5" stroke="var(--iso-stroke)" strokeWidth={1.15} opacity={0.45} />
    </g>
  );
}

function renderClient(status: NodeStatus) {
  const halo = HALO_STROKE[status];
  return (
    <g>
      {halo && (
        <polygon
          points="0,-28 54,0 0,28 -54,0"
          transform="translate(0, 14)"
          fill={halo.fill}
          stroke={halo.stroke}
          strokeWidth={1.5}
        />
      )}
      {renderPrismShape(TONE_PALETTES.stone, 'idle', 44, 22, 12)}
      {/* Stylized isometric laptop */}
      <g transform="translate(0, -10)">
        <polygon points="-14,-20 12,-33 12,-10 -14,3" fill="#46423d" stroke="var(--iso-stroke)" strokeWidth={1.4} strokeLinejoin="round" />
        <polygon points="-11,-17 9,-27 9,-11 -11,-1" fill="#edf4fc" />
        <polygon points="-14,3 12,-10 26,-3 0,10" fill="#e5ddd1" stroke="var(--iso-stroke)" strokeWidth={1.4} strokeLinejoin="round" />
      </g>
    </g>
  );
}

function renderCalloutCard(node: DiagramNodeSpec) {
  const lines = node.cardLines ?? [];
  const maxChars = Math.max(
    node.label.length + 2,
    ...lines.map((l) => l.text.length)
  );
  const width = Math.max(208, Math.round(maxChars * 6.3 + 30));
  const height = 34 + lines.length * 18;
  return (
    <g transform={`translate(${-width / 2}, ${-height / 2})`}>
      <rect
        x="2"
        y="3"
        width={width}
        height={height}
        rx="10"
        fill="var(--iso-shadow)"
      />
      <rect
        x="0"
        y="0"
        width={width}
        height={height}
        rx="10"
        fill="var(--card-elevated)"
        stroke="var(--iso-stroke)"
        strokeWidth={1.4}
      />
      <text x="12" y="18" fontSize="9.5" fontWeight="700" letterSpacing="0.06em" fill="var(--muted)">
        {node.label.toUpperCase()}
      </text>
      <line x1="10" y1="24" x2={width - 10} y2="24" stroke="var(--line)" strokeWidth="1" />
      {lines.map((line, i) => (
        <g key={i} transform={`translate(8, ${30 + i * 18})`}>
          {line.highlight && (
            <rect
              x="0"
              y="-4"
              width={width - 16}
              height="16"
              rx="5"
              fill="var(--tone-good-bg)"
            />
          )}
          <text
            x="6"
            y="8"
            fontSize="10"
            fontWeight={line.highlight ? 700 : 500}
            fill={line.highlight ? 'var(--tone-good-ink)' : 'var(--ink)'}
          >
            {line.text}
          </text>
        </g>
      ))}
    </g>
  );
}

export default function IsoNode({ node, reducedMotion, onToggleNode }: IsoNodeProps) {
  const screen = isoToScreen(node.pos);
  const status: NodeStatus = node.status ?? 'healthy';
  const isDown = status === 'down';
  const palette = isDown
    ? DOWN_PALETTE
    : status === 'overloaded'
      ? TONE_PALETTES.rose
      : TONE_PALETTES[node.tone ?? 'blue'];

  if (node.kind === 'callout-card') {
    return (
      <motion.g
        initial={reducedMotion ? { x: screen.x, y: screen.y, opacity: 1 } : { x: screen.x, y: screen.y - 8, opacity: 0 }}
        animate={{ x: screen.x, y: screen.y, opacity: 1 }}
        exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: screen.y - 8 }}
        transition={{ duration: reducedMotion ? 0 : 0.28 }}
      >
        {renderCalloutCard(node)}
      </motion.g>
    );
  }

  const clickable = !!node.interactiveKill && !!onToggleNode;
  const labelLines = node.label.split('\n');

  const badgeColors = {
    neutral: { bg: 'var(--card-elevated)', stroke: 'var(--iso-stroke)', text: 'var(--ink)' },
    ok: { bg: 'var(--tone-good-bg)', stroke: 'var(--tone-good)', text: 'var(--tone-good-ink)' },
    warn: { bg: 'var(--tone-warn-bg)', stroke: 'var(--tone-warn)', text: 'var(--tone-warn-ink)' },
    danger: { bg: 'var(--tone-bad-bg)', stroke: 'var(--tone-bad)', text: 'var(--tone-bad-ink)' }
  };

  return (
    <motion.g
      initial={
        reducedMotion
          ? { x: screen.x, y: screen.y, opacity: 1, scale: 1 }
          : { x: screen.x, y: screen.y - 14, opacity: 0, scale: 0.92 }
      }
      animate={{ x: screen.x, y: screen.y, opacity: 1, scale: 1 }}
      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
      transition={
        reducedMotion
          ? { duration: 0 }
          : { type: 'spring', stiffness: 260, damping: 24, mass: 0.85 }
      }
      onClick={clickable ? () => onToggleNode(node.id) : undefined}
      style={{ cursor: clickable ? 'pointer' : 'default' }}
      role={clickable ? 'button' : undefined}
      tabIndex={clickable ? 0 : undefined}
      aria-label={
        clickable
          ? `${node.label} (${isDown ? 'down — click to revive' : 'healthy — click to kill'})`
          : undefined
      }
      onKeyDown={
        clickable
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onToggleNode(node.id);
              }
            }
          : undefined
      }
    >
      {/* Main 2.5D Isometric Body */}
      {node.kind === 'users' && renderUsersCluster(status)}
      {node.kind === 'client' && renderClient(status)}
      {node.kind === 'database' && renderDatabase(palette, status)}
      {node.kind === 'queue' && renderQueue(palette, status)}
      {(node.kind === 'server' ||
        node.kind === 'load-balancer' ||
        node.kind === 'cache' ||
        node.kind === 'orchestrator' ||
        node.kind === 'gateway') &&
        renderPrismShape(palette, status)}

      {/* Icon + Label on prism/db/queue */}
      {node.kind !== 'users' && node.kind !== 'client' && (
        <g pointerEvents="none">
          {!isDown && renderGlyph(node.kind, palette.ink)}

          {isDown && (
            <g stroke="#d63d34" strokeWidth={3} strokeLinecap="round" transform="translate(0, -14)">
              <line x1="-8" y1="-8" x2="8" y2="8" />
              <line x1="8" y1="-8" x2="-8" y2="8" />
            </g>
          )}

          {labelLines.map((line, i) => (
            <text
              key={i}
              x="0"
              y={(node.kind === 'database' ? 14 : labelLines.length > 1 ? 1.5 : 6.5) + i * 11.5}
              textAnchor="middle"
              fontSize="10.8"
              fontWeight="700"
              fill={palette.ink}
            >
              {line}
            </text>
          ))}
          {node.sublabel && (
            <text
              x="0"
              y={(node.kind === 'database' ? 26 : 19) + (labelLines.length - 1) * 12}
              textAnchor="middle"
              fontSize="9"
              fontWeight="500"
              fill={palette.ink}
              opacity={0.78}
            >
              {node.sublabel}
            </text>
          )}
        </g>
      )}

      {/* Inline CPU / Load Meter Pill above node */}
      {node.meter && !isDown && (
        <g transform="translate(0, -47)" pointerEvents="none">
          <rect
            x="-46"
            y="-12"
            width="92"
            height="22"
            rx="11"
            fill="var(--card-elevated)"
            stroke="var(--iso-stroke)"
            strokeWidth={1.35}
          />
          <circle cx="-34" cy="-1" r="4" fill={meterColor(node.meter.value)} />
          <rect x="-25" y="-4" width="34" height="6" rx="3" fill="var(--line)" />
          <rect
            x="-25"
            y="-4"
            width={Math.max(2, Math.min(34, (node.meter.value / 100) * 34))}
            height="6"
            rx="3"
            fill={meterColor(node.meter.value)}
          />
          <text
            x="40"
            y="2.5"
            textAnchor="end"
            fontSize="10"
            fontWeight="700"
            fill={node.meter.value >= 85 ? 'var(--tone-bad-ink)' : 'var(--ink)'}
          >
            {node.meter.display ?? `${Math.round(node.meter.value)}%`}
          </text>
        </g>
      )}

      {/* Floating Status / Queue / Alert Pill */}
      {node.badge && (
        <g
          transform={`translate(0, ${
            node.badge.position === 'bottom'
              ? 54
              : node.meter && !isDown
                ? -72
                : -47
          })`}
          pointerEvents="none"
        >
          {(() => {
            const c = badgeColors[node.badge.tone ?? 'neutral'];
            const w = Math.max(76, node.badge.text.length * 6.8 + 20);
            return (
              <>
                <rect
                  x={-w / 2}
                  y="-11"
                  width={w}
                  height="21"
                  rx="10.5"
                  fill={c.bg}
                  stroke={c.stroke}
                  strokeWidth={1.35}
                />
                <text
                  x="0"
                  y="3"
                  textAnchor="middle"
                  fontSize="9.8"
                  fontWeight="700"
                  fill={c.text}
                >
                  {node.badge.text}
                </text>
              </>
            );
          })()}
        </g>
      )}

      {/* Bottom Pill (e.g., "200,000 users", "round robin", "least connections") */}
      {node.bottomPill && (
        <g
          transform={`translate(0, ${node.kind === 'users' ? 62 : 52})`}
          pointerEvents="none"
        >
          {(() => {
            const w = Math.max(88, node.bottomPill.length * 6.8 + 22);
            return (
              <>
                <rect
                  x={-w / 2}
                  y="-11"
                  width={w}
                  height="22"
                  rx="11"
                  fill="var(--card-elevated)"
                  stroke="var(--iso-stroke)"
                  strokeWidth={1.45}
                />
                <text x="0" y="3.5" textAnchor="middle" fontSize="10.2" fontWeight="700" fill="var(--ink)">
                  {node.bottomPill}
                </text>
              </>
            );
          })()}
        </g>
      )}

      {/* Subtle click hint ring in sandbox mode */}
      {clickable && (
        <title>
          {isDown ? `Click to revive ${node.label}` : `Click to kill ${node.label}`}
        </title>
      )}
    </motion.g>
  );
}
