import { cn } from '../../utils/helpers'

export default function Tabs({ items, value, onChange, variant = 'pill', className }) {
  if (variant === 'underline') {
    return (
      <div className={cn('flex gap-1 overflow-x-auto border-b border-slate-200', className)}>
        {items.map((item) => {
          const active = item.id === value
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              className={cn(
                'relative flex shrink-0 items-center gap-2 px-3.5 py-2.5 text-[13px] font-medium transition',
                active ? 'text-primary-700' : 'text-muted hover:text-ink',
              )}
            >
              {item.icon && <item.icon size={15} />}
              {item.label}
              {item.count != null && (
                <span
                  className={cn(
                    'rounded-full px-1.5 py-0.5 text-[10px] font-semibold',
                    active ? 'bg-primary-100 text-primary-700' : 'bg-slate-100 text-slate-500',
                  )}
                >
                  {item.count}
                </span>
              )}
              {active && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-primary-600" />}
            </button>
          )
        })}
      </div>
    )
  }

  return (
    <div className={cn('inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100/80 p-1', className)}>
      {items.map((item) => {
        const active = item.id === value
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            className={cn(
              'flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[12.5px] font-medium transition',
              active
                ? 'bg-white text-ink shadow-sm'
                : 'text-slate-500 hover:text-slate-700',
            )}
          >
            {item.icon && <item.icon size={14} />}
            {item.label}
            {item.count != null && (
              <span
                className={cn(
                  'rounded px-1 text-[10px] font-semibold',
                  active ? 'bg-primary-50 text-primary-700' : 'bg-slate-200/70 text-slate-500',
                )}
              >
                {item.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
