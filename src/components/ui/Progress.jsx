import { cn } from '../../utils/helpers'

const tones = {
  primary: 'bg-primary-600',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
  navy: 'bg-navy',
  slate: 'bg-slate-400',
}

export default function Progress({ value = 0, tone = 'primary', size = 'sm', className, trackClassName }) {
  const clamped = Math.min(100, Math.max(0, value))
  return (
    <div
      className={cn('w-full overflow-hidden rounded-full bg-slate-100', size === 'xs' ? 'h-1' : size === 'sm' ? 'h-1.5' : 'h-2.5', trackClassName)}
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={cn('h-full rounded-full transition-[width] duration-500', tones[tone] || tones.primary, className)}
        style={{ width: `${clamped}%` }}
      />
    </div>
  )
}

export function SegmentedProgress({ segments = [], className }) {
  return (
    <div className={cn('flex items-center gap-1', className)}>
      {segments.map((segment) => (
        <span
          key={segment.id}
          className={cn(
            'h-1.5 flex-1 rounded-full transition-colors',
            segment.done ? 'bg-primary-600' : segment.active ? 'bg-primary-300' : 'bg-slate-200',
          )}
        />
      ))}
    </div>
  )
}
