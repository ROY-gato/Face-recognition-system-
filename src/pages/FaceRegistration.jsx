import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  AlertCircle,
  BookOpen,
  Camera,
  CheckCircle2,
  ChevronRight,
  Info,
  Loader2,
  RotateCcw,
  ScanFace,
  ScanLine,
  ShieldCheck,
  Sparkles,
  UserRound,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { cn, formatDate, todayISO } from '../utils/helpers'
import PageHeader from '../components/ui/PageHeader'
import SearchInput from '../components/ui/SearchInput'
import Button from '../components/ui/Button'
import Badge, { FaceStatusBadge } from '../components/ui/Badge'
import Avatar from '../components/ui/Avatar'
import Progress from '../components/ui/Progress'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import Modal from '../components/ui/Modal'
import CameraPreview from '../components/camera/CameraPreview'
import CapturePlan from '../components/face/CapturePlan'
import QualityFeedback from '../components/face/QualityFeedback'

const CAPTURE_PLAN = [
  { label: 'Front · neutral', group: 'Front' },
  { label: 'Front · smile', group: 'Front' },
  { label: 'Left · 20°', group: 'Left' },
  { label: 'Left · 35°', group: 'Left' },
  { label: 'Right · 20°', group: 'Right' },
  { label: 'Right · 35°', group: 'Right' },
  { label: 'Front · slight up', group: 'Front' },
  { label: 'Front · slight down', group: 'Front' },
  { label: 'Left · 45°', group: 'Left' },
  { label: 'Right · 45°', group: 'Right' },
]

const DEFAULT_QUALITY = [
  { label: 'Lighting', value: 94 },
  { label: 'Sharpness', value: 92 },
  { label: 'Face position', value: 96 },
  { label: 'Face size', value: 90 },
]

const REJECTION_REASONS = [
  'Motion blur detected — hold still for a moment.',
  'Face is partially outside the guide frame.',
  'Lighting is too dim for a reliable embedding.',
  'Face size is too small — move closer to the camera.',
]

function buildCaptures() {
  return CAPTURE_PLAN.map((item, index) => ({
    id: `cap-${index + 1}`,
    ...item,
    status: 'pending',
    quality: null,
  }))
}

function averageQuality(metrics) {
  return Math.round(metrics.reduce((sum, metric) => sum + metric.value, 0) / metrics.length)
}

