import type { View } from '../App'
import { NetworkGraph } from '../components/NetworkGraph'
import { BizTag, EmptyState, HudCheck, Metric, Panel, PriorityBadge, StatusBar } from '../components/ui'
import { daysUntil, fmtMoney, fmtTime, relDay } from '../lib/format'
import { matchesFilter, useStore } from '../store'
import { PRIORITY_META, STAGE_META } from '../types'

export function Overview({ setView }: { setView: (v: View) => void }) {
  const { state, dispatch, filter } = useStore()

  const tasks = state.tasks.filter((t) => matchesFilter(t.business, filter))
  const openToday = tasks.filter((t) => !t.done && daysUntil(t.due) <= 0)
  const urgent = openToday
    .filter((t) => t.priority === 'critical' || t.priority === 'high')
    .sort((a, b) => PRIORITY_META[a.priority].rank - PRIORITY_META[b.priority].rank)

  const followUps = state.followUps.filter((f) => !f.done && matchesFilter(f.business, filter))
  const dueFollowUps = followUps
    .filter((f) => daysUntil(f.dueDate) <= 0)
    .sort((a, b) => daysUntil(a.dueDate) - daysUntil(b.dueDate))

  const todayMeetings = state.meetings
    .filter((m) => matchesFilter(m.business, filter))
    .filter((m) => {
      const d = new Date(m.start)
      const now = new Date()
      return d.toDateString() === now.toDateString()
    })
    .sort((a, b) => a.start.localeCompare(b.start))

  const openOpps = state.opportunities.filter(
    (o) => o.stage !== 'won' && o.stage !== 'lost' && matchesFilter(o.business, filter),
  )
  const pipelineValue = openOpps.reduce((s, o) => s + o.value, 0)
  const weighted = openOpps.reduce((s, o) => s + (o.value * o.probability) / 100, 0)
  const topOpps = [...openOpps].sort((a, b) => b.value - a.value).slice(0, 4)

  const doneCount = tasks.filter((t) => t.done).length
  const clearRate = tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
      {/* Metrics row */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4 xl:col-span-3">
        <Metric
          label="Open Directives"
          value={openToday.length}
          sub={`${urgent.length} high signal`}
          tone={urgent.some((t) => t.priority === 'critical') ? 'bad' : 'default'}
        />
        <Metric
          label="Follow-Ups Due"
          value={dueFollowUps.length}
          sub={`${followUps.length} total tracked`}
          tone={dueFollowUps.length > 2 ? 'warn' : 'default'}
        />
        <Metric label="Pipeline Value" value={fmtMoney(pipelineValue)} sub={`weighted ${fmtMoney(Math.round(weighted))}`} tone="good" />
        <Metric label="Task Clear Rate" value={`${clearRate}%`} sub={`${doneCount}/${tasks.length} complete`} />
      </div>

      {/* Network centerpiece */}
      <Panel
        title="Operations Grid"
        code="SYS://NET.VIS"
        featured
        className="xl:col-span-2 min-h-[300px]"
        right={<span className="hud-label !text-matrix-dim">LIVE</span>}
      >
        <div className="h-[260px]">
          <NetworkGraph opportunities={state.opportunities} />
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 border-t border-line pt-3">
          <span className="font-mono text-[10px] text-ink-faint">NODE SIZE = DEAL VALUE</span>
          <span className="font-mono text-[10px] text-ink-faint">SATELLITES = OPEN OPPORTUNITIES</span>
        </div>
      </Panel>

      {/* Today's priorities */}
      <Panel
        title="Priority Queue"
        code="OPS://TODAY"
        featured
        right={
          <button onClick={() => setView('today')} className="hud-label !text-matrix-dim hover:!text-matrix">
            OPEN →
          </button>
        }
      >
        {urgent.length === 0 && <EmptyState text="queue clear — no urgent directives" />}
        <ul className="space-y-2">
          {urgent.slice(0, 6).map((t) => (
            <li key={t.id} className="flex items-start gap-2.5">
              <HudCheck checked={t.done} onChange={() => dispatch({ type: 'task/toggle', id: t.id })} label={t.title} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-[13px] text-ink">{t.title}</div>
                <div className="mt-0.5 flex items-center gap-1.5">
                  <PriorityBadge priority={t.priority} />
                  <BizTag business={t.business} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Panel>

      {/* Meetings today */}
      <Panel
        title="Meetings // T+0"
        code="CAL://NOW"
        right={
          <button onClick={() => setView('meetings')} className="hud-label !text-matrix-dim hover:!text-matrix">
            OPEN →
          </button>
        }
      >
        {todayMeetings.length === 0 && <EmptyState text="no engagements scheduled today" />}
        <ul className="space-y-3">
          {todayMeetings.map((m) => {
            const prepDone = m.prep.filter((p) => p.done).length
            const ready = prepDone === m.prep.length
            return (
              <li key={m.id} className="border-l-2 border-line-2 pl-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold tabular-nums text-matrix-dim">
                    {fmtTime(m.start)}
                  </span>
                  <BizTag business={m.business} />
                </div>
                <div className="mt-0.5 text-[13px] text-ink">{m.title}</div>
                <div className="mt-1 flex items-center gap-2">
                  <StatusBar
                    value={(prepDone / Math.max(m.prep.length, 1)) * 100}
                    color={ready ? 'var(--color-matrix-dim)' : 'var(--color-amber)'}
                    className="max-w-24"
                  />
                  <span className="font-mono text-[10px] text-ink-faint">
                    PREP {prepDone}/{m.prep.length}
                  </span>
                </div>
              </li>
            )
          })}
        </ul>
      </Panel>

      {/* Follow-ups due */}
      <Panel
        title="Follow-Up Signals"
        code="COM://DUE"
        right={
          <button onClick={() => setView('followups')} className="hud-label !text-matrix-dim hover:!text-matrix">
            OPEN →
          </button>
        }
      >
        {dueFollowUps.length === 0 && <EmptyState text="no contacts awaiting response" />}
        <ul className="space-y-2.5">
          {dueFollowUps.slice(0, 5).map((f) => {
            const overdue = daysUntil(f.dueDate) < 0
            return (
              <li key={f.id} className="flex items-center gap-2.5">
                <span
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${overdue ? 'bg-red hud-live-red' : 'bg-amber'}`}
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13px] text-ink">
                    {f.contact} <span className="text-ink-faint">· {f.company}</span>
                  </div>
                </div>
                <span className={`font-mono text-[10px] font-semibold ${overdue ? 'text-red' : 'text-amber'}`}>
                  {relDay(f.dueDate)}
                </span>
                <BizTag business={f.business} />
              </li>
            )
          })}
        </ul>
      </Panel>

      {/* Top opportunities */}
      <Panel
        title="Opportunity Radar"
        code="PIP://TOP"
        right={
          <button onClick={() => setView('pipeline')} className="hud-label !text-matrix-dim hover:!text-matrix">
            OPEN →
          </button>
        }
      >
        {topOpps.length === 0 && <EmptyState text="no open opportunities in scope" />}
        <ul className="space-y-3">
          {topOpps.map((o) => (
            <li key={o.id}>
              <div className="flex items-center justify-between gap-2">
                <span className="min-w-0 truncate text-[13px] text-ink">{o.company}</span>
                <span className="font-mono text-xs font-semibold text-matrix">{fmtMoney(o.value)}</span>
              </div>
              <div className="mt-1 flex items-center gap-2">
                <StatusBar value={o.probability} className="flex-1" />
                <span className="font-mono text-[10px] text-ink-faint">{o.probability}%</span>
                <span className="hud-label !text-[9px]">{STAGE_META[o.stage].label}</span>
                <BizTag business={o.business} />
              </div>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  )
}
