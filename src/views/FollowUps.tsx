import { useState } from 'react'
import { BizTag, EmptyState, HudButton, Panel } from '../components/ui'
import { daysUntil, fmtDate, relDay, todayISO } from '../lib/format'
import { matchesFilter, useStore } from '../store'
import type { FollowUp } from '../types'

function snoozeDate(days: number): string {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const CHANNEL_ICON: Record<FollowUp['channel'], string> = {
  email: '@',
  call: '☎',
  sms: '#',
  'in-person': '⌖',
}

function FollowUpRow({ f }: { f: FollowUp }) {
  const { dispatch } = useStore()
  const days = daysUntil(f.dueDate)
  const overdue = days < 0
  const dueNow = days === 0
  return (
    <li className="hud-panel p-3.5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`flex h-2 w-2 shrink-0 rounded-full ${
                overdue ? 'bg-red hud-live-red' : dueNow ? 'bg-amber' : 'bg-matrix-deep'
              }`}
            />
            <span className="text-sm font-medium text-ink">{f.contact}</span>
            <span className="text-xs text-ink-dim">· {f.company}</span>
            <span className="font-mono text-[10px] text-ink-faint" title={`channel: ${f.channel}`}>
              [{CHANNEL_ICON[f.channel]} {f.channel.toUpperCase()}]
            </span>
            <BizTag business={f.business} />
          </div>
          <p className="mt-1.5 text-[13px] leading-relaxed text-ink-dim">{f.note}</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[10px] text-ink-faint">
            <span>LAST TOUCH: {fmtDate(f.lastTouch)}</span>
            <span className={overdue ? 'font-bold text-red' : dueNow ? 'font-bold text-amber' : ''}>
              DUE: {relDay(f.dueDate)}
            </span>
          </div>
        </div>
        <div className="flex shrink-0 flex-col gap-1.5">
          <HudButton tone="primary" onClick={() => dispatch({ type: 'followup/toggle', id: f.id })}>
            RESOLVE
          </HudButton>
          <HudButton onClick={() => dispatch({ type: 'followup/touch', id: f.id, dueDate: snoozeDate(3) })}>
            TOUCH +3D
          </HudButton>
          <HudButton onClick={() => dispatch({ type: 'followup/touch', id: f.id, dueDate: snoozeDate(7) })}>
            TOUCH +7D
          </HudButton>
        </div>
      </div>
    </li>
  )
}

export function FollowUps() {
  const { state, dispatch, filter } = useStore()
  const [contact, setContact] = useState('')
  const [company, setCompany] = useState('')
  const [note, setNote] = useState('')

  const open = state.followUps
    .filter((f) => !f.done && matchesFilter(f.business, filter))
    .sort((a, b) => daysUntil(a.dueDate) - daysUntil(b.dueDate))
  const overdue = open.filter((f) => daysUntil(f.dueDate) < 0)
  const today = open.filter((f) => daysUntil(f.dueDate) === 0)
  const upcoming = open.filter((f) => daysUntil(f.dueDate) > 0)
  const resolved = state.followUps.filter((f) => f.done && matchesFilter(f.business, filter))

  const add = () => {
    if (!contact.trim()) return
    dispatch({
      type: 'followup/add',
      contact: contact.trim(),
      company: company.trim() || '—',
      business: 'shared',
      note: note.trim() || 'Follow up',
      dueDate: todayISO(),
    })
    setContact('')
    setCompany('')
    setNote('')
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Panel title="Track New Contact" code="COM://INPUT" featured>
        <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
          <input
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="Contact name"
            className="rounded-[3px] border border-line-2 bg-void/60 px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-matrix-deep focus:outline-none"
          />
          <input
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Company"
            className="rounded-[3px] border border-line-2 bg-void/60 px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-matrix-deep focus:outline-none"
          />
          <HudButton tone="primary" onClick={add} className="!px-4">
            TRACK
          </HudButton>
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && add()}
            placeholder="Context note — what are you waiting on?"
            className="rounded-[3px] border border-line-2 bg-void/60 px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-matrix-deep focus:outline-none sm:col-span-3"
          />
        </div>
      </Panel>

      {overdue.length > 0 && (
        <div>
          <div className="mb-2 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-red hud-live-red" />
            <span className="hud-label !text-red">Overdue Signals — {overdue.length}</span>
          </div>
          <ul className="space-y-2.5">
            {overdue.map((f) => (
              <FollowUpRow key={f.id} f={f} />
            ))}
          </ul>
        </div>
      )}

      {today.length > 0 && (
        <div>
          <div className="mb-2 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-amber" />
            <span className="hud-label !text-amber">Due Today — {today.length}</span>
          </div>
          <ul className="space-y-2.5">
            {today.map((f) => (
              <FollowUpRow key={f.id} f={f} />
            ))}
          </ul>
        </div>
      )}

      {upcoming.length > 0 && (
        <div>
          <div className="mb-2 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-matrix-deep" />
            <span className="hud-label">Scheduled — {upcoming.length}</span>
          </div>
          <ul className="space-y-2.5">
            {upcoming.map((f) => (
              <FollowUpRow key={f.id} f={f} />
            ))}
          </ul>
        </div>
      )}

      {open.length === 0 && (
        <Panel title="Follow-Up Signals" code="COM://EMPTY">
          <EmptyState text="channel clear — nobody waiting on you" />
        </Panel>
      )}

      {resolved.length > 0 && (
        <Panel title="Resolved" code="COM://ARCHIVE" right={<span className="hud-label">{resolved.length}</span>}>
          <ul className="space-y-1">
            {resolved.map((f) => (
              <li key={f.id} className="flex items-center justify-between gap-2 py-1 opacity-50">
                <span className="truncate text-[13px] text-ink line-through decoration-ink-faint">
                  {f.contact} · {f.company}
                </span>
                <HudButton onClick={() => dispatch({ type: 'followup/toggle', id: f.id })}>REOPEN</HudButton>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </div>
  )
}
