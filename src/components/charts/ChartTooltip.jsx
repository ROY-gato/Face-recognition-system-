import { cn } from '../../utils/helpers'

export default function ChartTooltip({ active, payload, label, suffix = '%', labelFormatter }) {
  if (!active || !payload?.length) return null
  return (
    <div className="min-w-[140px] rounded-lg border border-slate-200 bg-white px-3 py-2.5 shadow-lift">
      <p className="mb-1.5 text-[11px] font-medium text-slate-400">
        {labelFormatter ? labelFormatter(label) : label}
      </p>
      <div className="space-y-1">
        {payload.map((entry) => (
          <div key={entry.dataKey || entry.name} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-[11.5px] text-slate-500">
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: entry.color || entry.fill }} />
              {entry.name}
            </span>
            <span className="text-[12px] font-semibold text-ink">
              {entry.value}
              {suffix}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function ChartLegend({ items, className }) {
  return (
    <div className={cn('flex flex-wrap items-center gap-x-4 gap-y-2', className)}>
      {items.map((item) => (
        <span key={item.label} className="flex items-center gap-1.5 text-[11.5px] font-medium text-slate-500">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
          {item.label}
        </span>
      ))}
    </div>
  )
}
