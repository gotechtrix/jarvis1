export type Business = 'xtechs' | 'techtrix' | 'avgjoe' | 'shared'

export type Priority = 'critical' | 'high' | 'medium' | 'low'

export interface Task {
  id: string
  title: string
  business: Business
  priority: Priority
  done: boolean
  due: string // ISO date
  note?: string
}

export type FollowUpChannel = 'email' | 'call' | 'sms' | 'in-person'

export interface FollowUp {
  id: string
  contact: string
  company: string
  business: Business
  channel: FollowUpChannel
  lastTouch: string // ISO date
  dueDate: string // ISO date
  note: string
  done: boolean
}

export interface Meeting {
  id: string
  title: string
  start: string // ISO datetime
  minutes: number
  business: Business
  attendees: string[]
  location: string
  prep: { id: string; text: string; done: boolean }[]
}

export type Stage = 'lead' | 'qualified' | 'proposal' | 'negotiation' | 'won' | 'lost'

export interface Opportunity {
  id: string
  name: string
  company: string
  business: Business
  value: number
  stage: Stage
  probability: number // 0-100
  nextAction: string
  closeDate: string // ISO date
}

export type ContentStatus = 'idea' | 'draft' | 'scheduled' | 'live'

export interface ContentItem {
  id: string
  title: string
  kind: 'content' | 'event'
  business: Business
  date: string // ISO date
  status: ContentStatus
  channel: string
}

export interface CaptureNote {
  id: string
  text: string
  createdAt: string // ISO datetime
  business: Business
  triaged: boolean
}

export interface ReviewItem {
  id: string
  text: string
  business: Business
  done: boolean
}

export interface AppState {
  tasks: Task[]
  followUps: FollowUp[]
  meetings: Meeting[]
  opportunities: Opportunity[]
  content: ContentItem[]
  captures: CaptureNote[]
  review: ReviewItem[]
}

export const BUSINESS_META: Record<
  Business,
  { label: string; short: string; color: string; className: string }
> = {
  xtechs: { label: 'Xtechs', short: 'XT', color: 'var(--color-xtechs)', className: 'text-xtechs' },
  techtrix: {
    label: 'Techtrix',
    short: 'TT',
    color: 'var(--color-techtrix)',
    className: 'text-techtrix',
  },
  avgjoe: {
    label: "Average Joe's MBA",
    short: 'AJ',
    color: 'var(--color-avgjoe)',
    className: 'text-avgjoe',
  },
  shared: { label: 'Shared', short: 'SH', color: 'var(--color-shared)', className: 'text-shared' },
}

export const STAGE_META: Record<Stage, { label: string; order: number }> = {
  lead: { label: 'Lead', order: 0 },
  qualified: { label: 'Qualified', order: 1 },
  proposal: { label: 'Proposal', order: 2 },
  negotiation: { label: 'Negotiation', order: 3 },
  won: { label: 'Won', order: 4 },
  lost: { label: 'Lost', order: 5 },
}

export const PRIORITY_META: Record<Priority, { label: string; rank: number }> = {
  critical: { label: 'P0', rank: 0 },
  high: { label: 'P1', rank: 1 },
  medium: { label: 'P2', rank: 2 },
  low: { label: 'P3', rank: 3 },
}
