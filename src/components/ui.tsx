import type { ReactNode } from 'react'
import { BUSINESS_META, PRIORITY_META, type Business, type Priority } from '../types'

/** Tactical panel — a system module card. */
export function Panel({
  title,
  code,
  right,
  children,
  className = '',
  featured = false,
}: {
  title: string
  code?: string
  right?: ReactNode
  children: ReactNode
  className?: string
  featured?: boolean
}) {
  return (
    <section className={`hud-panel hud-enter ${featured ? 'hud-corners' : ''} ${className}`}>
      <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-2.5">
        <div className="flex items-baseline gap-2.5 min-w-0">
          <h2 className="hud-label !text-matrix-dim truncate">{title}</h2>
          {code && <span className="hud-label hidden sm:inline">{code}</span>}
        </div>
        {right && <div className="flex items-center gap-2 shrink-0">{right}</div>}
      </header>
      <div className="p-4">{children}</div>
    </section>
  )
}

/** Compact business ownership tag: XT / TT / AJ / SH. */
export function BizTag({ business, full = false }: { business: Business; full?: boolean }) {
  const meta = BUSINESS_META[business]
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-[3px] border px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider shrink-0"
      style={{
        color: meta.color,
        borderColor: `color-mix(in srgb, ${meta.color} 35%, transparent)`,
        background: `color-mix(in srgb, ${meta.color} 8%, transparent)`,
      }}
      title={meta.label}
    >
      <span
        className="h-1 w-1 rounded-full"
        style={{ background: meta.color, boxShadow: `0 0 4px ${meta.color}` }}
      />
      {full ? meta.label.toUpperCase() : meta.short}
    </span>
  )
}

/** Priority indicator styled as a command signal. */
export function PriorityBadge({ priority }: { priority: Priority }) {
  const meta = PRIORITY_META[priority]
  const styles: Record<Priority, string> = {
    critical: 'text-red border-red/40 bg-red/10',
    high: 'text-amber border-amber/40 bg-amber/10',
    medium: 'text-matrix-dim border-matrix-dim/40 bg-matrix-dim/10',
    low: 'text-ink-faint border-line-2 bg-raise/40',
  }
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-[3px] border px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wider ${styles[priority]}`}
    >
      {priority === 'critical' && <span className="h-1 w-1 rounded-full bg-red hud-live-red" />}
      {meta.label}
    </span>
  )
}

/** Thin tactical progress/status bar. */
export function StatusBar({
  value,
  color = 'var(--color-matrix-dim)',
  className = '',
}: {
  value: number // 0-100
  color?: string
  className?: string
}) {
  const v = Math.max(0, Math.min(100, value))
  return (
    <div className={`h-1 w-full overflow-hidden rounded-full bg-raise ${className}`}>
      <div
        className="h-full rounded-full transition-all duration-700"
        style={{ width: `${v}%`, background: color, boxShadow: `0 0 6px ${color}` }}
      />
    </div>
  )
}

/** Glowing metric card. */
export function Metric({
  label,
  value,
  sub,
  tone = 'default',
}: {
  label: string
  value: ReactNode
  sub?: string
  tone?: 'default' | 'good' | 'warn' | 'bad'
}) {
  const tones = {
    default: 'text-ink',
    good: 'text-matrix drop-shadow-[0_0_10px_rgba(43,255,136,0.35)]',
    warn: 'text-amber drop-shadow-[0_0_10px_rgba(255,180,84,0.3)]',
    bad: 'text-red drop-shadow-[0_0_10px_rgba(255,92,92,0.3)]',
  }
  return (
    <div className="hud-panel px-4 py-3">
      <div className="hud-label">{label}</div>
      <div className={`mt-1 font-mono text-2xl font-semibold tabular-nums ${tones[tone]}`}>
        {value}
      </div>
      {sub && <div className="mt-0.5 font-mono text-[11px] text-ink-faint">{sub}</div>}
    </div>
  )
}

/** Terminal-style checkbox. */
export function HudCheck({
  checked,
  onChange,
  label,
}: {
  checked: boolean
  onChange: () => void
  label?: string
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label ?? 'toggle'}
      onClick={onChange}
      className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[3px] border font-mono text-[11px] leading-none transition-colors ${
        checked
          ? 'border-matrix-dim bg-matrix-ghost text-matrix shadow-glow'
          : 'border-line-2 bg-panel text-transparent hover:border-matrix-deep hover:text-matrix-deep'
      }`}
    >
      ✓
    </button>
  )
}

export function EmptyState({ text }: { text: string }) {
  return (
    <div className="flex flex-col items-center gap-1 py-6 text-center">
      <span className="font-mono text-xs text-ink-faint">{'// ' + text}</span>
    </div>
  )
}

/** Small mono action button. */
export function HudButton({
  children,
  onClick,
  tone = 'default',
  className = '',
}: {
  children: ReactNode
  onClick?: () => void
  tone?: 'default' | 'primary' | 'danger'
  className?: string
}) {
  const tones = {
    default:
      'border-line-2 text-ink-dim hover:text-ink hover:border-matrix-deep hover:bg-raise/50',
    primary:
      'border-matrix-deep bg-matrix-ghost text-matrix hover:shadow-glow hover:border-matrix-dim',
    danger: 'border-red/30 text-red/80 hover:text-red hover:border-red/60 hover:bg-red/10',
  }
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-[3px] border px-2 py-1 font-mono text-[10px] font-semibold tracking-wider uppercase transition-all ${tones[tone]} ${className}`}
    >
      {children}
    </button>
  )
}
