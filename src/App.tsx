import { useEffect, useState } from 'react'
import { GridBackground } from './components/GridBackground'
import { QuickCapture } from './components/QuickCapture'
import { Sidebar } from './components/Sidebar'
import { TopBar } from './components/TopBar'
import { StoreProvider, useStore } from './store'
import { Capture } from './views/Capture'
import { Content } from './views/Content'
import { FollowUps } from './views/FollowUps'
import { Meetings } from './views/Meetings'
import { Overview } from './views/Overview'
import { Pipeline } from './views/Pipeline'
import { Review } from './views/Review'
import { Today } from './views/Today'

export type View =
  | 'overview'
  | 'today'
  | 'followups'
  | 'meetings'
  | 'pipeline'
  | 'content'
  | 'review'
  | 'capture'

const TITLES: Record<View, string> = {
  overview: 'Command Overview',
  today: 'Today // Directives',
  followups: 'Follow-Up Control',
  meetings: 'Engagement Schedule',
  pipeline: 'Revenue Pipeline',
  content: 'Content & Events',
  review: 'Weekly Review',
  capture: 'Quick Capture',
}

function Shell() {
  const [view, setView] = useState<View>('overview')
  const [navOpen, setNavOpen] = useState(false)
  const { setCaptureOpen, captureOpen } = useStore()

  // Global "C" opens quick capture unless typing in a field.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (captureOpen || e.metaKey || e.ctrlKey || e.altKey) return
      const target = e.target as HTMLElement
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) return
      if (e.key === 'c' || e.key === 'C') {
        e.preventDefault()
        setCaptureOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [captureOpen, setCaptureOpen])

  return (
    <div className="relative flex h-full">
      <GridBackground />
      <Sidebar view={view} setView={setView} open={navOpen} setOpen={setNavOpen} />
      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        <TopBar onMenu={() => setNavOpen(true)} title={TITLES[view]} />
        <main className="flex-1 overflow-y-auto p-4 lg:p-6" key={view}>
          {view === 'overview' && <Overview setView={setView} />}
          {view === 'today' && <Today />}
          {view === 'followups' && <FollowUps />}
          {view === 'meetings' && <Meetings />}
          {view === 'pipeline' && <Pipeline />}
          {view === 'content' && <Content />}
          {view === 'review' && <Review />}
          {view === 'capture' && <Capture />}
        </main>
      </div>
      <QuickCapture />
    </div>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  )
}
