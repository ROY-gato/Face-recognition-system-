import { NavLink, Link } from 'react-router-dom'
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  GraduationCap,
  History,
  LayoutDashboard,
  ScanFace,
  Settings,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from 'lucide-react'
import { cn } from '../../utils/helpers'

const primaryNav = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Students', to: '/students', icon: GraduationCap },
  { label: 'Courses', to: '/courses', icon: BookOpen },
  { label: 'Class Sessions', to: '/sessions', icon: CalendarDays },
  { label: 'Face Registration', to: '/face-registration', icon: ScanFace },
  {
    label: 'Attendance',
    to: '/attendance',
    icon: UserCheck,
    children: [{ label: 'Attendance History', to: '/attendance/history', icon: History }],
  },
  { label: 'Reports & Statistics', to: '/reports', icon: BarChart3 },
]

const adminNav = [
  { label: 'User Management', to: '/users', icon: Users },
  { label: 'Settings', to: '/settings', icon: Settings },
]

function Logo() {
  return (
    <Link to="/dashboard" className="flex items-center gap-2.5 rounded-lg focus-visible:ring-2 focus-visible:ring-primary-400">
      <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-primary-600 shadow-[0_4px_14px_-4px_rgba(37,99,235,0.8)]">
        <ScanFace size={20} strokeWidth={2.1} className="text-white" />
      </span>
      <span className="leading-tight">
        <span className="block text-[15px] font-bold tracking-[-0.01em] text-white">SmartAttend</span>
        <span className="block text-[10px] font-medium uppercase tracking-[0.14em] text-slate-400">
          University Platform
        </span>
      </span>
    </Link>
  )
}

function NavSection({ label, items, onNavigate }) {
  return (
    <div>
      <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">{label}</p>
      <ul className="space-y-1">
        {items.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              end
              onClick={onNavigate}
              className={({ isActive }) => cn('sidebar-item', isActive && 'sidebar-item-active')}
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute -left-3 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-primary-500" />
                  )}
                  <item.icon
                    size={17}
                    strokeWidth={isActive ? 2.2 : 1.9}
                    className={cn('shrink-0 transition-colors', isActive ? 'text-primary-400' : 'text-slate-400 group-hover:text-slate-200')}
                  />
                  <span className="truncate">{item.label}</span>
                </>
              )}
            </NavLink>
            {item.children && (
              <ul className="ml-[22px] mt-1 space-y-0.5 border-l border-white/10 pl-3">
                {item.children.map((child) => (
                  <li key={child.to}>
                    <NavLink
                      to={child.to}
                      end
                      onClick={onNavigate}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center gap-2 rounded-md px-2.5 py-2 text-[12.5px] font-medium transition',
                          isActive
                            ? 'bg-white/[0.06] text-white'
                            : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200',
                        )
                      }
                    >
                      <child.icon size={14} />
                      {child.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function Sidebar({ open, onClose }) {
  return (
    <>
      <div
        className={cn(
          'fixed inset-0 z-40 bg-navy/50 backdrop-blur-[2px] transition-opacity lg:hidden',
          open ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-[264px] flex-col bg-navy transition-transform duration-200 ease-out lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
        aria-label="Main navigation"
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/[0.06] px-5">
          <Logo />
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>

        <div className="scrollbar-dark flex-1 space-y-6 overflow-y-auto px-3 py-5">
          <NavSection label="Workspace" items={primaryNav} onNavigate={onClose} />
          <NavSection label="Administration" items={adminNav} onNavigate={onClose} />
        </div>

        <div className="shrink-0 space-y-3 border-t border-white/[0.06] p-3.5">
          <div className="rounded-xl border border-white/[0.08] bg-white/[0.04] p-3">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-green-400" />
              </span>
              <p className="text-[11.5px] font-semibold text-slate-200">Recognition service online</p>
            </div>
            <p className="mt-1.5 text-[10.5px] leading-relaxed text-slate-400">
              ArcFace v2.4 · 512-d embeddings
            </p>
          </div>

          <div className="flex items-center justify-between px-1 text-[10.5px] text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck size={12} />
              Secure workspace
            </span>
            <span>v1.0.0</span>
          </div>
        </div>
      </aside>
    </>
  )
}
