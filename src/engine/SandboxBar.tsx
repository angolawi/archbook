import { Minus, Plus, RotateCcw, Skull, SlidersHorizontal } from 'lucide-react';
import { getUiStrings } from '@/i18n/ui';
import type { Locale } from '@/lib/storage';
import type { SandboxDefinition, SandboxState } from '@/engine/types';

interface SandboxBarProps {
  locale?: Locale;
  sandbox: SandboxDefinition;
  state: SandboxState;
  onChange: (key: string, value: number | string | boolean | string[]) => void;
  onReset: () => void;
}

export default function SandboxBar({ locale = 'en', sandbox, state, onChange, onReset }: SandboxBarProps) {
  const ui = getUiStrings(locale);
  return (
    <div
      className="notebook-card flex flex-col gap-2.5 border-[var(--accent-border)]/45 bg-[var(--card-elevated)] px-3 py-2.5"
      role="region"
      aria-label="Interactive simulation controls"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-1.5 gap-y-0.5 text-[11px] font-bold uppercase tracking-wider text-[var(--ink)]">
          <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--tone-good)]" />
            <span>{ui.stage.playWithSystem}</span>
          </span>
          <span className="hidden font-normal normal-case tracking-normal text-[var(--muted)] sm:inline">
            — {sandbox.hint}
          </span>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="btn-secondary flex shrink-0 cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[10.5px] font-semibold"
        >
          <RotateCcw className="h-3 w-3" />
          <span>{ui.stage.reset}</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5">
        {sandbox.controls.map((ctrl) => {
          if (ctrl.kind === 'slider') {
            const val = Number(state[ctrl.id] ?? ctrl.defaultValue);
            return (
              <label key={ctrl.id} className="flex min-w-[180px] flex-col gap-1">
                <span className="flex items-center justify-between gap-2 text-[10.5px] text-[var(--muted)]">
                  <span>{ctrl.label}</span>
                  <strong className="text-[var(--ink)]">
                    {val.toLocaleString()} {ctrl.unit}
                  </strong>
                </span>
                <input
                  type="range"
                  min={ctrl.min}
                  max={ctrl.max}
                  step={ctrl.step}
                  value={val}
                  onChange={(e) => onChange(ctrl.id, Number(e.target.value))}
                  className="h-1.5 w-full cursor-pointer accent-[var(--tone-good)]"
                />
              </label>
            );
          }

          if (ctrl.kind === 'select') {
            const val = String(state[ctrl.id] ?? ctrl.defaultValue);
            return (
              <label key={ctrl.id} className="flex items-center gap-2 text-[11px]">
                <span className="text-[var(--muted)]">{ctrl.label}</span>
                <select
                  value={val}
                  onChange={(e) => onChange(ctrl.id, e.target.value)}
                  className="rounded-lg border border-[var(--line-strong)] bg-[var(--sheet)] px-2 py-1 text-[11px] font-semibold text-[var(--ink)]"
                >
                  {ctrl.options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>
            );
          }

          if (ctrl.kind === 'toggle') {
            const checked = Boolean(state[ctrl.id] ?? ctrl.defaultValue);
            return (
              <button
                key={ctrl.id}
                type="button"
                role="switch"
                aria-checked={checked}
                onClick={() => onChange(ctrl.id, !checked)}
                className={[
                  'flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors',
                  checked
                    ? 'border-[var(--tone-good-border)] bg-[var(--tone-good-bg)] text-[var(--tone-good-ink)]'
                    : 'border-[var(--line-strong)] bg-[var(--sheet)] text-[var(--ink-2)]'
                ].join(' ')}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: checked ? 'var(--tone-good)' : 'var(--muted)' }}
                />
                <span>{ctrl.label}</span>
              </button>
            );
          }

          if (ctrl.kind === 'stepper') {
            const val = Number(state[ctrl.id] ?? ctrl.defaultValue);
            return (
              <div key={ctrl.id} className="flex items-center gap-1.5 text-[11px]">
                <span className="text-[var(--muted)]">{ctrl.label}</span>
                <div className="flex items-center rounded-lg border border-[var(--line-strong)] bg-[var(--sheet)]">
                  <button
                    type="button"
                    aria-label={`Decrease ${ctrl.label}`}
                    disabled={val <= ctrl.min}
                    onClick={() => onChange(ctrl.id, Math.max(ctrl.min, val - 1))}
                    className="grid h-6 w-6 cursor-pointer place-items-center disabled:opacity-40"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="min-w-[24px] text-center font-bold text-[var(--ink)]">{val}</span>
                  <button
                    type="button"
                    aria-label={`Increase ${ctrl.label}`}
                    disabled={val >= ctrl.max}
                    onClick={() => onChange(ctrl.id, Math.min(ctrl.max, val + 1))}
                    className="grid h-6 w-6 cursor-pointer place-items-center disabled:opacity-40"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
              </div>
            );
          }

          if (ctrl.kind === 'node-kill') {
            const killed = Array.isArray(state[ctrl.id]) ? (state[ctrl.id] as string[]) : [];
            return (
              <div key={ctrl.id} className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="text-[var(--muted)]">{ctrl.label}:</span>
                {ctrl.targets.map((target) => {
                  const isDead = killed.includes(target.id);
                  return (
                    <button
                      key={target.id}
                      type="button"
                      onClick={() => {
                        const next = isDead
                          ? killed.filter((id) => id !== target.id)
                          : [...killed, target.id];
                        onChange(ctrl.id, next);
                      }}
                      className={[
                        'flex cursor-pointer items-center gap-1 rounded-lg border px-2 py-1 text-[10.5px] font-semibold transition-colors',
                        isDead
                          ? 'border-[var(--tone-bad-border)] bg-[var(--tone-bad-bg)] text-[var(--tone-bad-ink)]'
                          : 'border-[var(--line-strong)] bg-[var(--sheet)] text-[var(--ink-2)] hover:border-[var(--ink)]'
                      ].join(' ')}
                    >
                      <Skull className="h-3 w-3" />
                      <span>{target.label}</span>
                    </button>
                  );
                })}
              </div>
            );
          }

          return null;
        })}
      </div>
    </div>
  );
}
