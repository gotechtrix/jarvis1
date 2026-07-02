import { useState } from 'react'
import { BizTag, EmptyState, HudButton, HudCheck, Panel, PriorityBadge } from '../components/ui'
import { daysUntil, relDay, todayISO } from '../lib/format'
import { matchesFilter, useStore } from '../store'
import { BUSINESS_META, PRIORITY_META, type Business, type Priority, type Task } from '../types'

const BIZ: Business[] = ['xtechs', 'techtrix', 'avgjoe', 'shared']
const PRI: Priority[] = ['critical', 'high', 'medium', 'low']

function TaskRow({ task }: { task: Task }) {
  const { dispatch } = useStore()
  const overdue = !task.done && daysUntil(task.due) < 0
  return (
    <li
      className={`group flex items-start gap-3 rounded-[3px] border border-transparent px-2 py-2 transition-colors hover:border-line hover:bg-raise/30 ${
        task.done ? 'opacity-45' : ''
      }`}
    >
      <HudCheck checked={task.done} onChange={() => dispatch({ type: 'task/toggle', id: task.id })} label={task.title} />
      <div className="min-w-0 flex-1">
        <div className={`text-sm text-ink ${task.done ? 'line-through decoration-ink-faint' : ''}`}>
          {task.title}
        </div>
        {task.note && <div className="mt-0.5 text-xs text-ink-dim">{task.note}</div>}
        <div className="mt-1 flex flex-wrap items-center gap-1.5">
          <PriorityBadge priority={task.priority} />
          <BizTag business={task.business} />
          <span className={`font-mono text-[10px] font-semibold ${overdue ? 'text-red' : 'text-ink-faint'}`}>
            {relDay(task.due)}
          </span>
        </div>
      </div>
      <HudButton
        tone="danger"
        onClick={() => dispatch({ type: 'task/remove', id: task.id })}
        className="opacity-0 transition-opacity group-hover:opacity-100"
      >
        PURGE
      </HudButton>
    </li>
  )
}

export function Today() {
  const { state, dispatch, filter } = useStore()
  const [title, setTitle] = useState('')
  const [business, setBusiness] = useState<Business>('shared')
  const [priority, setPriority] = useState<Priority>('medium')

  const tasks = state.tasks
    .filter((t) => matchesFilter(t.business, filter))
    .sort((a, b) => {
      if (a.done !== b.done) return a.done ? 1 : -1
      const pd = PRIORITY_META[a.priority].rank - PRIORITY_META[b.priority].rank
      if (pd !== 0) return pd
      return a.due.localeCompare(b.due)
    })

  const active = tasks.filter((t) => !t.done)
  const done = tasks.filter((t) => t.done)

  const add = () => {
    const t = title.trim()
    if (!t) return
    dispatch({ type: 'task/add', title: t, business, priority, due: todayISO() })
    setTitle('')
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Panel title="New Directive" code="OPS://INPUT" featured>
        <div className="flex items-center gap-2">
          <span className="font-mono text-sm font-bold text-matrix">&gt;</span>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && add()}
            placeholder="What needs to happen today?"
            className="w-full rounded-[3px] border border-line-2 bg-void/60 px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-matrix-deep focus:outline-none focus:shadow-glow"
          />
          <HudButton tone="primary" onClick={add} className="!px-3 !py-2">
            ADD
          </HudButton>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="hud-label">Unit</span>
            {BIZ.map((b) => (
              <button
                key={b}
                onClick={() => setBusiness(b)}
                className="rounded-[3px] border px-1.5 py-0.5 font-mono text-[10px] font-bold"
                style={
                  business === b
                    ? {
                        color: BUSINESS_META[b].color,
                        borderColor: `color-mix(in srgb, ${BUSINESS_META[b].color} 50%, transparent)`,
                        background: `color-mix(in srgb, ${BUSINESS_META[b].color} 10%, transparent)`,
                      }
                    : { color: 'var(--color-ink-faint)', borderColor: 'var(--color-line-2)' }
                }
              >
                {BUSINESS_META[b].short}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            <span className="hud-label">Signal</span>
            {PRI.map((p) => (
              <button
                key={p}
                onClick={() => setPriority(p)}
                className={`rounded-[3px] border px-1.5 py-0.5 font-mono text-[10px] font-bold transition-colors ${
                  priority === p
                    ? 'border-matrix-dim/50 bg-matrix-ghost text-matrix'
                    : 'border-line-2 text-ink-faint'
                }`}
              >
                {PRIORITY_META[p].label}
              </button>
            ))}
          </div>
        </div>
      </Panel>

      <Panel
        title="Directive Queue"
        code="OPS://ACTIVE"
        right={<span className="hud-label">{active.length} OPEN</span>}
      >
        {active.length === 0 && <EmptyState text="all directives cleared" />}
        <ul className="divide-y divide-line/60">
          {active.map((t) => (
            <TaskRow key={t.id} task={t} />
          ))}
        </ul>
      </Panel>

      {done.length > 0 && (
        <Panel title="Completed" code="OPS://ARCHIVE" right={<span className="hud-label">{done.length}</span>}>
          <ul className="divide-y divide-line/60">
            {done.map((t) => (
              <TaskRow key={t.id} task={t} />
            ))}
          </ul>
        </Panel>
      )}
    </div>
  )
}
