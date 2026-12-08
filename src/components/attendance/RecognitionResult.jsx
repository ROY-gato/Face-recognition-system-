import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Loader2,
  ScanFace,
  ShieldCheck,
  UserPlus,
  UserX,
  Users,
  X,
} from 'lucide-react'
import { cn, formatTime } from '../../utils/helpers'
import Avatar from '../ui/Avatar'
import Badge from '../ui/Badge'
import Button from '../ui/Button'
import Progress from '../ui/Progress'
import { Card } from '../ui/Card'

const stateConfig = {
  unknown: {
    icon: UserX,
    tone: 'danger',
    title: 'Unknown face',
    description:
      'No enrolled embedding matched this face above the 0.75 similarity threshold. Ask the student to register their face or record attendance manually.',
  },
  'not-enrolled': {
    icon: AlertTriangle,
    tone: 'warning',
    title: 'Student not enrolled in this course',
    description:
      'This student is registered in the system but is not on the roster for the selected course. Attendance cannot be recorded for this session.',
  },
  duplicate: {
    icon: Copy,
    tone: 'warning',
    title: 'Duplicate check-in',
    description: 'Attendance has already been recorded for this student in this session.',
  },
  'no-face': {
    icon: ScanFace,
    tone: 'neutral',
    title: 'No face detected',
    description: 'The camera could not find a face in the frame. Ask the student to move closer and face the camera.',
  },
  multiple: {
    icon: Users,
    tone: 'warning',
    title: 'Multiple faces detected',
    description: 'More than one face is visible. Only one student should be inside the recognition frame at a time.',
  },
}

const toneClasses = {
  danger: 'border-red-200 bg-red-50/40',
  warning: 'border-amber-200 bg-amber-50/40',
  neutral: 'border-slate-200 bg-slate-50/60',
  success: 'border-green-200 bg-green-50/40',
}

const iconClasses = {
  danger: 'bg-red-100 text-danger',
  warning: 'bg-amber-100 text-warning',
  neutral: 'bg-slate-200 text-slate-500',
  success: 'bg-green-100 text-success',
}

