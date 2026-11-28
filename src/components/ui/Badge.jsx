import { cn } from '../../utils/helpers'

const variants = {
  primary: 'bg-primary-50 text-primary-700',
  success: 'bg-green-50 text-green-700',
  danger: 'bg-red-50 text-red-700',
  warning: 'bg-amber-50 text-amber-700',
  info: 'bg-sky-50 text-sky-700',
  neutral: 'bg-slate-100 text-slate-600',
  navy: 'bg-navy/5 text-navy',
  outline: 'border border-slate-200 bg-white text-slate-600',
}

const dotColors = {
  primary: 'bg-primary-500',
  success: 'bg-success',
  danger: 'bg-danger',
  warning: 'bg-warning',
  info: 'bg-sky-500',
  neutral: 'bg-slate-400',
  navy: 'bg-navy',
  outline: 'bg-slate-400',
}

export default function Badge({ children, variant = 'neutral', dot = false, className, icon: Icon }) {
  return (
    <span className={cn('badge', variants[variant], className)}>
      {dot && <span className={cn('h-1.5 w-1.5 rounded-full', dotColors[variant])} />}
      {Icon && <Icon size={12} strokeWidth={2.2} />}
      {children}
    </span>
  )
}

export function FaceStatusBadge({ status }) {
  if (status === 'registered') {
    return (
      <Badge variant="success" dot>
        Registered
      </Badge>
    )
  }
  if (status === 'pending') {
    return (
      <Badge variant="warning" dot>
        Pending
      </Badge>
    )
  }
  return (
    <Badge variant="neutral" dot>
      Not registered
    </Badge>
  )
}

export function AttendanceStatusBadge({ status }) {
  const map = {
    Present: 'success',
    Late: 'warning',
    Absent: 'danger',
    Excused: 'info',
  }
  return (
    <Badge variant={map[status] || 'neutral'} dot>
      {status}
    </Badge>
  )
}
