import type { ActivityItem, BoardColumn, BoardData, ColumnColor, TaskCard, TaskPriority } from '../types'
import { addDaysISO, COLUMN_THEMES, PRIORITY_ORDER } from './kanbanMeta'

const storageKey = (userId: string) => `kaban.board.${userId}`
const MAX_ACTIVITIES = 50

function makeCard(
  title: string,
  details: string,
  extras?: Partial<Pick<TaskCard, 'priority' | 'deadline' | 'labels' | 'assignee'>>,
): TaskCard {
  const now = new Date().toISOString()
  return {
    id: crypto.randomUUID(),
    title,
    details,
    priority: extras?.priority ?? 'medium',
    deadline: extras?.deadline,
    labels: extras?.labels ?? [],
    assignee: extras?.assignee,
    createdAt: now,
    updatedAt: now,
  }
}

export function createActivity(
  kind: ActivityItem['kind'],
  message: string,
  read = false,
): ActivityItem {
  return {
    id: crypto.randomUUID(),
    kind,
    message,
    timestamp: new Date().toISOString(),
    read,
  }
}

export function appendActivity(board: BoardData, item: ActivityItem): ActivityItem[] {
  return [item, ...board.activities].slice(0, MAX_ACTIVITIES)
}

export function createSeedBoard(): BoardData {
  const now = Date.now()
  return {
    version: 2,
    columns: [
      {
        id: 'todo',
        label: 'To Do',
        hint: 'Queued and ready to start',
        color: 'violet',
        cards: [
          makeCard(
            'Finalize onboarding welcome flow',
            'Polish microcopy and check mobile spacing on Sign Up and Login cards.',
            {
              priority: 'high',
              deadline: addDaysISO(2),
              labels: ['Design', 'Frontend'],
              assignee: 'Amina Cole',
            },
          ),
          makeCard(
            'Invite product team members',
            'Share workspace access once their accounts are verified.',
            {
              priority: 'medium',
              deadline: addDaysISO(5),
              labels: ['Launch'],
              assignee: 'Zain Malik',
            },
          ),
        ],
      },
      {
        id: 'doing',
        label: 'In Progress',
        hint: 'Actively moving forward',
        color: 'purple',
        cards: [
          makeCard(
            'Review authentication & recovery flow',
            'Test sign-in, password reset emails, and session persistence across reloads.',
            {
              priority: 'urgent',
              deadline: addDaysISO(-1),
              labels: ['Backend', 'Priority'],
              assignee: 'Sara Khan',
            },
          ),
          makeCard(
            'Audit dashboard responsiveness',
            'Verify tablet drawer behavior, column scrolling, and modal layouts.',
            {
              priority: 'medium',
              deadline: addDaysISO(1),
              labels: ['Frontend'],
              assignee: 'Amina Cole',
            },
          ),
        ],
      },
      {
        id: 'done',
        label: 'Completed',
        hint: 'Wrapped up and finished',
        color: 'emerald',
        isCompleted: true,
        cards: [
          makeCard(
            'Establish violet & white brand system',
            'Defined custom Kanban App logo, color tokens, typography, and soft shadows.',
            {
              priority: 'high',
              deadline: addDaysISO(-2),
              labels: ['Design', 'Docs'],
              assignee: 'Amina Cole',
            },
          ),
        ],
      },
    ],
    activities: [
      {
        id: crypto.randomUUID(),
        kind: 'task_moved',
        message: 'Completed "Establish violet & white brand system"',
        timestamp: new Date(now - 1000 * 60 * 18).toISOString(),
        read: false,
      },
      {
        id: crypto.randomUUID(),
        kind: 'task_created',
        message: 'Created "Review authentication & recovery flow" in In Progress',
        timestamp: new Date(now - 1000 * 60 * 95).toISOString(),
        read: false,
      },
      {
        id: crypto.randomUUID(),
        kind: 'column_created',
        message: 'Workspace initialized with To Do, In Progress, and Completed',
        timestamp: new Date(now - 1000 * 60 * 60 * 5).toISOString(),
        read: true,
      },
    ],
  }
}

function normalizePriority(value: unknown): TaskPriority {
  return typeof value === 'string' && PRIORITY_ORDER.includes(value as TaskPriority)
    ? (value as TaskPriority)
    : 'medium'
}

