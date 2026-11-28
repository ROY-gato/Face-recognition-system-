import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { cn } from '../../utils/helpers'

const tones = {
  primary: 'bg-primary-50 text-primary-600',
  navy: 'bg-navy/[0.06] text-navy',
  success: 'bg-green-50 text-success',
  warning: 'bg-amber-50 text-warning',
  danger: 'bg-red-50 text-danger',
  info: 'bg-sky-50 text-sky-600',
}

export default function StatCard({ label, value, icon: Icon, tone = 'primary', delta, deltaLabel, hint, footer }) {
  const positive = typeof delta === 'number' ? delta >= 0 : true
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[12.5px] font-medium text-muted">{label}</p>
          <p className="mt-2 text-[27px] font-bold leading-none tracking-[-0.03em] text-ink">{value}</p>
        </div>
        {Icon && (
          <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', tones[tone])}>
            <Icon size={19} strokeWidth={1.9} />
          </span>
        )}
      </div>

      <div className="mt-3.5 flex items-center gap-2">
        {typeof delta === 'number' && (
          <span
            className={cn(
              'inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[11px] font-semibold',
              positive ? 'bg-green-50 text-success' : 'bg-red-50 text-danger',
            )}
          >
            {positive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
            {positive ? '+' : ''}
            {delta}%
          </span>
        )}
        {(deltaLabel || hint) && <span className="text-[11.5px] text-slate-400">{deltaLabel || hint}</span>}
      </div>
      {footer}
    </div>
  )
}
