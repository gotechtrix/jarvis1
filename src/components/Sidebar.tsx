import type { View } from '../App'
import { useStore } from '../store'

const NAV: { id: View; label: string; code: string; icon: string }[] = [
  { id: 'overview', label: 'Overview', code: '01', icon: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z' },
  { id: 'today', label: 'Today', code: '02', icon: 'M12 2v4M12 18v4M2 12h4M18 12h4M12 8a4 4 0 110 8 4 4 0 010-8z' },
  { id: 'followups', label: 'Follow-Ups', code: '03', icon: 'M3 8l9 6 9-6M3 8v10h18V8M3 8l9-4 9 4' },
  { id: 'meetings', label: 'Meetings', code: '04', icon: 'M8 7a3 3 0 116 0 3 3 0 01-6 0zM4 21v-2a5 5 0 015-5h4a5 5 0 015 5v2' },
  { id: 'pipeline', label: 'Pipeline', code: '05', icon: 'M4 6h16M4 12h12M4 18h8' },
  { id: 'content', label: 'Content & Events', code: '06', icon: 'M5 4h14v16H5zM9 8h6M9 12h6M9 16h4' },
  { id: 'review', label: 'Weekly Review', code: '07', icon: 'M4 20V10M10 20V4M16 20v-8M22 20H2' },
  { id: 'capture', label: 'Capture', code: '08', icon: 'M12 5v14M5 12h14' },
]

export function Sidebar({
  view,
  setView,
  open,
  setOpen,
}: {
  view: View
  setView: (v: View) => void
  open: boolean
  setOpen: (o: boolean) => void
}) {
  const { state } = useStore()
  const untriaged = state.captures.filter((c) => !c.triaged).length

  return (
    <>
      {open && (
        <button
          aria-label="Close navigation"
          className="fixed inset-0 z-30 bg-void/70 backdrop-blur-sm lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-56 flex-col border-r border-line bg-abyss/95 backdrop-blur transition-transform lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Identity */}
        <div className="flex items-center gap-3 border-b border-line px-4 py-4">
          <div className="relative flex h-8 w-8 items-center justify-center rounded-[4px] border border-matrix-deep bg-matrix-ghost shadow-glow">
            <span className="font-mono text-sm font-bold text-matrix">J</span>
            <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-matrix hud-live" />
          </div>
          <div className="min-w-0">
            <div className="font-mono text-sm font-bold tracking-widest text-ink">JARVIS-1</div>
            <div className="hud-label !text-[9px]">Command Center</div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-2 py-3">
          <div className="hud-label px-2 pb-2">Subsystems</div>
          {NAV.map((item) => {
            const active = view === item.id
            return (
              <button
                key={item.id}
                onClick={() => {
                  setView(item.id)
                  setOpen(false)
                }}
                className={`group mb-0.5 flex w-full items-center gap-3 rounded-[3px] border-l-2 px-2.5 py-2 text-left transition-all ${
                  active
                    ? 'border-matrix bg-matrix-ghost/60 text-matrix shadow-glow'
                    : 'border-transparent text-ink-dim hover:bg-raise/40 hover:text-ink'
                }`}
              >
                <svg
                  viewBox="0 0 24 24"
                  className={`h-4 w-4 shrink-0 ${active ? 'text-matrix' : 'text-ink-faint group-hover:text-ink-dim'}`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d={item.icon} />
                </svg>
                <span className="flex-1 truncate text-[13px] font-medium">{item.label}</span>
                {item.id === 'capture' && untriaged > 0 ? (
                  <span className="rounded-[3px] border border-amber/40 bg-amber/10 px-1 font-mono text-[10px] font-bold text-amber">
                    {untriaged}
                  </span>
                ) : (
                  <span className="font-mono text-[9px] text-ink-faint/60">{item.code}</span>
                )}
              </button>
            )
          })}
        </nav>

        {/* System footer */}
        <div className="border-t border-line px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-matrix hud-live" />
            <span className="hud-label !text-matrix-dim">Systems Nominal</span>
          </div>
          <div className="mt-1.5 font-mono text-[9px] text-ink-faint/70">
            OPERATOR: BRANDON · v1.0.0
          </div>
        </div>
      </aside>
    </>
  )
}
