import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { cn } from '../../utils/helpers'

export default function PageHeader({ title, description, breadcrumb = [], actions, icon: Icon, meta, className }) {
  return (
    <div className={cn('mb-5 sm:mb-6', className)}>
      {breadcrumb.length > 0 && (
        <nav aria-label="Breadcrumb" className="mb-2.5 flex flex-wrap items-center gap-1 text-[12px] text-slate-400">
          {breadcrumb.map((item, index) => {
            const last = index === breadcrumb.length - 1
            return (
              <span key={`${item.label}-${index}`} className="flex items-center gap-1">
                {index > 0 && <ChevronRight size={12} className="text-slate-300" />}
                {item.to && !last ? (
                  <Link to={item.to} className="transition hover:text-primary-600">
                    {item.label}
                  </Link>
                ) : (
                  <span className={last ? 'font-medium text-slate-500' : ''}>{item.label}</span>
                )}
              </span>
            )
          })}
        </nav>
      )}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="flex min-w-0 items-start gap-3">
          {Icon && (
            <span className="mt-0.5 hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-primary-100 bg-primary-50 text-primary-600 sm:flex">
              <Icon size={21} strokeWidth={1.9} />
            </span>
          )}
          <div className="min-w-0">
            <h1 className="text-[22px] font-bold tracking-[-0.02em] text-ink sm:text-[26px]">{title}</h1>
            {description && <p className="mt-1 max-w-2xl text-[13.5px] leading-relaxed text-muted">{description}</p>}
            {meta && <div className="mt-2.5 flex flex-wrap items-center gap-2">{meta}</div>}
          </div>
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </div>
  )
}
