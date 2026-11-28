import { cn } from '../../utils/helpers'

export function Skeleton({ className }) {
  return <div className={cn('animate-pulse rounded-md bg-slate-200/70', className)} />
}

export function TableSkeleton({ rows = 6, columns = 5 }) {
  return (
    <div className="space-y-3 p-5">
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div key={rowIndex} className="grid items-center gap-4" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
          {Array.from({ length: columns }).map((__, columnIndex) => (
            <Skeleton
              key={columnIndex}
              className={cn('h-4', columnIndex === 0 ? 'w-3/4' : columnIndex === columns - 1 ? 'w-1/2 justify-self-end' : 'w-2/3')}
            />
          ))}
        </div>
      ))}
    </div>
  )
}

export function CardSkeleton({ className }) {
  return (
    <div className={cn('card card-pad space-y-4', className)}>
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="h-8 w-2/3" />
      <Skeleton className="h-2 w-full" />
    </div>
  )
}

export function ChartSkeleton({ height = 260 }) {
  return (
    <div className="flex items-end gap-2" style={{ height }}>
      {[40, 65, 50, 78, 60, 85, 70, 92, 74, 88].map((value, index) => (
        <Skeleton key={index} className="flex-1" style={{ height: `${value}%` }} />
      ))}
    </div>
  )
}
