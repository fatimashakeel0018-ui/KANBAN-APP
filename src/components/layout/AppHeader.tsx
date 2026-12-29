import {
  Bell,
  CheckCheck,
  ChevronDown,
  LogOut,
  Menu,
  Plus,
  Search,
  UserRound,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { formatRelativeTime } from '../../lib/kanbanMeta'
import { displayEmail, displayName, initials } from '../../lib/profile'
import { validateFullName } from '../../lib/validation'
import type { ActivityItem } from '../../types'
import { Logo } from '../brand/Logo'
import { getActivityIcon } from '../kanban/ActivityPanel'

export function AppHeader({
  searchQuery,
  onSearchChange,
  onAddTask,
  onOpenSidebar,
  activities,
  unreadCount,
  onMarkAllRead,
  onOpenActivityView,
}: {
  searchQuery: string
  onSearchChange: (value: string) => void
  onAddTask: () => void
  onOpenSidebar: () => void
  activities: ActivityItem[]
  unreadCount: number
  onMarkAllRead: () => void
  onOpenActivityView: () => void
}) {
  const { user, profile, signOut, updateProfile } = useAuth()
  const navigate = useNavigate()
  const menuRef = useRef<HTMLDivElement>(null)
  const notifRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [name, setName] = useState(displayName(user, profile))
  const [saving, setSaving] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const nameLabel = displayName(user, profile)
  const email = displayEmail(user, profile)

  useEffect(() => {
    setName(nameLabel)
  }, [nameLabel])

  useEffect(() => {
    function onPointerDown(event: MouseEvent) {
      if (!menuRef.current?.contains(event.target as Node)) setOpen(false)
      if (!notifRef.current?.contains(event.target as Node)) setNotifOpen(false)
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
        setNotifOpen(false)
      }
    }
    window.addEventListener('mousedown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('mousedown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  async function onSave(event: FormEvent) {
    event.preventDefault()
    const nameError = validateFullName(name)
    if (nameError) {
      setError(nameError)
      setMessage('')
      return
    }
    setSaving(true)
    setError('')
    setMessage('')
    try {
      await updateProfile(name.trim())
      setMessage('Display name saved.')
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Unable to save your name.')
    } finally {
      setSaving(false)
    }
  }

  async function onSignOut() {
    setSigningOut(true)
    try {
      await signOut()
      navigate('/login', { replace: true })
    } catch (signOutError) {
      setError(signOutError instanceof Error ? signOutError.message : 'Unable to sign out.')
      setSigningOut(false)
    }
  }

  return (
    <header className="sticky top-0 z-20 border-b border-line/80 bg-white/80 backdrop-blur-xl">
      <div className="flex h-[72px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Left: Mobile menu + exact Kanban App logo */}
        <div className="flex items-center gap-3 lg:hidden">
          <button
            type="button"
            onClick={onOpenSidebar}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-white text-brand-900 transition hover:border-brand-300 hover:bg-brand-50"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <Logo to="/board" compact />
        </div>

        {/* Center/Left: Search Bar (desktop & tablet) */}
        <div className="hidden max-w-md flex-1 sm:block">
          <label className="group relative flex items-center" htmlFor="board-search">
            <Search
              className="pointer-events-none absolute left-3.5 h-4 w-4 text-brand-400 transition-colors group-focus-within:text-brand-600"
              aria-hidden="true"
            />
            <input
              id="board-search"
              type="search"
              value={searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search tasks, labels, or assignees…"
              className="h-11 w-full rounded-xl border border-line bg-brand-50/60 pl-10 pr-9 text-sm text-ink outline-none transition-all duration-200 placeholder:text-muted/70 hover:border-brand-300 focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-500/15"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-2.5 rounded-lg p-1 text-muted transition hover:bg-brand-100 hover:text-brand-700"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </label>
        </div>

        {/* Right: Notifications, Add Task, User Profile */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Notifications Bell */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => {
                setNotifOpen((current) => !current)
                setOpen(false)
              }}
              className={`relative flex h-10 w-10 items-center justify-center rounded-xl border transition-all duration-200 sm:h-11 sm:w-11 ${
                notifOpen
                  ? 'border-brand-400 bg-brand-100 text-brand-700'
                  : 'border-line bg-white text-muted hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700'
              }`}
              aria-label="Notifications"
              aria-expanded={notifOpen}
            >
              <Bell className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
              {unreadCount > 0 ? (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-gradient-to-r from-brand-600 to-purple-500 px-1 text-[10px] font-bold text-white shadow-sm ring-2 ring-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              ) : null}
            </button>

            {notifOpen ? (
              <div className="animate-scale-in absolute right-0 mt-3 w-[340px] max-w-[calc(100vw-2rem)] origin-top-right overflow-hidden rounded-2xl border border-brand-200/80 bg-white shadow-card">
                <div className="flex items-center justify-between border-b border-brand-100 px-4 py-3">
                  <div>
                    <p className="text-sm font-bold text-brand-950">Notifications</p>
                    <p className="text-[11px] text-muted">
                      {unreadCount > 0 ? `${unreadCount} unread updates` : 'All caught up'}
                    </p>
                  </div>
                  {unreadCount > 0 ? (
                    <button
                      type="button"
                      onClick={onMarkAllRead}
                      className="inline-flex items-center gap-1 rounded-lg bg-brand-50 px-2.5 py-1 text-[11px] font-bold text-brand-700 transition hover:bg-brand-100"
                    >
                      <CheckCheck className="h-3.5 w-3.5" />
                      Mark read
                    </button>
                  ) : null}
                </div>

                {activities.length === 0 ? (
                  <p className="px-4 py-8 text-center text-xs text-muted">
                    No notifications yet. Activity on your board will appear here.
                  </p>
                ) : (
                  <ul className="custom-scrollbar max-h-80 divide-y divide-brand-50 overflow-y-auto">
                    {activities.slice(0, 8).map((item) => {
                      const { icon: Icon, bg } = getActivityIcon(item.kind)
                      return (
                        <li
                          key={item.id}
                          className={`flex items-start gap-3 px-4 py-3 transition hover:bg-brand-50/50 ${
                            !item.read ? 'bg-brand-50/40' : ''
                          }`}
                        >
                          <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${bg}`}>
                            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold leading-4 text-brand-950">
                              {item.message}
                            </p>
                            <p className="mt-1 text-[10px] font-medium text-muted">
                              {formatRelativeTime(item.timestamp)}
                            </p>
                          </div>
                          {!item.read ? (
                            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-600" />
                          ) : null}
                        </li>
                      )
                    })}
                  </ul>
                )}

                <div className="border-t border-brand-100 bg-brand-50/50 p-2.5 text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen(false)
                      onOpenActivityView()
                    }}
                    className="w-full rounded-xl py-1.5 text-xs font-bold text-brand-700 transition hover:bg-brand-100"
                  >
                    View full activity log
                  </button>
                </div>
              </div>
            ) : null}
          </div>

          {/* Primary Add Task Button */}
          <button
            type="button"
            onClick={onAddTask}
            className="btn-gradient inline-flex h-10 items-center justify-center gap-1.5 rounded-xl px-3.5 text-sm font-semibold text-white shadow-glow-sm sm:h-11 sm:px-4"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
            <span className="hidden sm:inline">Add Task</span>
            <span className="sm:hidden">New</span>
          </button>

          {/* Profile Dropdown */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => {
                setOpen((current) => !current)
                setNotifOpen(false)
              }}
              className="flex items-center gap-2.5 rounded-full border border-line bg-white py-1 pl-1 pr-2.5 text-left shadow-sm transition-all duration-200 hover:border-brand-300 hover:shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50 sm:pr-3"
              aria-expanded={open}
              aria-haspopup="dialog"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-xs font-bold text-white ring-2 ring-brand-100">
                {initials(nameLabel)}
              </span>
              <span className="hidden md:block">
                <span className="block max-w-36 truncate text-xs font-bold leading-4 text-brand-950">
                  {nameLabel}
                </span>
                <span className="block max-w-36 truncate text-[11px] text-muted">{email}</span>
              </span>
              <ChevronDown
                className={`hidden h-3.5 w-3.5 text-muted transition-transform duration-200 md:block ${
                  open ? 'rotate-180 text-brand-600' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {open ? (
              <div className="animate-scale-in absolute right-0 mt-3 w-80 max-w-[calc(100vw-2rem)] origin-top-right rounded-2xl border border-brand-200/80 bg-white p-5 shadow-card">
                <div className="flex items-center gap-3 border-b border-brand-100 pb-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-sm font-bold text-white shadow-glow-sm">
                    {initials(nameLabel)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-brand-950">{nameLabel}</p>
                    <p className="truncate text-xs text-muted">{email}</p>
                  </div>
                </div>

                <p className="mt-3 rounded-xl bg-brand-50/80 px-3 py-2 text-[11px] leading-4 text-muted">
                  Your board is stored in this browser. Task tables are not connected yet.
                </p>

                <form className="mt-4 space-y-3" onSubmit={onSave}>
                  <label className="block text-xs font-semibold text-brand-950" htmlFor="account-name">
                    Display name
                  </label>
                  <div className="flex items-center gap-2 rounded-xl border border-line bg-brand-50/50 px-3 transition focus-within:border-brand-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-brand-500/15">
                    <UserRound className="h-4 w-4 text-brand-400" aria-hidden="true" />
                    <input
                      id="account-name"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      className="h-10 w-full bg-transparent text-sm text-ink outline-none"
                      maxLength={80}
                    />
                  </div>
                  {error ? <p className="text-xs font-medium text-danger">{error}</p> : null}
                  {message ? <p className="text-xs font-medium text-success">{message}</p> : null}
                  <button
                    type="submit"
                    disabled={saving}
                    className="btn-gradient h-10 w-full rounded-xl text-sm font-semibold text-white shadow-glow-sm disabled:opacity-60"
                  >
                    {saving ? 'Saving…' : 'Save name'}
                  </button>
                </form>

                <div className="mt-3 border-t border-brand-100 pt-3">
                  <button
                    type="button"
                    onClick={() => void onSignOut()}
                    disabled={signingOut}
                    className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-line bg-white text-sm font-semibold text-ink transition hover:border-danger/40 hover:bg-danger-soft hover:text-danger disabled:opacity-60"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    {signingOut ? 'Signing out…' : 'Sign out'}
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* Mobile Search Row */}
      <div className="border-t border-line/60 px-4 py-2.5 sm:hidden">
        <label className="group relative flex items-center" htmlFor="board-search-mobile">
          <Search
            className="pointer-events-none absolute left-3.5 h-4 w-4 text-brand-400 group-focus-within:text-brand-600"
            aria-hidden="true"
          />
          <input
            id="board-search-mobile"
            type="search"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search tasks, labels, assignees…"
            className="h-10 w-full rounded-xl border border-line bg-brand-50/60 pl-10 pr-9 text-sm text-ink outline-none transition placeholder:text-muted/70 focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-500/15"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-2 rounded-lg p-1 text-muted hover:bg-brand-100 hover:text-brand-700"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </label>
      </div>
    </header>
  )
}
