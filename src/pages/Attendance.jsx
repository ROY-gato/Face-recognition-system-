import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  AlertTriangle,
  CalendarDays,
  Camera,
  CheckCircle2,
  Clock3,
  Copy,
  Download,
  History,
  Loader2,
  MapPin,
  RotateCcw,
  ScanFace,
  Search,
  UserCheck,
  UserPlus,
  UserX,
  Users,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import {
  cn,
  exportToCSV,
  formatDate,
  formatTime,
  percent,
  todayISO,
} from '../utils/helpers'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import Badge, { AttendanceStatusBadge } from '../components/ui/Badge'
import Avatar from '../components/ui/Avatar'
import Progress from '../components/ui/Progress'
import SearchInput from '../components/ui/SearchInput'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import { Select } from '../components/ui/Input'
import { EmptyState } from '../components/ui/EmptyState'
import CameraPreview from '../components/camera/CameraPreview'
import RecognitionResult from '../components/attendance/RecognitionResult'
import ManualAttendanceModal from '../components/attendance/ManualAttendanceModal'

const sortSessions = (a, b) => `${b.date}${b.start}`.localeCompare(`${a.date}${a.start}`)

const statusMeta = {
  idle: { label: 'Ready to scan', variant: 'neutral', icon: ScanFace },
  scanning: { label: 'Scanning…', variant: 'primary', icon: Loader2 },
  success: { label: 'Recognised', variant: 'success', icon: CheckCircle2 },
  unknown: { label: 'Unknown face', variant: 'danger', icon: UserX },
  'not-enrolled': { label: 'Not enrolled', variant: 'warning', icon: AlertTriangle },
  duplicate: { label: 'Duplicate check-in', variant: 'warning', icon: Copy },
  'no-face': { label: 'No face detected', variant: 'neutral', icon: ScanFace },
  multiple: { label: 'Multiple faces', variant: 'warning', icon: Users },
}

const demoStates = [
  { type: 'success', label: 'Recognised', icon: CheckCircle2 },
  { type: 'unknown', label: 'Unknown face', icon: UserX },
  { type: 'not-enrolled', label: 'Not enrolled', icon: AlertTriangle },
  { type: 'duplicate', label: 'Duplicate', icon: Copy },
  { type: 'no-face', label: 'No face', icon: ScanFace },
  { type: 'multiple', label: 'Multiple faces', icon: Users },
]

const sessionStatusVariant = { live: 'success', upcoming: 'primary', completed: 'neutral' }

function nowTime() {
  return new Date().toTimeString().slice(0, 5)
}

