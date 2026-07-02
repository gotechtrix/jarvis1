import { BizTag, HudCheck, Metric, Panel, StatusBar } from '../components/ui'
import { fmtMoney } from '../lib/format'
import { useStore } from '../store'
import { BUSINESS_META, type Business } from '../types'

const UNITS: Business[] = ['xtechs', 'techtrix', 'avgjoe']

export function Review() {
  const { state, dispatch } = useStore()

  const doneCount = state.review.filter((r) => r.done).length
  const pct = state.review.length ? Math.round((doneCount / state.review.length) * 100) : 0

  const openTasks = state.tasks.filter((t) => !t.done).length
  const clearedTasks = state.tasks.filter((t) => t.done).length
  const openFollowUps = state.followUps.filter((f) => !f.done).length
  const wonValue = state.opportunities
    .filter((o) => o.stage === 'won')
    .reduce((s, o) => s + o.value, 0)

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Metric label="Review Progress" value={`${pct}%`} sub={`${doneCount}/${state.review.length} checks`} tone={pct === 100 ? 'good' : 'default'} />
        <Metric label="Directives Cleared" value={clearedTasks} sub={`${openTasks} still open`} />
        <Metric label="Open Follow-Ups" value={openFollowUps} tone={openFollowUps > 5 ? 'warn' : 'default'} />
        <Metric label="Closed Won" value={fmtMoney(wonValue)} tone="good" />
      </div>

      {/* Per-business subsystem report */}
      <div className="grid gap-4 md:grid-cols-3">
        {UNITS.map((b) => {
          const meta = BUSINESS_META[b]
          const tasks = state.tasks.filter((t) => t.business === b)
          const open = tasks.filter((t) => !t.done).length
          const opps = state.opportunities.filter(
            (o) => o.business === b && o.stage !== 'won' && o.stage !== 'lost',
          )
          const value = opps.reduce((s, o) => s + o.value, 0)
          const fus = state.followUps.filter((f) => f.business === b && !f.done).length
          const health = Math.max(15, 100 - open * 12 - fus * 8)
          return (
            <div
              key={b}
              className="hud-panel hud-enter p-4"
              style={{ borderTop: `2px solid ${meta.color}` }}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold tracking-widest" style={{ color: meta.color }}>
                  {meta.label.toUpperCase()}
                </span>
                <span className="hud-label !text-[9px]">UNIT.{meta.short}</span>
              </div>
              <div className="mt-3 space-y-2 font-mono text-[11px]">
                <div className="flex justify-between text-ink-dim">
                  <span>OPEN DIRECTIVES</span>
                  <span className="text-ink">{open}</span>
                </div>
                <div className="flex justify-between text-ink-dim">
                  <span>FOLLOW-UPS</span>
                  <span className="text-ink">{fus}</span>
                </div>
                <div className="flex justify-between text-ink-dim">
                  <span>OPEN PIPELINE</span>
                  <span className="text-ink">{fmtMoney(value)}</span>
                </div>
              </div>
              <div className="mt-3 border-t border-line pt-2.5">
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="hud-label !text-[9px]">Load Headroom</span>
                  <span className="font-mono text-[10px]" style={{ color: meta.color }}>
                    {health}%
                  </span>
                </div>
                <StatusBar value={health} color={meta.color} />
              </div>
            </div>
          )
        })}
      </div>

      <Panel
        title="Weekly Review Protocol"
        code="REV://CHECKLIST"
        featured
        right={<StatusBar value={pct} className="w-24" />}
      >
        <ul className="space-y-2.5">
          {state.review.map((r) => (
            <li key={r.id} className="flex items-center gap-3">
              <HudCheck checked={r.done} onChange={() => dispatch({ type: 'review/toggle', id: r.id })} label={r.text} />
              <span className={`flex-1 text-sm ${r.done ? 'text-ink-faint line-through' : 'text-ink'}`}>
                {r.text}
              </span>
              <BizTag business={r.business} />
            </li>
          ))}
        </ul>
        <div className="mt-4 border-t border-line pt-3 font-mono text-[10px] leading-relaxed text-ink-faint">
          PROTOCOL: RUN EVERY FRIDAY 16:00. CLEAR ALL CHECKS BEFORE SHUTDOWN.
          <br />
          DECISION RULE: ANY METRIC RED TWO WEEKS RUNNING → SCHEDULE A FIX BLOCK MONDAY.
        </div>
      </Panel>
    </div>
  )
}
