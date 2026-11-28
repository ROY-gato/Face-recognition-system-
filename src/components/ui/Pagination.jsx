import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '../../utils/helpers'

export default function Pagination({ page, totalPages, onChange, total, pageSize, label = 'records' }) {
  if (totalPages <= 1 && !total) return null

  const pages = []
  const start = Math.max(1, Math.min(page - 1, totalPages - 2))
  const end = Math.min(totalPages, start + 2)
  for (let i = start; i <= end; i += 1) pages.push(i)

  return (
    <div className="flex flex-col items-center justify-between gap-3 px-5 py-3.5 sm:flex-row sm:px-6">
      <p className="text-xs text-muted">
        {total != null ? (
          <>
            Showing <span className="font-medium text-slate-700">{Math.min((page - 1) * pageSize + 1, total)}</span>–
            <span className="font-medium text-slate-700">{Math.min(page * pageSize, total)}</span> of{' '}
            <span className="font-medium text-slate-700">{total}</span> {label}
          </>
        ) : (
          <>Page {page} of {totalPages}</>
        )}
      </p>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onChange(page - 1)}
          disabled={page <= 1}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 hover:text-ink disabled:pointer-events-none disabled:opacity-40"
          aria-label="Previous page"
        >
          <ChevronLeft size={15} />
        </button>
        {pages.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => onChange(item)}
            className={cn(
              'h-8 min-w-8 rounded-lg px-2 text-xs font-medium transition',
              item === page
                ? 'bg-primary-600 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50',
            )}
          >
            {item}
          </button>
        ))}
        <button
          type="button"
          onClick={() => onChange(page + 1)}
          disabled={page >= totalPages}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 hover:text-ink disabled:pointer-events-none disabled:opacity-40"
          aria-label="Next page"
        >
          <ChevronRight size={15} />
        </button>
      </div>
    </div>
  )
}
