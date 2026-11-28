import { Link } from 'react-router-dom'
import { ArrowLeft, Compass, LayoutDashboard, ScanFace } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="flex min-h-[62vh] flex-col items-center justify-center text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-primary-100 bg-primary-50 text-primary-600">
        <ScanFace size={28} strokeWidth={1.7} />
      </span>
      <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.18em] text-primary-600">Error 404</p>
      <h1 className="mt-1.5 text-[28px] font-bold tracking-[-0.03em] text-ink">Page not found</h1>
      <p className="mt-2 max-w-md text-[13px] leading-relaxed text-muted">
        The page you are looking for may have been moved, renamed or does not exist in this prototype. Use the
        navigation to return to a working module.
      </p>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
        <Link
          to="/dashboard"
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary-600 px-4 text-[13.5px] font-medium text-white shadow-sm transition hover:bg-primary-700"
        >
          <LayoutDashboard size={16} />
          Back to dashboard
        </Link>
        <Link
          to="/students"
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-[13.5px] font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
        >
          <ArrowLeft size={16} />
          Go to students
        </Link>
      </div>
      <div className="mt-8 flex items-center gap-2 text-[10.5px] text-slate-400">
        <Compass size={13} />
        SmartAttend · University attendance platform
      </div>
    </div>
  )
}
