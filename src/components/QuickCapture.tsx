import { useEffect, useRef, useState } from 'react'
import { BUSINESS_META, type Business } from '../types'
import { useStore } from '../store'

const BIZ_OPTIONS: Business[] = ['shared', 'xtechs', 'techtrix', 'avgjoe']

/** Global capture modal — opens with `C` or the top-bar button. */
export function QuickCapture() {
  const { captureOpen, setCaptureOpen, dispatch } = useStore()
  const [text, setText] = useState('')
  const [business, setBusiness] = useState<Business>('shared')
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (captureOpen) {
      setText('')
      setBusiness('shared')
      setTimeout(() => inputRef.current?.focus(), 30)
    }
  }, [captureOpen])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCaptureOpen(false)
    }
    if (captureOpen) window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [captureOpen, setCaptureOpen])

  if (!captureOpen) return null

  const submit = () => {
    const trimmed = text.trim()
    if (!trimmed) return
    dispatch({ type: 'capture/add', text: trimmed, business })
    setCaptureOpen(false)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-void/80 px-4 pt-[18vh] backdrop-blur-sm"
      onClick={() => setCaptureOpen(false)}
    >
      <div
        className="hud-panel hud-corners hud-enter w-full max-w-xl shadow-glow-lg"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Quick capture"
      >
        <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
          <span className="hud-label !text-matrix-dim">Quick Capture // Inbound</span>
          <span className="font-mono text-[10px] text-ink-faint">ESC to abort</span>
        </div>
        <div className="p-4">
          <div className="flex items-start gap-2">
            <span className="mt-2 font-mono text-sm font-bold text-matrix">&gt;</span>
            <textarea
              ref={inputRef}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  submit()
                }
              }}
              rows={3}
              placeholder="Dump the thought. Triage later."
              className="w-full resize-none rounded-[3px] border border-line-2 bg-void/60 px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-matrix-deep focus:outline-none focus:shadow-glow"
            />
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-1.5">
              {BIZ_OPTIONS.map((b) => {
                const meta = BUSINESS_META[b]
                const active = business === b
                return (
                  <button
                    key={b}
                    onClick={() => setBusiness(b)}
                    className="rounded-[3px] border px-2 py-1 font-mono text-[10px] font-bold tracking-wider transition-all"
                    style={
                      active
                        ? {
                            color: meta.color,
                            borderColor: `color-mix(in srgb, ${meta.color} 50%, transparent)`,
                            background: `color-mix(in srgb, ${meta.color} 10%, transparent)`,
                          }
                        : { color: 'var(--color-ink-faint)', borderColor: 'var(--color-line-2)' }
                    }
                  >
                    {meta.short}
                  </button>
                )
              })}
            </div>
            <button
              onClick={submit}
              className="rounded-[3px] border border-matrix-deep bg-matrix-ghost px-3 py-1.5 font-mono text-[11px] font-bold tracking-wider text-matrix transition-all hover:shadow-glow"
            >
              COMMIT ↵
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
