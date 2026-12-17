import { motion } from 'motion/react';
import type { MetricCardSpec, MetricTone } from '@/engine/types';

interface MetricsHudProps {
  metrics: MetricCardSpec[];
  reducedMotion: boolean;
}

const BAR_COLOR: Record<MetricTone, string> = {
  neutral: 'var(--line-strong)',
  good: 'var(--tone-good)',
  warn: 'var(--tone-warn)',
  bad: 'var(--tone-bad)'
};

const VALUE_COLOR: Record<MetricTone, string> = {
  neutral: 'var(--ink)',
  good: 'var(--tone-good-ink)',
  warn: 'var(--tone-warn-ink)',
  bad: 'var(--tone-bad-ink)'
};

export default function MetricsHud({ metrics, reducedMotion }: MetricsHudProps) {
  return (
    <div
      className="no-scrollbar flex flex-nowrap gap-2 overflow-x-auto pb-0.5 sm:flex-wrap"
      aria-label="Live system metrics"
    >
      {metrics.map((m) => {
        const tone: MetricTone = m.tone ?? 'neutral';
        return (
          <motion.div
            key={m.id}
            layout={!reducedMotion}
            data-tone={tone}
            className={[
              'hud-chip flex min-w-[106px] shrink-0 flex-col justify-between px-3 py-1.5 sm:min-w-[114px]',
              m.changed ? 'hud-chip-changed' : ''
            ].join(' ')}
            animate={
              m.changed && !reducedMotion
                ? { scale: [1, 1.035, 1] }
                : { scale: 1 }
            }
            transition={{ duration: 0.28 }}
          >
            {/* Left tone stripe */}
            <span
              aria-hidden="true"
              className="absolute inset-y-1.5 left-1 w-[3px] rounded-full"
              style={{ backgroundColor: BAR_COLOR[tone] }}
            />
            <div className="flex items-center justify-between gap-1.5 pl-1.5">
              <span className="text-[9px] font-semibold uppercase tracking-[0.07em] text-[var(--muted)]">
                {m.label}
              </span>
              {m.changed && (
                <span
                  title="Changed in this step"
                  className="h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{ backgroundColor: BAR_COLOR[tone === 'neutral' ? 'good' : tone] }}
                />
              )}
            </div>
            <div
              className="mt-0.5 pl-1.5 text-[14px] font-bold leading-tight tracking-tight"
              style={{ color: VALUE_COLOR[tone] }}
            >
              {m.value}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
