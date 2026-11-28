import { Check, Loader2, RotateCcw, X } from 'lucide-react'
import { cn } from '../../utils/helpers'
import { SegmentedProgress } from '../ui/Progress'

export default function CapturePlan({ captures, accepted, onRetake }) {
  return (
    <div>
      <div className="mb-2.5 flex items-center justify-between">
        <div>
          <h3 className="text-[12.5px] font-semibold text-ink">Capture sequence</h3>
          <p className="mt-0.5 text-[10.5px] text-muted">Front, left and right facial angles</p>
        </div>
        <span className="text-[11px] font-semibold text-primary-700">
          {accepted} / {captures.length}
        </span>
      </div>

      <SegmentedProgress
        segments={captures.map((capture) => ({
          id: capture.id,
          done: capture.status === 'accepted',
          active: capture.status === 'capturing' || capture.status === 'rejected',
        }))}
        className="mb-3"
      />

      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
        {captures.map((capture, index) => {
          const isRejected = capture.status === 'rejected'
          return (
            <div
              key={capture.id}
              className={cn(
                'flex items-center gap-2 rounded-lg border px-2.5 py-1.5 transition',
                capture.status === 'accepted'
                  ? 'border-green-100 bg-green-50/60'
                  : isRejected
                    ? 'border-red-100 bg-red-50/50'
                    : capture.status === 'capturing'
                      ? 'border-primary-200 bg-primary-50/60'
                      : 'border-slate-200 bg-white',
              )}
            >
              <span
                className={cn(
                  'flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[9px] font-bold',
                  capture.status === 'accepted'
                    ? 'bg-success text-white'
                    : isRejected
                      ? 'bg-danger text-white'
                      : capture.status === 'capturing'
                        ? 'bg-primary-600 text-white'
                        : 'bg-slate-100 text-slate-500',
                )}
              >
                {capture.status === 'accepted' ? (
                  <Check size={11} strokeWidth={3} />
                ) : isRejected ? (
                  <X size={11} strokeWidth={3} />
                ) : capture.status === 'capturing' ? (
                  <Loader2 size={11} className="animate-spin" />
                ) : (
                  index + 1
                )}
              </span>
              <span
                className={cn(
                  'min-w-0 flex-1 truncate text-[11px]',
                  capture.status === 'accepted' ? 'font-medium text-green-800' : isRejected ? 'text-red-700' : 'text-slate-600',
                )}
              >
                {capture.label}
              </span>
              {isRejected && (
                <button
                  type="button"
                  onClick={onRetake}
                  className="inline-flex shrink-0 items-center gap-0.5 rounded px-1 py-0.5 text-[9.5px] font-semibold text-danger transition hover:bg-red-100"
                >
                  <RotateCcw size={9} /> Retake
                </button>
              )}
              {capture.status === 'accepted' && (
                <span className="shrink-0 text-[9px] font-medium text-green-600">{capture.quality}%</span>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
