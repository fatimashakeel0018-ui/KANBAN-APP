import type { BoardColumn, BoardData, ColumnColor, TaskCard, TaskPriority } from '../types'

export const PRIORITY_META: Record<
  TaskPriority,
  { label: string; rank: number; pill: string; dot: string; bar: string }
> = {
  urgent: {
    label: 'Urgent',
    rank: 4,
    pill: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200/80',
    dot: 'bg-rose-500',
    bar: 'bg-rose-500',
  },
  high: {
    label: 'High',
    rank: 3,
    pill: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200/80',
    dot: 'bg-amber-500',
    bar: 'bg-amber-500',
  },
  medium: {
    label: 'Medium',
    rank: 2,
    pill: 'bg-brand-100/80 text-brand-700 ring-1 ring-brand-200/80',
    dot: 'bg-brand-500',
    bar: 'bg-brand-500',
  },
  low: {
    label: 'Low',
    rank: 1,
    pill: 'bg-slate-100 text-slate-600 ring-1 ring-slate-200/80',
    dot: 'bg-slate-400',
    bar: 'bg-slate-400',
  },
}

export const PRIORITY_ORDER: TaskPriority[] = ['low', 'medium', 'high', 'urgent']

export const COLUMN_THEMES: Record<
  ColumnColor,
  { label: string; swatch: string; dot: string; topBar: string; badge: string; tag: string; softBg: string }
> = {
  violet: {
    label: 'Lavender',
    swatch: 'bg-brand-400',
    dot: 'bg-brand-400',
    topBar: 'from-brand-400 to-brand-300',
    badge: 'bg-brand-100 text-brand-700',
    tag: 'bg-brand-50 text-brand-700 ring-1 ring-brand-200/75',
    softBg: 'bg-brand-50/70',
  },
  purple: {
    label: 'Royal Purple',
    swatch: 'bg-brand-600',
    dot: 'bg-brand-600',
    topBar: 'from-brand-600 to-purple-500',
    badge: 'bg-purple-100 text-brand-800',
    tag: 'bg-purple-50 text-brand-800 ring-1 ring-purple-200/80',
    softBg: 'bg-purple-50/70',
  },
  emerald: {
    label: 'Emerald',
    swatch: 'bg-emerald-500',
    dot: 'bg-emerald-500',
    topBar: 'from-emerald-500 to-teal-400',
    badge: 'bg-emerald-50 text-emerald-700',
    tag: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80',
    softBg: 'bg-emerald-50/60',
  },
  indigo: {
    label: 'Indigo',
    swatch: 'bg-indigo-500',
    dot: 'bg-indigo-500',
    topBar: 'from-indigo-500 to-brand-500',
    badge: 'bg-indigo-50 text-indigo-700',
    tag: 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/80',
    softBg: 'bg-indigo-50/60',
  },
  rose: {
    label: 'Rose',
    swatch: 'bg-rose-500',
    dot: 'bg-rose-500',
    topBar: 'from-rose-500 to-pink-400',
    badge: 'bg-rose-50 text-rose-700',
    tag: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200/80',
    softBg: 'bg-rose-50/60',
  },
  amber: {
    label: 'Amber',
    swatch: 'bg-amber-500',
    dot: 'bg-amber-500',
    topBar: 'from-amber-500 to-orange-400',
    badge: 'bg-amber-50 text-amber-700',
    tag: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200/80',
    softBg: 'bg-amber-50/60',
  },
  sky: {
    label: 'Sky',
    swatch: 'bg-sky-500',
    dot: 'bg-sky-500',
    topBar: 'from-sky-500 to-cyan-400',
    badge: 'bg-sky-50 text-sky-700',
    tag: 'bg-sky-50 text-sky-700 ring-1 ring-sky-200/80',
    softBg: 'bg-sky-50/60',
  },
}

export const COLUMN_COLOR_KEYS: ColumnColor[] = [
  'violet',
  'purple',
  'emerald',
  'indigo',
  'rose',
  'amber',
  'sky',
]

