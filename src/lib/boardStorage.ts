import type { ActivityItem, BoardColumn, BoardData, ColumnColor, TaskCard, TaskPriority } from '../types'
import { addDaysISO, COLUMN_THEMES, PRIORITY_ORDER } from './kanbanMeta'
import { requireSupabase } from './supabase'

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

function normalizeBoard(value: unknown): BoardData {
  if (!value || typeof value !== 'object') {
    throw new Error('Supabase returned board data in an unsupported format.')
  }

  const parsed = value as Record<string, unknown>

  if (parsed.version === 2 && Array.isArray(parsed.columns)) {
    const columns = parsed.columns
      .map((col, idx) =>
        normalizeColumn(
          col,
          idx === 0 ? 'violet' : idx === 1 ? 'purple' : idx === 2 ? 'emerald' : 'indigo',
        ),
      )
      .filter((col): col is BoardColumn => col !== null)
    if (columns.length === 0) {
      throw new Error('Your saved board has no valid columns.')
    }

    const activities = Array.isArray(parsed.activities)
      ? (parsed.activities as ActivityItem[]).filter(
          (item) =>
            item &&
            typeof item.id === 'string' &&
            typeof item.kind === 'string' &&
            typeof item.message === 'string' &&
            typeof item.timestamp === 'string',
        )
      : []

    return { version: 2, columns, activities }
  }

  if (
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
          cards: parsed.todo.map(normalizeCard).filter((card): card is TaskCard => card !== null),
        },
        {
          id: 'doing',
          label: 'In Progress',
          hint: 'Actively moving forward',
          color: 'purple',
          cards: parsed.doing.map(normalizeCard).filter((card): card is TaskCard => card !== null),
        },
        {
          id: 'done',
          label: 'Completed',
          hint: 'Wrapped up and finished',
          color: 'emerald',
          isCompleted: true,
          cards: parsed.done.map(normalizeCard).filter((card): card is TaskCard => card !== null),
        },
      ],
      activities: [
        createActivity(
          'column_created',
          'Upgraded your existing board with priorities, deadlines & activity tracking',
          true,
        ),
      ],
    }
  }

  throw new Error('Your saved board data could not be recognized.')
}

function readLocalBoard(userId: string): BoardData | null {
  const raw = localStorage.getItem(storageKey(userId))
  if (!raw) return null

  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    throw new Error('Your existing browser board could not be read, so it was not overwritten.')
  }

  return normalizeBoard(parsed)
}

export async function loadBoard(userId: string): Promise<BoardData> {
  const supabase = requireSupabase()
  const { data, error } = await supabase
    .from('user_boards')
    .select('board')
    .eq('user_id', userId)
    .maybeSingle()

  if (error) {
    throw new Error(`Unable to load your board from Supabase: ${error.message}`)
  }
  if (data) return normalizeBoard(data.board)

  const board = readLocalBoard(userId) ?? createSeedBoard()
  const { error: insertError } = await supabase
    .from('user_boards')
    .insert({ user_id: userId, board })

  if (insertError?.code === '23505') {
    const { data: existingBoard, error: reloadError } = await supabase
      .from('user_boards')
      .select('board')
      .eq('user_id', userId)
      .maybeSingle()

    if (reloadError) {
      throw new Error(`Unable to load your board from Supabase: ${reloadError.message}`)
    }
    if (existingBoard) return normalizeBoard(existingBoard.board)
  }

  if (insertError) {
    throw new Error(`Unable to initialize your Supabase board: ${insertError.message}`)
  }

  return board
}

export async function saveBoard(userId: string, board: BoardData): Promise<void> {
  const { error } = await requireSupabase()
    .from('user_boards')
    .upsert(
      { user_id: userId, board, updated_at: new Date().toISOString() },
      { onConflict: 'user_id' },
    )

  if (error) {
    throw new Error(`Unable to save your board to Supabase: ${error.message}`)
  }
}