export default function RecognitionResult({ state, course, session, onConfirm, onDismiss, onManual, onRetry }) {
  if (state.type === 'idle') {
    return (
      <Card className="card-pad">
        <div className="flex flex-col items-center py-6 text-center">
          <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
            <span className="absolute inset-0 animate-pulse-ring rounded-2xl border border-primary-300" />
            <ScanFace size={25} strokeWidth={1.8} />
          </span>
          <h3 className="mt-3.5 text-[14px] font-semibold text-ink">Waiting for a face</h3>
          <p className="mt-1 max-w-sm text-[12px] leading-relaxed text-muted">
            Activate the camera and ask the student to look directly into the frame. Recognised students will appear
            here for confirmation.
          </p>
          <div className="mt-4 flex items-center gap-2">
            <Badge variant="outline" icon={ShieldCheck}>
              Liveness enabled
            </Badge>
            <Badge variant="outline">Threshold 0.75</Badge>
          </div>
        </div>
      </Card>
    )
  }

  if (state.type === 'scanning') {
    return (
      <Card className="card-pad">
        <div className="flex flex-col items-center py-8 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
            <Loader2 size={26} className="animate-spin" />
          </span>
          <h3 className="mt-3.5 text-[14px] font-semibold text-ink">Matching identity…</h3>
          <p className="mt-1 text-[12px] text-muted">
            Comparing the live embedding against enrolled students in {course?.code || 'this course'}.
          </p>
          <div className="mt-4 w-full max-w-xs">
            <Progress value={64} size="xs" className="animate-pulse" />
          </div>
        </div>
      </Card>
    )
  }

  if (state.type === 'success' && state.student) {
    const student = state.student
    return (
      <Card className={cn('overflow-hidden border', state.confirmed ? 'border-green-200' : 'border-primary-200')}>
        <div
          className={cn(
            'flex items-center justify-between gap-3 border-b px-5 py-3',
            state.confirmed ? 'border-green-100 bg-green-50/60' : 'border-primary-100 bg-primary-50/50',
          )}
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 size={16} className={state.confirmed ? 'text-success' : 'text-primary-600'} />
            <p className={cn('text-[12.5px] font-semibold', state.confirmed ? 'text-green-800' : 'text-primary-800')}>
              {state.confirmed ? 'Attendance confirmed' : 'Identity verified — confirm attendance'}
            </p>
          </div>
          <Badge variant="success" dot>
            {state.confidence}% match
          </Badge>
        </div>

        <div className="p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <Avatar name={student.name} size="xl" />
            <div className="min-w-0 flex-1">
              <h3 className="text-[16px] font-semibold tracking-[-0.01em] text-ink">{student.name}</h3>
              <p className="mt-0.5 text-[12px] text-muted">
                {student.id} · {student.major}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <Badge variant="outline">{student.year}</Badge>
                <Badge variant="success" icon={ShieldCheck}>
                  Enrolled in {course?.code}
                </Badge>
                <Badge variant="outline">Liveness passed</Badge>
              </div>
            </div>
            <div className="shrink-0 text-left sm:text-right">
              <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">Detected at</p>
              <p className="mt-1 text-[13px] font-semibold text-slate-700">
                {session ? `${formatTime(session.start)} – ${formatTime(session.end)}` : '—'}
              </p>
              <p className="mt-0.5 text-[10.5px] text-muted">{session?.room}</p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-slate-200 bg-slate-50/60 px-3 py-2.5">
              <p className="text-[9.5px] font-medium uppercase tracking-wider text-slate-400">Match confidence</p>
              <p className="mt-1 text-[14px] font-bold text-ink">{state.confidence}%</p>
              <div className="mt-1.5">
                <Progress value={state.confidence} tone="success" size="xs" />
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/60 px-3 py-2.5">
              <p className="text-[9.5px] font-medium uppercase tracking-wider text-slate-400">Academic year</p>
              <p className="mt-1 text-[12px] font-semibold text-slate-700">{student.year}</p>
              <p className="mt-0.5 text-[10px] text-muted">{student.department}</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/60 px-3 py-2.5">
              <p className="text-[9.5px] font-medium uppercase tracking-wider text-slate-400">Attendance source</p>
              <p className="mt-1 text-[12px] font-semibold text-slate-700">Face recognition</p>
              <p className="mt-0.5 text-[10px] text-muted">ArcFace · 512-d</p>
            </div>
          </div>

          {state.confirmed ? (
            <div className="mt-4 flex items-center gap-2 rounded-lg border border-green-100 bg-green-50/60 px-3 py-2.5">
              <CheckCircle2 size={14} className="shrink-0 text-success" />
              <p className="text-[11px] leading-relaxed text-green-800">
                {student.name} is marked <span className="font-semibold">present</span> for {course?.code}. The
                attendance record has been added to the session log.
              </p>
            </div>
          ) : (
            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <Button icon={CheckCircle2} onClick={onConfirm} className="sm:flex-1">
                Confirm attendance
              </Button>
              <Button variant="secondary" onClick={onDismiss}>
                Dismiss
              </Button>
              <Button variant="ghost" onClick={onManual}>
                Manual entry
              </Button>
            </div>
          )}
        </div>
      </Card>
    )
  }

  if (state.type === 'not-enrolled' && state.student) {
    return (
      <Card className="overflow-hidden border border-amber-200">
        <div className="flex items-center gap-2 border-b border-amber-100 bg-amber-50/60 px-5 py-3">
          <AlertTriangle size={16} className="text-warning" />
          <p className="text-[12.5px] font-semibold text-amber-800">Not enrolled in {course?.code}</p>
        </div>
        <div className="p-5">
          <div className="flex items-center gap-3">
            <Avatar name={state.student.name} size="lg" />
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-semibold text-ink">{state.student.name}</p>
              <p className="mt-0.5 text-[11.5px] text-muted">
                {state.student.id} · {state.student.major} · {state.student.year}
              </p>
            </div>
            <Badge variant="warning">Not on roster</Badge>
          </div>
          <p className="mt-3 text-[11.5px] leading-relaxed text-slate-600">
            This student is recognised in the system but is not enrolled in {course?.code}. Verify the course selection
            or ask the student to contact the registrar.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="secondary" onClick={onRetry} icon={ScanFace}>
              Scan again
            </Button>
            <Button variant="ghost" onClick={onDismiss}>
              Dismiss
            </Button>
          </div>
        </div>
      </Card>
    )
  }

  if (state.type === 'duplicate' && state.student) {
    return (
      <Card className="overflow-hidden border border-amber-200">
        <div className="flex items-center gap-2 border-b border-amber-100 bg-amber-50/60 px-5 py-3">
          <Copy size={16} className="text-warning" />
          <p className="text-[12.5px] font-semibold text-amber-800">Already checked in</p>
        </div>
        <div className="p-5">
          <div className="flex items-center gap-3">
            <Avatar name={state.student.name} size="lg" />
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-semibold text-ink">{state.student.name}</p>
              <p className="mt-0.5 text-[11.5px] text-muted">
                {state.student.id} · {state.student.major}
              </p>
            </div>
            <Badge variant="warning">Duplicate</Badge>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3 rounded-lg border border-slate-200 bg-slate-50/60 p-3">
            <div>
              <p className="text-[9.5px] font-medium uppercase tracking-wider text-slate-400">First check-in</p>
              <p className="mt-1 text-[12px] font-semibold text-slate-700">
                {state.existing?.timeIn ? formatTime(state.existing.timeIn) : 'Earlier today'}
              </p>
            </div>
            <div>
              <p className="text-[9.5px] font-medium uppercase tracking-wider text-slate-400">Source</p>
              <p className="mt-1 text-[12px] font-semibold text-slate-700">{state.existing?.source || 'Face'}</p>
            </div>
          </div>
          <p className="mt-3 text-[11.5px] leading-relaxed text-slate-600">
            Duplicate check-ins are blocked to keep attendance accurate. The existing record has not been changed.
          </p>
          <div className="mt-4 flex gap-2">
            <Button variant="secondary" onClick={onDismiss}>
              Dismiss
            </Button>
          </div>
        </div>
      </Card>
    )
  }

  const config = stateConfig[state.type]
  if (!config) return null
  const Icon = config.icon

  return (
    <Card className={cn('overflow-hidden border', toneClasses[config.tone])}>
      <div className="p-5">
        <div className="flex items-start gap-3">
          <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', iconClasses[config.tone])}>
            <Icon size={19} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[14px] font-semibold text-ink">{config.title}</h3>
              <Badge variant={config.tone === 'danger' ? 'danger' : config.tone === 'warning' ? 'warning' : 'neutral'}>
                Recognition feedback
              </Badge>
            </div>
            <p className="mt-1 text-[11.5px] leading-relaxed text-slate-600">{config.description}</p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {state.type !== 'no-face' && state.type !== 'multiple' && (
            <Button variant="secondary" size="sm" icon={ScanFace} onClick={onRetry}>
              Try again
            </Button>
          )}
          <Button variant="secondary" size="sm" icon={UserPlus} onClick={onManual}>
            Manual attendance
          </Button>
          <Button variant="ghost" size="sm" icon={X} onClick={onDismiss}>
            Dismiss
          </Button>
        </div>
      </div>
    </Card>
  )
}