export default function FaceRegistration() {
  const navigate = useNavigate()
  const { students, updateStudent, toast } = useApp()
  const [params] = useSearchParams()
  const queryStudent = params.get('student')
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState(
    queryStudent && students.some((student) => student.id === queryStudent) ? queryStudent : '',
  )
  const [cameraOn, setCameraOn] = useState(false)
  const [captures, setCaptures] = useState(buildCaptures)
  const [capturingIndex, setCapturingIndex] = useState(null)
  const [quality, setQuality] = useState(DEFAULT_QUALITY)
  const [message, setMessage] = useState(null)
  const [rejection, setRejection] = useState(null)
  const [completed, setCompleted] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [guideOpen, setGuideOpen] = useState(false)
  const timerRef = useRef(null)

  const selected = students.find((student) => student.id === selectedId) || null
  const accepted = captures.filter((capture) => capture.status === 'accepted').length
  const allAccepted = accepted === captures.length
  const overall = averageQuality(quality)
  const nextCapture = captures.find((capture) => capture.status === 'pending' || capture.status === 'rejected')

  const filteredStudents = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return students
    return students.filter(
      (student) =>
        student.name.toLowerCase().includes(query) ||
        student.id.toLowerCase().includes(query) ||
        student.major.toLowerCase().includes(query),
    )
  }, [students, search])

  const groupCounts = useMemo(
    () =>
      ['Front', 'Left', 'Right'].map((group) => ({
        group,
        done: captures.filter((capture) => capture.group === group && capture.status === 'accepted').length,
        total: captures.filter((capture) => capture.group === group).length,
      })),
    [captures],
  )

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    },
    [],
  )

  useEffect(() => {
    if (accepted === captures.length && selected) {
      setMessage({ type: 'success', text: 'All 10 samples accepted. You can now generate the facial embeddings.' })
    }
  }, [accepted, captures.length, selected])

  const resetSession = () => {
    if (timerRef.current) clearTimeout(timerRef.current)
    setCaptures(buildCaptures())
    setCapturingIndex(null)
    setQuality(DEFAULT_QUALITY)
    setMessage(null)
    setRejection(null)
    setCompleted(false)
  }

  const selectStudent = (id) => {
    setSelectedId(id)
    setCameraOn(false)
    resetSession()
  }

  const activateCamera = () => {
    if (!selected) return
    setCameraOn(true)
    setQuality(DEFAULT_QUALITY)
    setMessage({ type: 'info', text: 'Camera active. Align your face with the guide and capture the first sample.' })
    setRejection(null)
  }

  const stopCamera = () => {
    setCameraOn(false)
    setMessage({ type: 'info', text: 'Camera stopped. Captures are kept until you reset the session.' })
  }

  const handleCapture = () => {
    if (!selected || !cameraOn || capturingIndex !== null || allAccepted) return
    const index = captures.findIndex(
      (capture) => capture.status === 'pending' || capture.status === 'rejected',
    )
    if (index < 0) return

    setCaptures((prev) =>
      prev.map((capture, captureIndex) =>
        captureIndex === index ? { ...capture, status: 'capturing' } : capture,
      ),
    )
    setCapturingIndex(index)
    setMessage(null)
    setRejection(null)

    timerRef.current = setTimeout(() => {
      const acceptedCapture = Math.random() > 0.13
      const base = acceptedCapture ? 89 : 68
      const metrics = [
        { label: 'Lighting', value: Math.min(99, base + Math.round(Math.random() * 8)) },
        { label: 'Sharpness', value: Math.min(99, base + Math.round(Math.random() * 9) - 2) },
        { label: 'Face position', value: Math.min(99, base + Math.round(Math.random() * 9)) },
        { label: 'Face size', value: Math.min(99, base + Math.round(Math.random() * 7) - 1) },
      ]
      const overallScore = averageQuality(metrics)
      const reason = REJECTION_REASONS[Math.floor(Math.random() * REJECTION_REASONS.length)]

      setQuality(metrics)
      setCaptures((prev) =>
        prev.map((capture, captureIndex) =>
          captureIndex === index
            ? {
                ...capture,
                status: acceptedCapture ? 'accepted' : 'rejected',
                quality: overallScore,
                reason: acceptedCapture ? null : reason,
              }
            : capture,
        ),
      )
      setCapturingIndex(null)

      if (acceptedCapture) {
        setMessage({
          type: 'success',
          text: `Sample ${index + 1} accepted with ${overallScore}% quality. ${nextCapture ? '' : ''}`.trim(),
        })
        setRejection(null)
      } else {
        setMessage({
          type: 'error',
          text: `Sample ${index + 1} was rejected. Adjust your position and retake this angle.`,
        })
        setRejection(reason)
      }
    }, 950)
  }

  const completeRegistration = () => {
    if (!selected) return
    updateStudent(selected.id, {
      faceStatus: 'registered',
      faceRegisteredOn: todayISO(),
    })
    setCameraOn(false)
    setCompleted(true)
    setConfirmOpen(false)
    setMessage(null)
    toast.success(
      'Face registration complete',
      `${selected.name} now has 10 encrypted embeddings. Raw images were discarded.`,
    )
  }

  return (
    <div>
      <PageHeader
        title="Face Registration"
        description="Enrol a student’s face with guided multi-angle captures. Only encrypted embeddings are retained — never raw photographs."
        breadcrumb={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'Face Registration' }]}
        icon={ScanFace}
        actions={
          <Button variant="secondary" icon={BookOpen} onClick={() => setGuideOpen(true)}>
            Registration guide
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* left column */}
        <div className="space-y-4 xl:col-span-4">
          <Card>
            <CardHeader
              title="1. Select student"
              subtitle="Choose a student to enrol or re-enrol"
              action={<Badge variant="neutral">{students.length}</Badge>}
            />
            <CardBody className="pt-0">
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder="Search name, ID or major…"
                className="mb-2.5"
              />
              <div className="scrollbar-thin -mr-1 max-h-[278px] space-y-1 overflow-y-auto pr-1">
                {filteredStudents.map((student) => {
                  const active = student.id === selectedId
                  return (
                    <button
                      key={student.id}
                      type="button"
                      onClick={() => selectStudent(student.id)}
                      className={cn(
                        'flex w-full items-center gap-2.5 rounded-lg border px-2.5 py-2 text-left transition',
                        active
                          ? 'border-primary-200 bg-primary-50/70'
                          : 'border-transparent hover:border-slate-200 hover:bg-slate-50',
                      )}
                    >
                      <Avatar name={student.name} size="sm" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[12px] font-semibold text-ink">{student.name}</span>
                        <span className="mt-0.5 block truncate text-[10px] text-muted">
                          {student.id} · {student.major}
                        </span>
                      </span>
                      <span
                        className={cn(
                          'h-1.5 w-1.5 shrink-0 rounded-full',
                          student.faceStatus === 'registered'
                            ? 'bg-success'
                            : student.faceStatus === 'pending'
                              ? 'bg-warning'
                              : 'bg-slate-300',
                        )}
                        title={`Face ${student.faceStatus}`}
                      />
                    </button>
                  )
                })}
                {filteredStudents.length === 0 && (
                  <p className="px-2 py-6 text-center text-[12px] text-muted">No students match your search.</p>
                )}
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Student information" icon={UserRound} />
            <CardBody className="pt-0">
              {selected ? (
                <>
                  <div className="flex items-start gap-3">
                    <Avatar name={selected.name} size="lg" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-semibold text-ink">{selected.name}</p>
                      <p className="mt-0.5 text-[11px] text-muted">{selected.id}</p>
                      <div className="mt-1.5">
                        <FaceStatusBadge status={selected.faceStatus} />
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-3 rounded-lg border border-slate-200 bg-slate-50/60 p-3">
                    <div>
                      <p className="text-[9.5px] font-medium uppercase tracking-wider text-slate-400">Major</p>
                      <p className="mt-0.5 text-[11.5px] font-medium text-slate-700">{selected.major}</p>
                    </div>
                    <div>
                      <p className="text-[9.5px] font-medium uppercase tracking-wider text-slate-400">Academic year</p>
                      <p className="mt-0.5 text-[11.5px] font-medium text-slate-700">{selected.year}</p>
                    </div>
                    <div>
                      <p className="text-[9.5px] font-medium uppercase tracking-wider text-slate-400">Department</p>
                      <p className="mt-0.5 text-[11.5px] font-medium text-slate-700">{selected.department}</p>
                    </div>
                    <div>
                      <p className="text-[9.5px] font-medium uppercase tracking-wider text-slate-400">Enrolled</p>
                      <p className="mt-0.5 text-[11.5px] font-medium text-slate-700">{formatDate(selected.enrolledOn)}</p>
                    </div>
                  </div>
                  {selected.faceStatus === 'registered' && (
                    <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-100 bg-amber-50/60 px-3 py-2.5">
                      <Info size={13} className="mt-0.5 shrink-0 text-warning" />
                      <p className="text-[10.5px] leading-relaxed text-amber-800">
                        This student already has face data. Completing this session replaces the existing 10
                        embeddings.
                      </p>
                    </div>
                  )}
                </>
              ) : (
                <div className="flex flex-col items-center py-6 text-center">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 text-slate-400">
                    <UserRound size={18} />
                  </span>
                  <p className="mt-2.5 text-[12px] font-medium text-slate-600">No student selected</p>
                  <p className="mt-1 max-w-[220px] text-[10.5px] leading-relaxed text-muted">
                    Select a student from the list to view their profile and begin registration.
                  </p>
                </div>
              )}
            </CardBody>
          </Card>

          <div className="card card-pad">
            <div className="flex items-center gap-2">
              <ShieldCheck size={15} className="text-primary-600" />
              <p className="text-[12px] font-semibold text-ink">Privacy by design</p>
            </div>
            <ul className="mt-2.5 space-y-1.5 text-[10.5px] leading-relaxed text-muted">
              <li className="flex gap-1.5">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-primary-400" />
                Raw frames are processed in memory and immediately discarded.
              </li>
              <li className="flex gap-1.5">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-primary-400" />
                Only 10 encrypted 512-d embeddings are stored per student.
              </li>
              <li className="flex gap-1.5">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-primary-400" />
                Embeddings can be revoked from the student profile at any time.
              </li>
            </ul>
          </div>
        </div>

        {/* right column */}
        <div className="space-y-4 xl:col-span-8">
          <Card className="overflow-hidden">
            <CardHeader
              title="2. Capture face samples"
              subtitle={
                selected
                  ? `Capturing for ${selected.name} · ${selected.id}`
                  : 'Select a student to enable the capture studio'
              }
              action={
                <div className="flex items-center gap-2">
                  <Badge variant={cameraOn ? 'success' : 'neutral'} dot>
                    {cameraOn ? 'Camera live' : 'Camera off'}
                  </Badge>
                  <Badge variant="primary">
                    {accepted}/{captures.length}
                  </Badge>
                </div>
              }
            />
            <CardBody className="pt-0">
              <CameraPreview
                active={cameraOn}
                onActivate={activateCamera}
                onDeactivate={stopCamera}
                onActivateDisabled={!selected}
                scanning={capturingIndex !== null}
                statusLabel={capturingIndex !== null ? 'Capturing sample…' : undefined}
                qualityLabel={cameraOn ? `Quality ${overall}%` : undefined}
                instruction={
                  capturingIndex !== null
                    ? 'Hold still — analysing image quality and generating embeddings'
                    : nextCapture
                      ? `Next angle: ${nextCapture.label} · sample ${accepted + 1} of ${captures.length}`
                      : 'All samples captured — review the sequence below'
                }
              >
                {cameraOn && (
                  <div className="absolute left-3 top-12 z-20 flex flex-col gap-1.5">
                    {groupCounts.map((group) => (
                      <span
                        key={group.group}
                        className="rounded-md border border-white/10 bg-black/35 px-2 py-1 text-[9.5px] font-medium text-slate-300 backdrop-blur-sm"
                      >
                        {group.group} · {group.done}/{group.total}
                      </span>
                    ))}
                  </div>
                )}
              </CameraPreview>

              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant="secondary"
                    icon={Camera}
                    onClick={cameraOn ? stopCamera : activateCamera}
                    disabled={!selected || capturingIndex !== null}
                  >
                    {cameraOn ? 'Stop camera' : 'Activate camera'}
                  </Button>
                  <Button
                    icon={completed || allAccepted ? CheckCircle2 : Camera}
                    onClick={handleCapture}
                    disabled={!cameraOn || capturingIndex !== null || allAccepted}
                    loading={capturingIndex !== null}
                  >
                    {capturingIndex !== null
                      ? 'Capturing…'
                      : allAccepted
                        ? 'All samples captured'
                        : nextCapture?.status === 'rejected'
                          ? 'Retake image'
                          : 'Capture image'}
                  </Button>
                  <Button
                    variant="ghost"
                    icon={RotateCcw}
                    onClick={resetSession}
                    disabled={accepted === 0 && !message && !completed}
                  >
                    Reset
                  </Button>
                </div>
                <div className="flex items-center gap-2 text-[10.5px] text-muted">
                  <ScanLine size={13} className="text-primary-500" />
                  {selected
                    ? `${accepted} accepted · ${captures.length - accepted} remaining`
                    : 'No student selected'}
                </div>
              </div>

              {message && (
                <div
                  className={cn(
                    'mt-3 flex items-start gap-2 rounded-lg border px-3 py-2.5',
                    message.type === 'success'
                      ? 'border-green-100 bg-green-50/60'
                      : message.type === 'error'
                        ? 'border-red-100 bg-red-50/60'
                        : 'border-primary-100 bg-primary-50/60',
                  )}
                >
                  {message.type === 'success' ? (
                    <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-success" />
                  ) : message.type === 'error' ? (
                    <AlertCircle size={14} className="mt-0.5 shrink-0 text-danger" />
                  ) : (
                    <Info size={14} className="mt-0.5 shrink-0 text-primary-600" />
                  )}
                  <p
                    className={cn(
                      'text-[11px] leading-relaxed',
                      message.type === 'success'
                        ? 'text-green-800'
                        : message.type === 'error'
                          ? 'text-red-700'
                          : 'text-primary-800',
                    )}
                  >
                    {message.text}
                  </p>
                </div>
              )}
            </CardBody>
          </Card>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Card className="card-pad">
              <CapturePlan captures={captures} accepted={accepted} onRetake={handleCapture} />
            </Card>
            <Card className="card-pad">
              <QualityFeedback
                metrics={quality}
                overall={overall}
                cameraOn={cameraOn}
                rejection={rejection}
              />
            </Card>
          </div>

          {(allAccepted || completed) && (
            <Card
              className={cn(
                'card-pad border',
                completed ? 'border-green-200 bg-green-50/40' : 'border-primary-200 bg-primary-50/40',
              )}
            >
              <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <span
                    className={cn(
                      'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                      completed ? 'bg-green-100 text-success' : 'bg-primary-100 text-primary-700',
                    )}
                  >
                    {completed ? <CheckCircle2 size={20} /> : <Sparkles size={20} />}
                  </span>
                  <div>
                    <p className="text-[13px] font-semibold text-ink">
                      {completed ? 'Registration complete' : 'All 10 samples accepted'}
                    </p>
                    <p className="mt-0.5 max-w-xl text-[11px] leading-relaxed text-muted">
                      {completed
                        ? `${selected?.name} can now be recognised at attendance stations. Raw images were discarded after processing.`
                        : 'Generate the facial embeddings to finish enrolment. Only the embeddings are saved.'}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 gap-2">
                  {completed ? (
                    <>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          setCameraOn(false)
                          setSelectedId('')
                          resetSession()
                        }}
                      >
                        Register another
                      </Button>
                      <Button size="sm" icon={ChevronRight} onClick={() => navigate('/attendance')}>
                        Take attendance
                      </Button>
                    </>
                  ) : (
                    <Button icon={Sparkles} onClick={() => setConfirmOpen(true)}>
                      Complete registration
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Save facial embeddings?"
        description={selected ? `${selected.name} · ${selected.id}` : ''}
        icon={ScanFace}
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmOpen(false)}>
              Cancel
            </Button>
            <Button icon={Sparkles} onClick={completeRegistration}>
              Save embeddings
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">Accepted samples</p>
                <p className="mt-1 text-[16px] font-bold text-ink">{accepted} / 10</p>
              </div>
              <div>
                <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">Average quality</p>
                <p className="mt-1 text-[16px] font-bold text-ink">{overall}%</p>
              </div>
              <div>
                <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">Embedding model</p>
                <p className="mt-1 text-[12px] font-semibold text-slate-700">ArcFace v2.4</p>
              </div>
              <div>
                <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">Vector size</p>
                <p className="mt-1 text-[12px] font-semibold text-slate-700">512 dimensions</p>
              </div>
            </div>
            <div className="mt-3">
              <div className="mb-1 flex justify-between text-[10px] text-muted">
                <span>Capture quality</span>
                <span>{overall}%</span>
              </div>
              <Progress value={overall} tone="success" size="xs" />
            </div>
          </div>
          <div className="flex items-start gap-2 rounded-lg bg-primary-50/60 px-3 py-2.5 text-[11px] leading-relaxed text-primary-800/80">
            <ShieldCheck size={14} className="mt-0.5 shrink-0 text-primary-600" />
            The 10 captures are converted into encrypted embeddings. Raw images are not stored on the server or in the
            database.
          </div>
          {selected?.faceStatus === 'registered' && (
            <div className="flex items-start gap-2 rounded-lg border border-amber-100 bg-amber-50/60 px-3 py-2.5 text-[11px] leading-relaxed text-amber-800">
              <AlertCircle size={14} className="mt-0.5 shrink-0 text-warning" />
              Existing embeddings for this student will be replaced.
            </div>
          )}
        </div>
      </Modal>

      <Modal
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        title="Face registration guide"
        description="A quick checklist for a reliable enrolment session."
        icon={BookOpen}
        size="md"
        footer={<Button onClick={() => setGuideOpen(false)}>Got it</Button>}
      >
        <ol className="space-y-3">
          {[
            'Choose the correct student and verify their ID and major before capturing.',
            'Use even, front-facing lighting. Avoid strong backlight or deep shadows.',
            'Ask the student to remove caps, masks and tinted glasses where possible.',
            'Capture all 10 samples — front, left and right angles are required.',
            'Retake any rejected sample until every angle is accepted.',
            'Complete registration to generate and store the facial embeddings.',
          ].map((step, index) => (
            <li key={step} className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-50 text-[10px] font-bold text-primary-700">
                {index + 1}
              </span>
              <p className="pt-0.5 text-[12px] leading-relaxed text-slate-600">{step}</p>
            </li>
          ))}
        </ol>
      </Modal>
    </div>
  )
}