function normalizeColor(value: unknown, fallback: ColumnColor): ColumnColor {
  return typeof value === 'string' && value in COLUMN_THEMES ? (value as ColumnColor) : fallback
}

function normalizeCard(raw: unknown): TaskCard | null {
  if (!raw || typeof raw !== 'object') return null
  const c = raw as Partial<TaskCard>
  if (typeof c.id !== 'string' || typeof c.title !== 'string') return null
  const now = new Date().toISOString()
  return {
    id: c.id,
    title: c.title,
    details: typeof c.details === 'string' ? c.details : '',
    priority: normalizePriority(c.priority),
    deadline: typeof c.deadline === 'string' && c.deadline.trim() ? c.deadline : undefined,
    labels: Array.isArray(c.labels)
      ? c.labels.filter((l): l is string => typeof l === 'string' && l.trim().length > 0)
      : [],
    assignee: typeof c.assignee === 'string' && c.assignee.trim() ? c.assignee.trim() : undefined,
    createdAt: typeof c.createdAt === 'string' ? c.createdAt : now,
    updatedAt: typeof c.updatedAt === 'string' ? c.updatedAt : now,
  }
}

function normalizeColumn(raw: unknown, fallbackColor: ColumnColor): BoardColumn | null {
  if (!raw || typeof raw !== 'object') return null
  const col = raw as Partial<BoardColumn>
  if (typeof col.id !== 'string' || typeof col.label !== 'string' || !Array.isArray(col.cards)) {
    return null
  }
  const cards = col.cards.map(normalizeCard).filter((c): c is TaskCard => c !== null)
  return {
    id: col.id,
    label: col.label,
    hint: typeof col.hint === 'string' ? col.hint : 'Custom workflow stage',
    color: normalizeColor(col.color, fallbackColor),
    isCompleted: typeof col.isCompleted === 'boolean' ? col.isCompleted : col.id === 'done',
    cards,
  }
}

export function loadBoard(userId: string): BoardData {
  try {
    const raw = localStorage.getItem(storageKey(userId))
    if (!raw) return createSeedBoard()
    const parsed = JSON.parse(raw) as Record<string, unknown>

    // Current v2 format
    if (parsed && parsed.version === 2 && Array.isArray(parsed.columns)) {
      const columns = parsed.columns
        .map((col, idx) =>
          normalizeColumn(col, idx === 0 ? 'violet' : idx === 1 ? 'purple' : idx === 2 ? 'emerald' : 'indigo'),
        )
        .filter((col): col is BoardColumn => col !== null)
      if (columns.length === 0) return createSeedBoard()
      const activities = Array.isArray(parsed.activities)
        ? (parsed.activities as ActivityItem[]).filter(
            (a) =>
              a &&
              typeof a.id === 'string' &&
              typeof a.kind === 'string' &&
              typeof a.message === 'string' &&
              typeof a.timestamp === 'string',
          )
        : []
      return { version: 2, columns, activities }
    }

    // Legacy v1 format migration ({ todo: TaskCard[], doing: TaskCard[], done: TaskCard[] })
    if (
      parsed &&
      Array.isArray(parsed.todo) &&
      Array.isArray(parsed.doing) &&
      Array.isArray(parsed.done)
    ) {
      return {
        version: 2,
        columns: [
          {
            id: 'todo',
            label: 'To Do',
            hint: 'Queued and ready to start',
            color: 'violet',
            cards: parsed.todo.map(normalizeCard).filter((c): c is TaskCard => c !== null),
          },
          {
            id: 'doing',
            label: 'In Progress',
            hint: 'Actively moving forward',
            color: 'purple',
            cards: parsed.doing.map(normalizeCard).filter((c): c is TaskCard => c !== null),
          },
          {
            id: 'done',
            label: 'Completed',
            hint: 'Wrapped up and finished',
            color: 'emerald',
            isCompleted: true,
            cards: parsed.done.map(normalizeCard).filter((c): c is TaskCard => c !== null),
          },
        ],
        activities: [createActivity('column_created', 'Upgraded your existing board with priorities, deadlines & activity tracking', true)],
      }
    }

    return createSeedBoard()
  } catch {
    return createSeedBoard()
  }
}

export function saveBoard(userId: string, board: BoardData): void {
  localStorage.setItem(storageKey(userId), JSON.stringify(board))
}
