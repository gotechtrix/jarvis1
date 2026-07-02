import { useEffect, useState } from 'react'
import { BUSINESS_META, type Business } from '../types'
import { useStore, type BusinessFilter } from '../store'

const FILTERS: { id: BusinessFilter; label: string }[] = [
  { id: 'all', label: 'ALL' },
  { id: 'xtechs', label: 'XT' },
  { id: 'techtrix', label: 'TT' },
  { id: 'avgjoe', label: 'AJ' },
]

export function TopBar({ onMenu, title }: { onMenu: () => void; title: string }) {
  const { filter, setFilter, setCaptureOpen, state } = useStore()
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  const critical = state.tasks.filter((t) => !t.done && t.priority === 'critical').length

  return (
    <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-line bg-void/85 px-4 py-2.5 backdrop-blur">
      <button
        onClick={onMenu}
        className="rounded-[3px] border border-line-2 p-1.5 text-ink-dim hover:text-ink lg:hidden"
        aria-label="Open navigation"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" />
        </svg>
      </button>

      <div className="min-w-0 flex-1">
        <div className="hud-label !text-[9px]">Active Module</div>
        <h1 className="truncate font-mono text-sm font-bold uppercase tracking-widest text-ink">
          {title}
        </h1>
      </div>

      {/* Threat / alert readout */}
      <div className="hidden items-center gap-2 md:flex">
        {critical > 0 ? (
          <span className="flex items-center gap-1.5 rounded-[3px] border border-red/40 bg-red/10 px-2 py-1 font-mono text-[10px] font-bold tracking-wider text-red">
            <span className="h-1.5 w-1.5 rounded-full bg-red hud-live-red" />
            {critical} CRITICAL
          </span>
        ) : (
          <span className="flex items-center gap-1.5 rounded-[3px] border border-matrix-deep bg-matrix-ghost/50 px-2 py-1 font-mono text-[10px] font-bold tracking-wider text-matrix-dim">
            <span className="h-1.5 w-1.5 rounded-full bg-matrix hud-live" />
            NOMINAL
          </span>
        )}
      </div>

      {/* Business filter */}
      <div className="flex items-center rounded-[3px] border border-line-2 p-0.5" role="tablist" aria-label="Business filter">
        {FILTERS.map((f) => {
          const active = filter === f.id
          const color = f.id === 'all' ? 'var(--color-matrix)' : BUSINESS_META[f.id as Business].color
          return (
            <button
              key={f.id}
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(f.id)}
              className="rounded-[2px] px-2 py-1 font-mono text-[10px] font-bold tracking-wider transition-all"
              style={
                active
                  ? {
                      color,
                      background: `color-mix(in srgb, ${color} 12%, transparent)`,
                      boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${color} 40%, transparent)`,
                    }
                  : { color: 'var(--color-ink-faint)' }
              }
            >
              {f.label}
            </button>
          )
        })}
      </div>

      {/* Quick capture */}
      <button
        onClick={() => setCaptureOpen(true)}
        className="flex items-center gap-1.5 rounded-[3px] border border-matrix-deep bg-matrix-ghost px-2.5 py-1.5 font-mono text-[10px] font-bold tracking-wider text-matrix transition-all hover:shadow-glow"
        title="Quick capture (press C)"
      >
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 5v14M5 12h14" strokeLinecap="round" />
        </svg>
        <span className="hidden sm:inline">CAPTURE</span>
        <kbd className="hidden rounded-[2px] border border-matrix-deep px-1 text-[9px] text-matrix-dim md:inline">C</kbd>
      </button>

      {/* Clock */}
      <div className="hidden text-right lg:block">
        <div className="font-mono text-sm font-semibold tabular-nums text-ink">
          {now.toLocaleTimeString('en-US', { hour12: false })}
        </div>
        <div className="hud-label !text-[9px]">
          {now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
        </div>
      </div>
    </header>
  )
}
