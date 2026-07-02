import { BizTag, EmptyState, Panel } from '../components/ui'
import { fmtDate, relDay } from '../lib/format'
import { matchesFilter, useStore } from '../store'
import type { ContentItem, ContentStatus } from '../types'

const STATUS_FLOW: ContentStatus[] = ['idea', 'draft', 'scheduled', 'live']

const STATUS_STYLE: Record<ContentStatus, string> = {
  idea: 'border-line-2 text-ink-faint',
  draft: 'border-cyan/40 bg-cyan/10 text-cyan',
  scheduled: 'border-amber/40 bg-amber/10 text-amber',
  live: 'border-matrix-deep bg-matrix-ghost text-matrix',
}

function ContentRow({ item }: { item: ContentItem }) {
  const { dispatch } = useStore()
  const next = STATUS_FLOW[(STATUS_FLOW.indexOf(item.status) + 1) % STATUS_FLOW.length]
  return (
    <li className="flex items-center gap-3 rounded-[3px] border border-transparent px-2 py-2.5 transition-colors hover:border-line hover:bg-raise/30">
      <span
        className={`w-14 shrink-0 text-center font-mono text-[9px] font-bold tracking-wider ${
          item.kind === 'event' ? 'text-amber' : 'text-teal'
        }`}
      >
        {item.kind === 'event' ? '◆ EVENT' : '▸ MEDIA'}
      </span>
      <div className="min-w-0 flex-1">
        <div className="truncate text-[13px] text-ink">{item.title}</div>
        <div className="mt-0.5 flex items-center gap-2 font-mono text-[10px] text-ink-faint">
          <span>{item.channel.toUpperCase()}</span>
          <span>·</span>
          <span>
            {fmtDate(item.date)} ({relDay(item.date)})
          </span>
        </div>
      </div>
      <BizTag business={item.business} />
      <button
        onClick={() => dispatch({ type: 'content/status', id: item.id, status: next })}
        className={`w-24 shrink-0 rounded-[3px] border px-2 py-1 text-center font-mono text-[10px] font-bold tracking-wider transition-all hover:brightness-125 ${STATUS_STYLE[item.status]}`}
        title={`Advance to ${next.toUpperCase()}`}
      >
        {item.status.toUpperCase()}
      </button>
    </li>
  )
}

export function Content() {
  const { state, filter } = useStore()
  const items = state.content
    .filter((c) => matchesFilter(c.business, filter))
    .sort((a, b) => a.date.localeCompare(b.date))

  const events = items.filter((i) => i.kind === 'event')
  const media = items.filter((i) => i.kind === 'content')

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Panel
        title="Broadcast Queue"
        code="MED://SCHED"
        featured
        right={<span className="hud-label">{media.length} ITEMS</span>}
      >
        {media.length === 0 && <EmptyState text="no content in the queue" />}
        <ul className="divide-y divide-line/60">
          {media.map((i) => (
            <ContentRow key={i.id} item={i} />
          ))}
        </ul>
        <div className="mt-3 border-t border-line pt-2 font-mono text-[10px] text-ink-faint">
          TIP: CLICK STATUS TO ADVANCE — IDEA → DRAFT → SCHEDULED → LIVE
        </div>
      </Panel>

      <Panel
        title="Field Events"
        code="EVT://SCHED"
        right={<span className="hud-label">{events.length} ITEMS</span>}
      >
        {events.length === 0 && <EmptyState text="no events on the calendar" />}
        <ul className="divide-y divide-line/60">
          {events.map((i) => (
            <ContentRow key={i.id} item={i} />
          ))}
        </ul>
      </Panel>
    </div>
  )
}