export default function Attendance() {
  const navigate = useNavigate()
  const {
    students,
    courses,
    sessions,
    sessionAttendance,
    updateSessionAttendance,
    markAttendance,
    toast,
  } = useApp()
  const [params] = useSearchParams()

  const paramSession = sessions.find((session) => session.id === params.get('session'))
  const paramCourseCode = paramSession?.courseCode || params.get('course')
  const liveCourse = courses.find((course) =>
    sessions.some((session) => session.courseCode === course.code && session.status === 'live'),
  )
  const initialCourse =
    courses.find((course) => course.code === paramCourseCode) || liveCourse || courses[0] || null
  const initialCourseSessions = sessions
    .filter((session) => session.courseCode === initialCourse?.code)
    .sort(sortSessions)
  const initialSession =
    paramSession ||
    initialCourseSessions.find((session) => session.status === 'live') ||
    initialCourseSessions.find((session) => session.status === 'upcoming') ||
    initialCourseSessions[0] ||
    null

  const [courseCode, setCourseCode] = useState(initialCourse?.code || '')
  const [sessionId, setSessionId] = useState(initialSession?.id || '')
  const [cameraOn, setCameraOn] = useState(false)
  const [recognition, setRecognition] = useState({ type: 'idle' })
  const [listSearch, setListSearch] = useState('')
  const [manualOpen, setManualOpen] = useState(false)
  const timerRef = useRef(null)

  const course = courses.find((item) => item.code === courseCode) || null
  const session = sessions.find((item) => item.id === sessionId) || null
  const courseSessions = useMemo(
    () => sessions.filter((item) => item.courseCode === courseCode).sort(sortSessions),
    [sessions, courseCode],
  )
  const roster = useMemo(
    () => students.filter((student) => student.courseCodes?.includes(courseCode)),
    [students, courseCode],
  )
  const sessionMap = sessionAttendance[sessionId] || {}

  const attendanceRows = useMemo(
    () =>
      roster.map((student) => ({
        ...student,
        record: sessionMap[student.id] || { status: 'Absent', source: null, timeIn: null },
      })),
    [roster, sessionMap],
  )

  const presentCount = attendanceRows.filter((row) => row.record.status !== 'Absent').length
  const absentCount = attendanceRows.length - presentCount
  const filteredRows = useMemo(() => {
    const query = listSearch.trim().toLowerCase()
    if (!query) return attendanceRows
    return attendanceRows.filter(
      (row) =>
        row.name.toLowerCase().includes(query) ||
        row.id.toLowerCase().includes(query) ||
        row.major.toLowerCase().includes(query),
    )
  }, [attendanceRows, listSearch])

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    },
    [],
  )

  const resetRecognition = () => {
    if (timerRef.current) clearTimeout(timerRef.current)
    setRecognition({ type: 'idle' })
  }

  const changeCourse = (code) => {
    setCourseCode(code)
    const next = sessions.filter((item) => item.courseCode === code).sort(sortSessions)
    const preferred =
      next.find((item) => item.status === 'live') ||
      next.find((item) => item.status === 'upcoming') ||
      next[0] ||
      null
    setSessionId(preferred?.id || '')
    resetRecognition()
    setListSearch('')
  }

  const changeSession = (id) => {
    setSessionId(id)
    resetRecognition()
  }

  const simulate = (type) => {
    if (!session || !cameraOn) return
    if (timerRef.current) clearTimeout(timerRef.current)
    setRecognition({ type: 'scanning' })

    timerRef.current = setTimeout(() => {
      if (type === 'success') {
        const presentIds = new Set(
          roster.filter((student) => sessionMap[student.id]?.status !== 'Absent').map((student) => student.id),
        )
        const absent = roster.filter((student) => !presentIds.has(student.id))
        const target = absent[0] || roster[0]
        if (!target) {
          setRecognition({ type: 'unknown' })
          return
        }
        if (presentIds.has(target.id)) {
          setRecognition({
            type: 'duplicate',
            student: target,
            existing: sessionMap[target.id],
          })
          return
        }
        setRecognition({
          type: 'success',
          student: target,
          confidence: 94 + Math.floor(Math.random() * 6),
          confirmed: false,
        })
      } else if (type === 'not-enrolled') {
        const outsider = students.find(
          (student) => !roster.some((rosterStudent) => rosterStudent.id === student.id),
        )
        setRecognition({ type: 'not-enrolled', student: outsider || null })
      } else if (type === 'duplicate') {
        const presentStudent =
          roster.find((student) => sessionMap[student.id]?.status !== 'Absent') || roster[0]
        if (!presentStudent) {
          setRecognition({ type: 'unknown' })
          return
        }
        setRecognition({
          type: 'duplicate',
          student: presentStudent,
          existing: sessionMap[presentStudent.id] || { timeIn: '09:04', source: 'Face' },
        })
      } else {
        setRecognition({ type })
      }
    }, 900)
  }

  const confirmAttendance = () => {
    if (!session || !recognition.student || !course) return
    const student = recognition.student
    const timeIn = nowTime()
    updateSessionAttendance(session.id, student.id, {
      status: 'Present',
      source: 'Face',
      timeIn,
      confidence: recognition.confidence / 100,
    })
    markAttendance({
      id: `ATT-${Date.now()}`,
      studentId: student.id,
      studentName: student.name,
      courseCode: course.code,
      courseName: course.name,
      major: student.major,
      year: student.year,
      date: todayISO(),
      timeIn,
      source: 'Face',
      status: 'Present',
      confidence: Number((recognition.confidence / 100).toFixed(2)),
    })
    setRecognition((prev) => ({ ...prev, confirmed: true }))
    toast.success(
      'Attendance recorded',
      `${student.name} marked present for ${course.code} via face recognition.`,
    )
  }

  const toggleAttendance = (student) => {
    if (!session || !course) return
    const current = sessionMap[student.id]?.status
    const isPresent = current && current !== 'Absent'
    if (isPresent) {
      updateSessionAttendance(session.id, student.id, {
        status: 'Absent',
        source: null,
        timeIn: null,
        confidence: null,
      })
      toast.info('Marked absent', `${student.name} was removed from today’s present list.`)
      return
    }
    const timeIn = nowTime()
    updateSessionAttendance(session.id, student.id, {
      status: 'Present',
      source: 'Manual',
      timeIn,
      confidence: null,
    })
    markAttendance({
      id: `ATT-${Date.now()}`,
      studentId: student.id,
      studentName: student.name,
      courseCode: course.code,
      courseName: course.name,
      major: student.major,
      year: student.year,
      date: todayISO(),
      timeIn,
      source: 'Manual',
      status: 'Present',
      confidence: null,
    })
    toast.success('Marked present', `${student.name} was checked in manually for ${course.code}.`)
  }

  const saveManual = (draft) => {
    if (!session || !course) return
    let changed = 0
    Object.entries(draft).forEach(([studentId, status]) => {
      const student = roster.find((item) => item.id === studentId)
      if (!student) return
      const previous = sessionMap[studentId]?.status || 'Absent'
      const nextStatus = status === 'Absent' ? 'Absent' : 'Present'
      if (previous === nextStatus) return
      changed += 1
      const timeIn = nextStatus === 'Absent' ? null : nowTime()
      updateSessionAttendance(session.id, studentId, {
        status: nextStatus,
        source: nextStatus === 'Absent' ? null : 'Manual',
        timeIn,
        confidence: null,
      })
      if (nextStatus !== 'Absent') {
        markAttendance({
          id: `ATT-${Date.now()}-${studentId}`,
          studentId: student.id,
          studentName: student.name,
          courseCode: course.code,
          courseName: course.name,
          major: student.major,
          year: student.year,
          date: todayISO(),
          timeIn,
          source: 'Manual',
          status: 'Present',
          confidence: null,
        })
      }
    })
    setManualOpen(false)
    if (changed > 0) {
      toast.success('Attendance saved', `${changed} attendance record${changed === 1 ? '' : 's'} updated manually.`)
    } else {
      toast.info('No changes', 'The attendance roster was already up to date.')
    }
  }

  const exportRoster = () => {
    if (!session || !course) return
    const rows = attendanceRows.map((row) => ({
      'Student ID': row.id,
      Name: row.name,
      Major: row.major,
      'Academic year': row.year,
      Status: row.record.status,
      Source: row.record.source || '—',
      'Time in': row.record.timeIn || '—',
      Confidence: row.record.confidence ? `${Math.round(row.record.confidence * 100)}%` : '—',
    }))
    const done = exportToCSV(`smartattend-${course.code}-${session.date}.csv`, rows)
    if (done) toast.success('Roster exported', `Attendance list for ${course.code} was downloaded.`)
  }

  const meta = statusMeta[recognition.type] || statusMeta.idle
  const StatusIcon = meta.icon
  const recognized =
    recognition.type === 'success' && recognition.student
      ? { name: recognition.student.name, confidence: recognition.confidence }
      : null

  const instruction = !session
    ? 'Select a scheduled session to begin'
    : recognition.type === 'scanning'
      ? 'Hold still — matching against enrolled embeddings'
      : recognition.type === 'success'
        ? 'Identity verified — confirm the attendance record'
        : 'Ask the student to look directly at the camera'

  return (
    <div>
      <PageHeader
        title="Face Recognition Attendance"
        description="Run a live recognition station for a scheduled class. Recognised students are matched against the course roster."
        breadcrumb={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'Attendance' }]}
        icon={ScanFace}
        meta={
          <>
            <Badge variant="success" dot>
              Recognition engine online
            </Badge>
            <span className="h-1 w-1 rounded-full bg-slate-300" />
            <span className="text-[11.5px] text-muted">ArcFace v2.4 · threshold 0.75</span>
          </>
        }
        actions={
          <>
            <Button variant="secondary" icon={History} onClick={() => navigate('/attendance/history')}>
              Attendance history
            </Button>
            <Button icon={UserPlus} onClick={() => setManualOpen(true)} disabled={!session || roster.length === 0}>
              Manual attendance
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="space-y-4 xl:col-span-2">
          <Card className="p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto] lg:items-end">
              <Select
                label="Course"
                value={courseCode}
                onChange={(event) => changeCourse(event.target.value)}
              >
                {courses.map((item) => (
                  <option key={item.id} value={item.code}>
                    {item.code} — {item.name}
                  </option>
                ))}
              </Select>
              <Select
                label="Scheduled session"
                value={sessionId}
                onChange={(event) => changeSession(event.target.value)}
                disabled={courseSessions.length === 0}
              >
                {courseSessions.length === 0 && <option value="">No sessions scheduled</option>}
                {courseSessions.map((item) => (
                  <option key={item.id} value={item.id}>
                    {formatDate(item.date)} · {formatTime(item.start)} · {item.room}
                  </option>
                ))}
              </Select>
              <div className="flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-3">
                <span
                  className={cn(
                    'h-1.5 w-1.5 rounded-full',
                    session?.status === 'live'
                      ? 'bg-success'
                      : session?.status === 'upcoming'
                        ? 'bg-primary-500'
                        : 'bg-slate-400',
                  )}
                />
                <span className="text-[11.5px] font-medium text-slate-600">
                  {session ? (session.status === 'live' ? 'Session live' : session.status === 'upcoming' ? 'Session scheduled' : 'Session completed') : 'No session selected'}
                </span>
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Live recognition station"
              subtitle={
                course && session
                  ? `${course.code} · ${session.topic} · ${session.room}`
                  : 'Select a course and session to begin'
              }
              action={
                <div className="flex items-center gap-2">
                  <Badge variant={meta.variant} icon={StatusIcon} className={recognition.type === 'scanning' ? '[&_svg]:animate-spin' : ''}>
                    {meta.label}
                  </Badge>
                  <Badge variant={cameraOn ? 'success' : 'neutral'} dot>
                    {cameraOn ? 'Camera on' : 'Camera off'}
                  </Badge>
                </div>
              }
            />
            <CardBody className="pt-0">
              <CameraPreview
                active={cameraOn}
                onActivate={() => {
                  setCameraOn(true)
                  setRecognition({ type: 'idle' })
                }}
                onDeactivate={() => {
                  setCameraOn(false)
                  resetRecognition()
                }}
                onActivateDisabled={!session}
                scanning={recognition.type === 'scanning'}
                statusLabel={
                  recognition.type === 'scanning'
                    ? 'Scanning for faces…'
                    : recognition.type === 'success'
                      ? 'Face matched'
                      : undefined
                }
                qualityLabel={cameraOn ? 'ArcFace · 0.75' : undefined}
                instruction={instruction}
                recognized={recognized}
              />

              <div className="mt-3.5 flex flex-wrap items-center gap-2">
                <Button
                  variant="secondary"
                  icon={cameraOn ? RotateCcw : Camera}
                  onClick={() => {
                    if (cameraOn) {
                      setCameraOn(false)
                      resetRecognition()
                    } else {
                      setCameraOn(true)
                      setRecognition({ type: 'idle' })
                    }
                  }}
                  disabled={!session || recognition.type === 'scanning'}
                >
                  {cameraOn ? 'Stop camera' : 'Activate camera'}
                </Button>
                <Button
                  icon={ScanFace}
                  onClick={() => simulate('success')}
                  disabled={!cameraOn || !session || recognition.type === 'scanning'}
                >
                  Scan face
                </Button>
                <Button
                  variant="secondary"
                  icon={UserPlus}
                  onClick={() => setManualOpen(true)}
                  disabled={!session || roster.length === 0}
                >
                  Manual attendance
                </Button>
                <span className="ml-auto hidden text-[10.5px] text-muted sm:block">
                  {roster.length} students on roster · {presentCount} present
                </span>
              </div>

              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-semibold text-slate-700">Recognition feedback simulator</p>
                    <p className="mt-0.5 text-[10px] text-muted">
                      Trigger each recognition outcome for the thesis demonstration.
                    </p>
                  </div>
                  {!cameraOn && (
                    <span className="text-[10px] font-medium text-amber-600">Activate the camera to test</span>
                  )}
                </div>
                <div className="mt-2.5 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                  {demoStates.map((state) => (
                    <button
                      key={state.type}
                      type="button"
                      onClick={() => simulate(state.type)}
                      disabled={!cameraOn || !session || recognition.type === 'scanning'}
                      className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-left text-[10.5px] font-medium text-slate-600 transition hover:border-primary-200 hover:bg-primary-50/60 hover:text-primary-700 disabled:pointer-events-none disabled:opacity-40"
                    >
                      <state.icon
                        size={13}
                        className={cn(
                          state.type === 'success'
                            ? 'text-success'
                            : state.type === 'unknown'
                              ? 'text-danger'
                              : state.type === 'no-face'
                                ? 'text-slate-400'
                                : 'text-warning',
                        )}
                      />
                      {state.label}
                    </button>
                  ))}
                </div>
              </div>
            </CardBody>
          </Card>

          <RecognitionResult
            state={recognition}
            course={course}
            session={session}
            onConfirm={confirmAttendance}
            onDismiss={resetRecognition}
            onManual={() => setManualOpen(true)}
            onRetry={() => simulate('success')}
          />
        </div>

        <div className="space-y-4 xl:col-span-1">
          <Card>
            <CardHeader
              title="Session details"
              action={
                session && (
                  <Badge variant={sessionStatusVariant[session.status]} dot>
                    {session.status === 'live' ? 'Live' : session.status === 'upcoming' ? 'Upcoming' : 'Completed'}
                  </Badge>
                )
              }
            />
            <CardBody className="pt-0">
              {session && course ? (
                <>
                  <div className="flex items-center gap-3">
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold text-white"
                      style={{ backgroundColor: course.color }}
                    >
                      {course.code.slice(0, 2)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-ink">{course.name}</p>
                      <p className="mt-0.5 text-[10.5px] text-muted">
                        {course.code} · {course.teacher}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3.5 space-y-2 rounded-lg border border-slate-200 bg-slate-50/60 p-3 text-[11px]">
                    <p className="flex items-center gap-2 text-slate-600">
                      <CalendarDays size={13} className="shrink-0 text-slate-400" />
                      {formatDate(session.date)}
                    </p>
                    <p className="flex items-center gap-2 text-slate-600">
                      <Clock3 size={13} className="shrink-0 text-slate-400" />
                      {formatTime(session.start)} – {formatTime(session.end)}
                    </p>
                    <p className="flex items-center gap-2 text-slate-600">
                      <MapPin size={13} className="shrink-0 text-slate-400" />
                      Room {session.room}
                    </p>
                  </div>
                  <div className="mt-3.5">
                    <div className="mb-1.5 flex items-center justify-between text-[10.5px]">
                      <span className="text-muted">Attendance progress</span>
                      <span className="font-semibold text-slate-700">
                        {presentCount}/{roster.length} · {percent(presentCount, roster.length)}%
                      </span>
                    </div>
                    <Progress value={percent(presentCount, roster.length)} tone="success" size="sm" />
                    <div className="mt-2 flex items-center justify-between text-[10px] text-muted">
                      <span>{presentCount} present</span>
                      <span>{absentCount} absent</span>
                    </div>
                  </div>
                </>
              ) : (
                <p className="py-4 text-center text-[12px] text-muted">No session selected.</p>
              )}
            </CardBody>
          </Card>

          <Card className="flex flex-col">
            <CardHeader
              title="Session attendance"
              subtitle={`${presentCount} present · ${absentCount} absent`}
              action={<Badge variant="neutral">{roster.length} roster</Badge>}
            />
            <div className="px-5 pb-3 sm:px-6">
              <SearchInput
                value={listSearch}
                onChange={setListSearch}
                placeholder="Search student…"
                className="h-9"
              />
            </div>
            <div className="scrollbar-thin max-h-[430px] overflow-y-auto border-y border-slate-100">
              {filteredRows.map((row) => {
                const isPresent = row.record.status !== 'Absent'
                return (
                  <div
                    key={row.id}
                    className="flex items-center gap-2.5 border-b border-slate-100 px-5 py-2.5 last:border-b-0 sm:px-6"
                  >
                    <Avatar name={row.name} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11.5px] font-semibold text-ink">{row.name}</p>
                      <p className="mt-0.5 truncate text-[9.5px] text-muted">
                        {row.id} · {row.year}
                      </p>
                      {isPresent && (
                        <p className="mt-0.5 flex items-center gap-1 text-[9px] text-slate-400">
                          {row.record.source === 'Face' ? <ScanFace size={9} /> : <UserCheck size={9} />}
                          {row.record.source || 'Manual'}
                          {row.record.timeIn ? ` · ${formatTime(row.record.timeIn)}` : ''}
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <AttendanceStatusBadge status={row.record.status} />
                      <button
                        type="button"
                        onClick={() => toggleAttendance(row)}
                        className={cn(
                          'flex h-7 w-7 items-center justify-center rounded-md border transition',
                          isPresent
                            ? 'border-slate-200 text-slate-400 hover:border-red-200 hover:bg-red-50 hover:text-danger'
                            : 'border-slate-200 text-slate-400 hover:border-green-200 hover:bg-green-50 hover:text-success',
                        )}
                        title={isPresent ? 'Mark absent' : 'Mark present'}
                        aria-label={isPresent ? `Mark ${row.name} absent` : `Mark ${row.name} present`}
                      >
                        {isPresent ? <UserX size={13} /> : <UserCheck size={13} />}
                      </button>
                    </div>
                  </div>
                )
              })}
              {filteredRows.length === 0 && (
                <EmptyState
                  icon={roster.length === 0 ? Users : Search}
                  title={roster.length === 0 ? 'No students on this roster' : 'No matching students'}
                  description={
                    roster.length === 0
                      ? 'Assign students to this course to start recording attendance.'
                      : 'Try a different name or student ID.'
                  }
                  className="py-8"
                />
              )}
            </div>
            <div className="flex items-center justify-between gap-2 px-5 py-3 sm:px-6">
              <Button
                variant="secondary"
                size="sm"
                icon={Download}
                onClick={exportRoster}
                disabled={!session || roster.length === 0}
              >
                Export list
              </Button>
              <Button
                variant="ghost"
                size="sm"
                icon={UserPlus}
                onClick={() => setManualOpen(true)}
                disabled={!session || roster.length === 0}
              >
                Manual entry
              </Button>
            </div>
          </Card>
        </div>
      </div>

      <ManualAttendanceModal
        open={manualOpen}
        onClose={() => setManualOpen(false)}
        roster={roster}
        attendanceMap={sessionMap}
        onSave={saveManual}
        course={course}
        session={session}
      />
    </div>
  )
}
