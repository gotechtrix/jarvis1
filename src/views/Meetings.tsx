import { BizTag, EmptyState, HudCheck, Panel, StatusBar } from '../components/ui'
import { fmtTime } from '../lib/format'
import { matchesFilter, useStore } from '../store'
import type { Meeting } from '../types'

function MeetingCard({ m }: { m: Meeting }) {
  const { dispatch } = useStore()
  const prepDone = m.prep.filter((p) => p.done).length
  const ready = m.prep.length > 0 && prepDone === m.prep.length
  const start = new Date(m.start)
  const past = start.getTime() + m.minutes * 60_000 < Date.now()

  return (
    <Panel
      title={fmtTime(m.start)}
      code={`${m.minutes} MIN · ${m.location.toUpperCase()}`}
      className={past ? 'opacity-50' : ''}
      right={
        <span
          className={`rounded-[3px] border px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wider ${
            past
              ? 'border-line-2 text-ink-faint'
              : ready
                ? 'border-matrix-deep bg-matrix-ghost text-matrix'
                : 'border-amber/40 bg-amber/10 text-amber'
          }`}
        >
          {past ? 'COMPLETE' : ready ? 'BRIEFED' : 'PREP REQUIRED'}
        </span>
      }
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-[15px] font-semibold text-ink">{m.title}</h3>
        <BizTag business={m.business} />
      </div>
      <div className="mt-1 font-mono text-[11px] text-ink-faint">
        ATTENDEES: {m.attendees.join(' / ')}
      </div>

      {m.prep.length > 0 && (
        <div className="mt-3 border-t border-line pt-3">
          <div className="mb-2 flex items-center gap-3">
            <span className="hud-label">Briefing Checklist</span>
            <StatusBar
              value={(prepDone / m.prep.length) * 100}
              color={ready ? 'var(--color-matrix-dim)' : 'var(--color-amber)'}
              className="max-w-32"
            />
            <span className="font-mono text-[10px] text-ink-faint">
              {prepDone}/{m.prep.length}
            </span>
          </div>
          <ul className="space-y-1.5">
            {m.prep.map((p) => (
              <li key={p.id} className="flex items-center gap-2.5">
                <HudCheck
                  checked={p.done}
                  onChange={() => dispatch({ type: 'meeting/prep', meetingId: m.id, prepId: p.id })}
                  label={p.text}
                />
                <span className={`text-[13px] ${p.done ? 'text-ink-faint line-through' : 'text-ink'}`}>
                  {p.text}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Panel>
  )
}

export function Meetings() {
  const { state, filter } = useStore()
  const meetings = state.meetings
    .filter((m) => matchesFilter(m.business, filter))
    .sort((a, b) => a.start.localeCompare(b.start))

  const todayStr = new Date().toDateString()
  const today = meetings.filter((m) => new Date(m.start).toDateString() === todayStr)
  const later = meetings.filter((m) => new Date(m.start).toDateString() !== todayStr)

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="mb-1 flex items-center gap-2">
        <span className="h-1.5 w-1.5 rounded-full bg-matrix hud-live" />
        <span className="hud-label !text-matrix-dim">Engagements // T+0 — {today.length}</span>
      </div>
      {today.length === 0 && (
        <Panel title="Today" code="CAL://T+0">
          <EmptyState text="no engagements today — deep work window" />
        </Panel>
      )}
      <div className="space-y-3">
        {today.map((m) => (
          <MeetingCard key={m.id} m={m} />
        ))}
      </div>

      {later.length > 0 && (
        <>
          <div className="mb-1 mt-6 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-matrix-deep" />
            <span className="hud-label">Upcoming — {later.length}</span>
          </div>
          <div className="space-y-3">
            {later.map((m) => (
              <MeetingCard key={m.id} m={m} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
