import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  Bell,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  FileText,
  LogOut,
  Menu,
  Search,
  Settings,
  UserRound,
} from 'lucide-react'
import { notifications as seedNotifications, currentUser } from '../../data/mockData'
import { useApp } from '../../context/AppContext'
import { cn } from '../../utils/helpers'
import Avatar from '../ui/Avatar'
import Dropdown, { DropdownDivider, DropdownItem, DropdownLabel } from '../ui/Dropdown'

const notificationIcons = {
  warning: { icon: AlertTriangle, classes: 'bg-amber-50 text-warning' },
  success: { icon: CheckCircle2, classes: 'bg-green-50 text-success' },
  info: { icon: FileText, classes: 'bg-primary-50 text-primary-600' },
}

export default function Topbar({ onMenu }) {
  const navigate = useNavigate()
  const { toast } = useApp()
  const [search, setSearch] = useState('')
  const [items, setItems] = useState(seedNotifications)
  const searchRef = useRef(null)
  const unread = items.filter((item) => item.unread).length

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const submitSearch = (event) => {
    event.preventDefault()
    if (!search.trim()) return
    navigate(`/students?q=${encodeURIComponent(search.trim())}`)
    setSearch('')
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={onMenu}
        className="-ml-1 rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-ink lg:hidden"
        aria-label="Open navigation"
      >
        <Menu size={20} />
      </button>

      <form onSubmit={submitSearch} className="relative w-full max-w-[340px]">
        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400">
          <Search size={16} />
        </span>
        <input
          ref={searchRef}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search students, courses…"
          className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50/70 pl-9 pr-14 text-[13px] text-ink outline-none transition placeholder:text-slate-400 focus:border-primary-400 focus:bg-white focus:ring-4 focus:ring-primary-500/10"
          aria-label="Global search"
        />
        <span className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center">
          <kbd className="kbd">⌘K</kbd>
        </span>
      </form>

      <div className="ml-auto flex items-center gap-1 sm:gap-2">
        <button
          type="button"
          onClick={() => toast.info('Help center', 'Documentation for SmartAttend is coming soon.')}
          className="hidden rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-ink sm:flex"
          aria-label="Help"
          title="Help & documentation"
        >
          <CircleHelp size={19} strokeWidth={1.9} />
        </button>

        <Dropdown
          width="w-[340px]"
          trigger={(toggle, open) => (
            <button
              type="button"
              onClick={toggle}
              className={cn(
                'relative rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-ink',
                open && 'bg-slate-100 text-ink',
              )}
              aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}
            >
              <Bell size={19} strokeWidth={1.9} />
              {unread > 0 && (
                <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[9px] font-bold text-white ring-2 ring-white">
                  {unread}
                </span>
              )}
            </button>
          )}
        >
          <div className="flex items-center justify-between px-2.5 py-2">
            <p className="text-[13px] font-semibold text-ink">Notifications</p>
            {unread > 0 && (
              <button
                type="button"
                data-dropdown-item
                onClick={() => setItems((prev) => prev.map((item) => ({ ...item, unread: false })))}
                className="text-[11px] font-medium text-primary-600 hover:text-primary-700"
              >
                Mark all read
              </button>
            )}
          </div>
          <div className="max-h-[330px] overflow-y-auto">
            {items.map((item) => {
              const style = notificationIcons[item.type] || notificationIcons.info
              const Icon = style.icon
              return (
                <button
                  key={item.id}
                  type="button"
                  data-dropdown-item
                  onClick={() => {
                    setItems((prev) => prev.map((n) => (n.id === item.id ? { ...n, unread: false } : n)))
                    navigate('/reports')
                  }}
                  className="flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2.5 text-left transition hover:bg-slate-50"
                >
                  <span className={cn('mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg', style.classes)}>
                    <Icon size={15} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5">
                      <span className="truncate text-[12.5px] font-semibold text-ink">{item.title}</span>
                      {item.unread && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary-500" />}
                    </span>
                    <span className="mt-0.5 block text-[11.5px] leading-relaxed text-muted">{item.message}</span>
                    <span className="mt-1 block text-[10.5px] text-slate-400">{item.time}</span>
                  </span>
                </button>
              )
            })}
          </div>
          <DropdownDivider />
          <button
            type="button"
            data-dropdown-item
            onClick={() => navigate('/reports')}
            className="w-full rounded-lg py-2 text-center text-[12px] font-medium text-primary-600 transition hover:bg-primary-50"
          >
            View all notifications
          </button>
        </Dropdown>

        <span className="mx-1 hidden h-6 w-px bg-slate-200 sm:block" />

        <Dropdown
          width="w-60"
          trigger={(toggle, open) => (
            <button
              type="button"
              onClick={toggle}
              className={cn(
                'flex items-center gap-2.5 rounded-lg py-1 pl-1 pr-1.5 transition hover:bg-slate-50',
                open && 'bg-slate-50',
              )}
              aria-label="Open profile menu"
            >
              <Avatar name={currentUser.name} size="sm" />
              <span className="hidden text-left md:block">
                <span className="block max-w-[130px] truncate text-[12.5px] font-semibold leading-tight text-ink">
                  {currentUser.name}
                </span>
                <span className="block text-[10.5px] leading-tight text-muted">{currentUser.role}</span>
              </span>
              <ChevronDown size={14} className="hidden text-slate-400 md:block" />
            </button>
          )}
        >
          <div className="border-b border-slate-100 px-2.5 pb-2.5 pt-2">
            <p className="text-[13px] font-semibold text-ink">{currentUser.name}</p>
            <p className="mt-0.5 truncate text-[11px] text-muted">{currentUser.email}</p>
          </div>
          <div className="pt-1.5">
            <DropdownLabel>Account</DropdownLabel>
            <DropdownItem icon={UserRound} onClick={() => navigate('/settings')}>
              Profile settings
            </DropdownItem>
            <DropdownItem icon={Settings} onClick={() => navigate('/settings')}>
              Application preferences
            </DropdownItem>
            <DropdownItem icon={CalendarClock} onClick={() => navigate('/sessions')}>
              My class schedule
            </DropdownItem>
            <DropdownDivider />
            <DropdownItem
              icon={LogOut}
              danger
              onClick={() => toast.info('Demo session', 'Sign out is disabled in this prototype.')}
            >
              Sign out
            </DropdownItem>
          </div>
        </Dropdown>
      </div>
    </header>
  )
}
