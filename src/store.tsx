/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
  type ReactNode,
} from 'react'
import type {
  AppState,
  Business,
  CaptureNote,
  ContentStatus,
  FollowUp,
  Opportunity,
  Priority,
  Stage,
  Task,
} from './types'
import { seedState } from './data/seed'

const STORAGE_KEY = 'jarvis1:state:v1'

export type BusinessFilter = Business | 'all'

type Action =
  | { type: 'task/toggle'; id: string }
  | { type: 'task/add'; title: string; business: Business; priority: Priority; due: string }
  | { type: 'task/remove'; id: string }
  | { type: 'followup/toggle'; id: string }
  | { type: 'followup/touch'; id: string; dueDate: string }
  | {
      type: 'followup/add'
      contact: string
      company: string
      business: Business
      note: string
      dueDate: string
    }
  | { type: 'meeting/prep'; meetingId: string; prepId: string }
  | { type: 'opp/stage'; id: string; stage: Stage }
  | { type: 'content/status'; id: string; status: ContentStatus }
  | { type: 'capture/add'; text: string; business: Business }
  | { type: 'capture/triage'; id: string }
  | { type: 'capture/remove'; id: string }
  | { type: 'review/toggle'; id: string }
  | { type: 'reset' }

let counter = 0
function uid(prefix: string): string {
  counter += 1
  return `${prefix}_${Date.now().toString(36)}_${counter}`
}

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'task/toggle':
      return {
        ...state,
        tasks: state.tasks.map((t) => (t.id === action.id ? { ...t, done: !t.done } : t)),
      }
    case 'task/add': {
      const task: Task = {
        id: uid('t'),
        title: action.title,
        business: action.business,
        priority: action.priority,
        done: false,
        due: action.due,
      }
      return { ...state, tasks: [task, ...state.tasks] }
    }
    case 'task/remove':
      return { ...state, tasks: state.tasks.filter((t) => t.id !== action.id) }
    case 'followup/toggle':
      return {
        ...state,
        followUps: state.followUps.map((f) => (f.id === action.id ? { ...f, done: !f.done } : f)),
      }
    case 'followup/touch':
      return {
        ...state,
        followUps: state.followUps.map((f) =>
          f.id === action.id
            ? { ...f, lastTouch: new Date().toISOString().slice(0, 10), dueDate: action.dueDate }
            : f,
        ),
      }
    case 'followup/add': {
      const fu: FollowUp = {
        id: uid('f'),
        contact: action.contact,
        company: action.company,
        business: action.business,
        channel: 'email',
        lastTouch: new Date().toISOString().slice(0, 10),
        dueDate: action.dueDate,
        note: action.note,
        done: false,
      }
      return { ...state, followUps: [fu, ...state.followUps] }
    }
    case 'meeting/prep':
      return {
        ...state,
        meetings: state.meetings.map((m) =>
          m.id === action.meetingId
            ? {
                ...m,
                prep: m.prep.map((p) => (p.id === action.prepId ? { ...p, done: !p.done } : p)),
              }
            : m,
        ),
      }
    case 'opp/stage':
      return {
        ...state,
        opportunities: state.opportunities.map((o): Opportunity => {
          if (o.id !== action.id) return o
          const probability =
            action.stage === 'won' ? 100 : action.stage === 'lost' ? 0 : o.probability
          return { ...o, stage: action.stage, probability }
        }),
      }
    case 'content/status':
      return {
        ...state,
        content: state.content.map((c) =>
          c.id === action.id ? { ...c, status: action.status } : c,
        ),
      }
    case 'capture/add': {
      const note: CaptureNote = {
        id: uid('q'),
        text: action.text,
        createdAt: new Date().toISOString(),
        business: action.business,
        triaged: false,
      }
      return { ...state, captures: [note, ...state.captures] }
    }
    case 'capture/triage':
      return {
        ...state,
        captures: state.captures.map((c) =>
          c.id === action.id ? { ...c, triaged: !c.triaged } : c,
        ),
      }
    case 'capture/remove':
      return { ...state, captures: state.captures.filter((c) => c.id !== action.id) }
    case 'review/toggle':
      return {
        ...state,
        review: state.review.map((r) => (r.id === action.id ? { ...r, done: !r.done } : r)),
      }
    case 'reset':
      return seedState()
    default:
      return state
  }
}

function loadInitial(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as AppState
      if (parsed && Array.isArray(parsed.tasks)) return parsed
    }
  } catch {
    // corrupted storage — fall through to seed
  }
  return seedState()
}

interface StoreValue {
  state: AppState
  dispatch: React.Dispatch<Action>
  filter: BusinessFilter
  setFilter: (f: BusinessFilter) => void
  captureOpen: boolean
  setCaptureOpen: (open: boolean) => void
}

const StoreContext = createContext<StoreValue | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadInitial)
  const [filter, setFilter] = useState<BusinessFilter>('all')
  const [captureOpen, setCaptureOpen] = useState(false)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  const value = useMemo(
    () => ({ state, dispatch, filter, setFilter, captureOpen, setCaptureOpen }),
    [state, filter, captureOpen],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used within StoreProvider')
  return ctx
}

/** Apply the global business filter; 'shared' items always pass. */
export function matchesFilter(business: Business, filter: BusinessFilter): boolean {
  return filter === 'all' || business === filter || business === 'shared'
}
