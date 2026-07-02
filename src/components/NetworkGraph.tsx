import { useEffect, useRef } from 'react'
import { BUSINESS_META, type Business, type Opportunity } from '../types'

interface Node {
  x: number
  y: number
  baseX: number
  baseY: number
  r: number
  color: string
  label?: string
  sub?: string
  hub: boolean
  phase: number
  parent?: number
}

/**
 * Dashboard centerpiece: the three businesses as hub nodes with their open
 * opportunities orbiting as satellites. Node size tracks deal value.
 */
export function NetworkGraph({ opportunities }: { opportunities: Opportunity[] }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    let w = 0
    let h = 0
    let nodes: Node[] = []
    let t = 0

    const build = () => {
      const hubs: Business[] = ['xtechs', 'techtrix', 'avgjoe']
      nodes = []
      const cx = w / 2
      const cy = h / 2
      const spread = Math.min(w, h) * 0.30

      hubs.forEach((biz, i) => {
        const angle = -Math.PI / 2 + (i * 2 * Math.PI) / 3
        const hx = cx + Math.cos(angle) * spread
        const hy = cy + Math.sin(angle) * spread * 0.85
        const open = opportunities.filter(
          (o) => o.business === biz && o.stage !== 'won' && o.stage !== 'lost',
        )
        const total = open.reduce((s, o) => s + o.value, 0)
        const hubIdx = nodes.length
        nodes.push({
          x: hx,
          y: hy,
          baseX: hx,
          baseY: hy,
          r: 14,
          color: BUSINESS_META[biz].color,
          label: BUSINESS_META[biz].short,
          sub: total > 0 ? `$${Math.round(total / 1000)}K` : undefined,
          hub: true,
          phase: Math.random() * Math.PI * 2,
        })
        open.forEach((o, j) => {
          const a = (j * 2 * Math.PI) / Math.max(open.length, 3) + i
          const dist = 46 + (j % 2) * 22
          const sx = hx + Math.cos(a) * dist
          const sy = hy + Math.sin(a) * dist
          nodes.push({
            x: sx,
            y: sy,
            baseX: sx,
            baseY: sy,
            r: Math.max(3, Math.min(8, Math.sqrt(o.value) / 60)),
            color: BUSINESS_META[biz].color,
            hub: false,
            phase: Math.random() * Math.PI * 2,
            parent: hubIdx,
          })
        })
      })
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = wrap.clientWidth
      h = wrap.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      build()
    }

    const frame = () => {
      t += 0.008
      ctx.clearRect(0, 0, w, h)
      const cx = w / 2
      const cy = h / 2

      // gentle drift
      for (const n of nodes) {
        const amp = n.hub ? 2.5 : 5
        n.x = n.baseX + Math.sin(t * 1.3 + n.phase) * amp
        n.y = n.baseY + Math.cos(t * 1.1 + n.phase) * amp
      }

      // center core
      const corePulse = 0.5 + 0.5 * Math.sin(t * 2)
      ctx.beginPath()
      ctx.arc(cx, cy, 5 + corePulse * 1.5, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(43,255,136,0.9)'
      ctx.shadowColor = 'rgba(43,255,136,0.8)'
      ctx.shadowBlur = 14 + corePulse * 8
      ctx.fill()
      ctx.shadowBlur = 0

      // links hub->core and satellite->hub
      for (const n of nodes) {
        const target = n.hub ? { x: cx, y: cy } : nodes[n.parent!]
        ctx.beginPath()
        ctx.moveTo(n.x, n.y)
        ctx.lineTo(target.x, target.y)
        ctx.strokeStyle = n.hub
          ? 'rgba(43,255,136,0.22)'
          : `color-mix(in srgb, ${n.color} 18%, transparent)`
        ctx.lineWidth = n.hub ? 1 : 0.5
        ctx.stroke()

        // data pulse traveling along hub links
        if (n.hub && !reduced) {
          const p = (Math.sin(t * 1.5 + n.phase) + 1) / 2
          const px = n.x + (cx - n.x) * p
          const py = n.y + (cy - n.y) * p
          ctx.beginPath()
          ctx.arc(px, py, 1.5, 0, Math.PI * 2)
          ctx.fillStyle = 'rgba(43,255,136,0.6)'
          ctx.fill()
        }
      }

      // nodes
      for (const n of nodes) {
        ctx.beginPath()
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2)
        if (n.hub) {
          ctx.fillStyle = `color-mix(in srgb, ${n.color} 20%, #0a120e)`
          ctx.strokeStyle = n.color
          ctx.lineWidth = 1.2
          ctx.shadowColor = n.color
          ctx.shadowBlur = 12
          ctx.fill()
          ctx.stroke()
          ctx.shadowBlur = 0
          // ring
          ctx.beginPath()
          ctx.arc(n.x, n.y, n.r + 5 + Math.sin(t * 2 + n.phase) * 1.5, 0, Math.PI * 2)
          ctx.strokeStyle = `color-mix(in srgb, ${n.color} 30%, transparent)`
          ctx.lineWidth = 0.6
          ctx.stroke()
        } else {
          ctx.fillStyle = `color-mix(in srgb, ${n.color} 65%, #0a120e)`
          ctx.fill()
        }
      }

      // hub labels
      ctx.textAlign = 'center'
      for (const n of nodes) {
        if (!n.hub || !n.label) continue
        ctx.font = '600 10px "JetBrains Mono", monospace'
        ctx.fillStyle = n.color
        ctx.fillText(n.label, n.x, n.y - n.r - 12)
        if (n.sub) {
          ctx.font = '500 9px "JetBrains Mono", monospace'
          ctx.fillStyle = 'rgba(138,166,148,0.9)'
          ctx.fillText(n.sub, n.x, n.y + n.r + 16)
        }
      }

      if (!reduced) raf = requestAnimationFrame(frame)
    }

    resize()
    frame()
    const ro = new ResizeObserver(resize)
    ro.observe(wrap)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [opportunities])

  return (
    <div ref={wrapRef} className="relative h-full w-full min-h-[220px]">
      <canvas ref={ref} className="absolute inset-0" aria-hidden />
    </div>
  )
}
