import { BizTag, EmptyState, Metric, StatusBar } from '../components/ui'
import { fmtDate, fmtMoney } from '../lib/format'
import { matchesFilter, useStore } from '../store'
import { STAGE_META, type Opportunity, type Stage } from '../types'

const BOARD_STAGES: Stage[] = ['lead', 'qualified', 'proposal', 'negotiation']

function OppCard({ o }: { o: Opportunity }) {
  const { dispatch } = useStore()
  const order = STAGE_META[o.stage].order
  const canBack = order > 0
  const canFwd = order < 3

  const move = (dir: -1 | 1) => {
    const next = BOARD_STAGES[order + dir]
    if (next) dispatch({ type: 'opp/stage', id: o.id, stage: next })
  }

  return (
    <div className="hud-panel p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="truncate text-[13px] font-medium text-ink">{o.company}</div>
          <div className="truncate text-xs text-ink-dim">{o.name}</div>
        </div>
        <span className="font-mono text-sm font-semibold text-matrix">{fmtMoney(o.value)}</span>
      </div>
      <div className="mt-2 flex items-center gap-2">
        <StatusBar value={o.probability} className="flex-1" />
        <span className="font-mono text-[10px] text-ink-faint">{o.probability}%</span>
      </div>
      <div className="mt-2 text-xs text-ink-dim">→ {o.nextAction}</div>
      <div className="mt-2 flex items-center justify-between gap-2 border-t border-line pt-2">
        <div className="flex items-center gap-1.5">
          <BizTag business={o.business} />
          <span className="font-mono text-[9px] text-ink-faint">ETA {fmtDate(o.closeDate)}</span>
        </div>
        <div className="flex gap-1">
          <button
            onClick={() => move(-1)}
            disabled={!canBack}
            aria-label="Move back a stage"
            className="rounded-[2px] border border-line-2 px-1.5 py-0.5 font-mono text-[10px] text-ink-dim transition-colors hover:border-matrix-deep hover:text-ink disabled:opacity-30"
          >
            ◀
          </button>
          <button
            onClick={() => move(1)}
            disabled={!canFwd}
            aria-label="Advance a stage"
            className="rounded-[2px] border border-line-2 px-1.5 py-0.5 font-mono text-[10px] text-ink-dim transition-colors hover:border-matrix-deep hover:text-ink disabled:opacity-30"
          >
            ▶
          </button>
          <button
            onClick={() => dispatch({ type: 'opp/stage', id: o.id, stage: 'won' })}
            className="rounded-[2px] border border-matrix-deep bg-matrix-ghost px-1.5 py-0.5 font-mono text-[10px] font-bold text-matrix transition-all hover:shadow-glow"
            title="Mark won"
          >
            WIN
          </button>
          <button
            onClick={() => dispatch({ type: 'opp/stage', id: o.id, stage: 'lost' })}
            className="rounded-[2px] border border-red/30 px-1.5 py-0.5 font-mono text-[10px] text-red/70 transition-colors hover:border-red/60 hover:text-red"
            title="Mark lost"
          >
            ✕
          </button>
        </div>
      </div>
    </div>
  )
}

export function Pipeline() {
  const { state, filter } = useStore()
  const opps = state.opportunities.filter((o) => matchesFilter(o.business, filter))
  const open = opps.filter((o) => o.stage !== 'won' && o.stage !== 'lost')
  const won = opps.filter((o) => o.stage === 'won')
  const lost = opps.filter((o) => o.stage === 'lost')

  const totalOpen = open.reduce((s, o) => s + o.value, 0)
  const weighted = open.reduce((s, o) => s + (o.value * o.probability) / 100, 0)
  const wonValue = won.reduce((s, o) => s + o.value, 0)

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Metric label="Open Pipeline" value={fmtMoney(totalOpen)} sub={`${open.length} opportunities`} tone="good" />
        <Metric label="Weighted Forecast" value={fmtMoney(Math.round(weighted))} sub="probability adjusted" />
        <Metric label="Closed Won" value={fmtMoney(wonValue)} sub={`${won.length} ${won.length === 1 ? 'deal' : 'deals'}`} tone="good" />
        <Metric label="Closed Lost" value={lost.length} sub="this period" tone={lost.length > 0 ? 'warn' : 'default'} />
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        {BOARD_STAGES.map((stage) => {
          const items = open.filter((o) => o.stage === stage)
          const value = items.reduce((s, o) => s + o.value, 0)
          return (
            <div key={stage} className="flex flex-col">
              <div className="mb-2 flex items-center justify-between border-b border-line-2 pb-2">
                <span className="hud-label !text-matrix-dim">{STAGE_META[stage].label}</span>
                <span className="font-mono text-[10px] text-ink-faint">
                  {items.length} · {fmtMoney(value)}
                </span>
              </div>
              <div className="space-y-2.5">
                {items.length === 0 && (
                  <div className="rounded-[3px] border border-dashed border-line py-6 text-center font-mono text-[10px] text-ink-faint/60">
                    NO SIGNALS
                  </div>
                )}
                {items.map((o) => (
                  <OppCard key={o.id} o={o} />
                ))}
              </div>
            </div>
          )
        })}
      </div>

      {(won.length > 0 || lost.length > 0) && (
        <div className="hud-panel p-4">
          <div className="hud-label mb-2">Closed // This Period</div>
          {won.length + lost.length === 0 && <EmptyState text="nothing closed yet" />}
          <ul className="divide-y divide-line/60">
            {[...won, ...lost].map((o) => (
              <li key={o.id} className="flex items-center justify-between gap-2 py-2">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className={`rounded-[2px] border px-1.5 font-mono text-[10px] font-bold ${
                      o.stage === 'won'
                        ? 'border-matrix-deep text-matrix'
                        : 'border-red/40 text-red/80'
                    }`}
                  >
                    {o.stage.toUpperCase()}
                  </span>
                  <span className="truncate text-[13px] text-ink">
                    {o.company} <span className="text-ink-faint">· {o.name}</span>
                  </span>
                  <BizTag business={o.business} />
                </div>
                <span className="font-mono text-xs font-semibold text-ink-dim">{fmtMoney(o.value)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
