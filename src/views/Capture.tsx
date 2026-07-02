import { BizTag, EmptyState, HudButton, HudCheck, Panel } from '../components/ui'
import { matchesFilter, useStore } from '../store'

export function Capture() {
  const { state, dispatch, filter, setCaptureOpen } = useStore()
  const notes = state.captures.filter((c) => matchesFilter(c.business, filter))
  const inbox = notes.filter((c) => !c.triaged)
  const triaged = notes.filter((c) => c.triaged)

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Panel
        title="Capture Inbox"
        code="CAP://INBOX"
        featured
        right={
          <HudButton tone="primary" onClick={() => setCaptureOpen(true)}>
            + NEW (C)
          </HudButton>
        }
      >
        {inbox.length === 0 && <EmptyState text="inbox zero — mind is clear" />}
        <ul className="space-y-2.5">
          {inbox.map((c) => (
            <li key={c.id} className="hud-panel flex items-start gap-3 p-3">
              <HudCheck
                checked={false}
                onChange={() => dispatch({ type: 'capture/triage', id: c.id })}
                label="Mark triaged"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm leading-relaxed text-ink">{c.text}</p>
                <div className="mt-1.5 flex items-center gap-2">
                  <BizTag business={c.business} />
                  <span className="font-mono text-[10px] text-ink-faint">
                    {new Date(c.createdAt).toLocaleString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      hour: 'numeric',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              </div>
              <HudButton tone="danger" onClick={() => dispatch({ type: 'capture/remove', id: c.id })}>
                PURGE
              </HudButton>
            </li>
          ))}
        </ul>
        <div className="mt-3 border-t border-line pt-2 font-mono text-[10px] text-ink-faint">
          PRESS <span className="text-matrix-dim">C</span> ANYWHERE TO CAPTURE. CHECK = TRIAGED (ACTED ON OR FILED).
        </div>
      </Panel>

      {triaged.length > 0 && (
        <Panel title="Triaged" code="CAP://ARCHIVE" right={<span className="hud-label">{triaged.length}</span>}>
          <ul className="space-y-1.5">
            {triaged.map((c) => (
              <li key={c.id} className="flex items-center gap-3 py-1 opacity-50">
                <HudCheck
                  checked
                  onChange={() => dispatch({ type: 'capture/triage', id: c.id })}
                  label="Reopen"
                />
                <span className="flex-1 truncate text-[13px] text-ink line-through decoration-ink-faint">
                  {c.text}
                </span>
                <HudButton tone="danger" onClick={() => dispatch({ type: 'capture/remove', id: c.id })}>
                  PURGE
                </HudButton>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </div>
  )
}
