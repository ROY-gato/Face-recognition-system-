import { AlertTriangle, CameraOff, CheckCircle2, Sparkles } from 'lucide-react'
import { cn } from '../../utils/helpers'
import Progress from '../ui/Progress'

export default function QualityFeedback({ metrics, overall, cameraOn, rejection }) {
  const tone = overall >= 90 ? 'success' : overall >= 75 ? 'warning' : 'danger'
  const label = !cameraOn ? 'Camera off' : overall >= 90 ? 'Excellent' : overall >= 75 ? 'Good' : 'Needs adjustment'

  return (
    <div>
      <div className="mb-2.5 flex items-center justify-between">
        <div>
          <h3 className="text-[12.5px] font-semibold text-ink">Image quality</h3>
          <p className="mt-0.5 text-[10.5px] text-muted">Live capture feedback</p>
        </div>
        <span
          className={cn(
            'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold',
            !cameraOn
              ? 'bg-slate-100 text-slate-500'
              : tone === 'success'
                ? 'bg-green-50 text-green-700'
                : tone === 'warning'
                  ? 'bg-amber-50 text-amber-700'
                  : 'bg-red-50 text-red-700',
          )}
        >
          {!cameraOn ? <CameraOff size={11} /> : tone === 'success' ? <Sparkles size={11} /> : <AlertTriangle size={11} />}
          {label}
        </span>
      </div>

      <div className="space-y-2.5">
        {metrics.map((metric) => (
          <div key={metric.label}>
            <div className="mb-1 flex items-center justify-between text-[10.5px]">
              <span className="text-slate-500">{metric.label}</span>
              <span className="font-semibold text-slate-600">{cameraOn ? `${metric.value}%` : '—'}</span>
            </div>
            <Progress
              value={cameraOn ? metric.value : 0}
              tone={metric.value >= 88 ? 'success' : metric.value >= 72 ? 'warning' : 'danger'}
              size="xs"
            />
          </div>
        ))}
      </div>

      {rejection ? (
        <div className="mt-3 flex items-start gap-2 rounded-lg border border-red-100 bg-red-50/60 px-2.5 py-2">
          <AlertTriangle size={13} className="mt-0.5 shrink-0 text-danger" />
          <p className="text-[10.5px] leading-relaxed text-red-700">
            <span className="font-semibold">Capture rejected.</span> {rejection}
          </p>
        </div>
      ) : (
        <div className="mt-3 flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-2">
          <CheckCircle2 size={13} className="mt-0.5 shrink-0 text-success" />
          <p className="text-[10.5px] leading-relaxed text-slate-500">
            {cameraOn
              ? 'Keep a neutral expression and stay within the guide frame.'
              : 'Activate the camera to receive quality feedback.'}
          </p>
        </div>
      )}
    </div>
  )
}