export const PRESET_LABELS = [
  'Design',
  'Frontend',
  'Backend',
  'Bug',
  'Research',
  'Launch',
  'Docs',
  'Priority',
]

const LABEL_COLOR_MAP: Record<string, string> = {
  design: 'bg-purple-50 text-purple-700 ring-1 ring-purple-200/80',
  frontend: 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/80',
  backend: 'bg-sky-50 text-sky-700 ring-1 ring-sky-200/80',
  bug: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200/80',
  research: 'bg-brand-50 text-brand-700 ring-1 ring-brand-200/80',
  launch: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80',
  docs: 'bg-slate-100 text-slate-700 ring-1 ring-slate-200/80',
  priority: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200/80',
}

export function getLabelClass(label: string): string {
  const key = label.trim().toLowerCase()
  return LABEL_COLOR_MAP[key] ?? 'bg-brand-50 text-brand-800 ring-1 ring-brand-200/75'
}

export function getTodayISO(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function addDaysISO(days: number): string {
  const date = new Date()
  date.setDate(date.getDate() + days)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function getDeadlineState(
  deadline?: string,
  isCompleted = false,
): 'none' | 'completed' | 'overdue' | 'today' | 'soon' | 'upcoming' {
  if (!deadline) return 'none'
  if (isCompleted) return 'completed'
  const today = getTodayISO()
  if (deadline < today) return 'overdue'
  if (deadline === today) return 'today'
  const soonCutoff = addDaysISO(3)
  if (deadline <= soonCutoff) return 'soon'
  return 'upcoming'
}

export function formatShortDate(isoDate: string): string {
  const parts = isoDate.split('-').map(Number)
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate
  const date = new Date(parts[0], parts[1] - 1, parts[2])
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function formatRelativeTime(isoTimestamp: string): string {
  const now = Date.now()
  const then = new Date(isoTimestamp).getTime()
  if (Number.isNaN(then)) return ''
  const diffSec = Math.max(0, Math.floor((now - then) / 1000))
  if (diffSec < 45) return 'Just now'
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin < 60) return `${diffMin}m ago`
  const diffHr = Math.floor(diffMin / 60)
  if (diffHr < 24) return `${diffHr}h ago`
  const diffDay = Math.floor(diffHr / 24)
  if (diffDay < 7) return `${diffDay}d ago`
  return new Date(then).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function getAssigneeInitials(name?: string): string {
  if (!name?.trim()) return '?'
  const words = name.trim().split(/\s+/)
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase()
}

export function isTaskOverdue(card: TaskCard, column: BoardColumn): boolean {
  return getDeadlineState(card.deadline, Boolean(column.isCompleted)) === 'overdue'
}

export function getBoardStats(board: BoardData) {
  let total = 0
  let completed = 0
  let pending = 0
  let overdue = 0
  let dueSoon = 0
  const priorityCounts: Record<TaskPriority, number> = {
    urgent: 0,
    high: 0,
    medium: 0,
    low: 0,
  }

  for (const column of board.columns) {
    for (const card of column.cards) {
      total += 1
      priorityCounts[card.priority] += 1
      if (column.isCompleted) {
        completed += 1
      } else {
        pending += 1
        const state = getDeadlineState(card.deadline, false)
        if (state === 'overdue') overdue += 1
        else if (state === 'today' || state === 'soon') dueSoon += 1
      }
    }
  }

  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0
  const unreadNotifications = board.activities.filter((item) => !item.read).length

  return {
    total,
    completed,
    pending,
    overdue,
    dueSoon,
    completionRate,
    priorityCounts,
    unreadNotifications,
  }
}

export function collectAllLabels(board: BoardData): string[] {
  const set = new Set<string>()
  for (const col of board.columns) {
    for (const card of col.cards) {
      for (const label of card.labels) {
        if (label.trim()) set.add(label.trim())
      }
    }
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b))
}
