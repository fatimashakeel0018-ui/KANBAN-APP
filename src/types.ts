export type Profile = {
  id: string
  full_name: string | null
  email: string | null
  created_at: string
  updated_at: string
}

export type ColumnId = string

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent'

export type ColumnColor = 'violet' | 'purple' | 'emerald' | 'indigo' | 'rose' | 'amber' | 'sky'

export type TaskCard = {
  id: string
  title: string
  details: string
  priority: TaskPriority
  deadline?: string // YYYY-MM-DD
  labels: string[]
  assignee?: string
  createdAt: string
  updatedAt: string
}

export type BoardColumn = {
  id: ColumnId
  label: string
  hint: string
  color: ColumnColor
  isCompleted?: boolean
  cards: TaskCard[]
}

export type ActivityKind =
  | 'task_created'
  | 'task_updated'
  | 'task_moved'
  | 'task_duplicated'
  | 'task_deleted'
  | 'column_created'
  | 'column_renamed'
  | 'column_deleted'

export type ActivityItem = {
  id: string
  kind: ActivityKind
  message: string
  timestamp: string
  read?: boolean
}

export type BoardData = {
  version: 2
  columns: BoardColumn[]
  activities: ActivityItem[]
}

export type DashboardView = 'board' | 'overview' | 'activity'

export type BoardSort = 'manual' | 'priority' | 'deadline' | 'newest' | 'title'

export type DueFilter = 'all' | 'overdue' | 'soon' | 'scheduled'

export type SignUpResult = {
  needsEmailConfirmation: boolean
}
