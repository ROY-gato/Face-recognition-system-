import { useNavigate } from 'react-router-dom'
import { CalendarDays, Clock3, GraduationCap, MapPin, Pencil, UserCheck, Users } from 'lucide-react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import Badge from '../ui/Badge'
import Avatar from '../ui/Avatar'
import Progress from '../ui/Progress'
import { useApp } from '../../context/AppContext'
import { formatDate, formatTime, percent } from '../../utils/helpers'

export default function CourseDetailsModal({ open, onClose, course, onEdit }) {
  const navigate = useNavigate()
  const { students, sessions } = useApp()
  if (!course) return null

  const roster = students.filter((student) => student.courseCodes?.includes(course.code))
  const courseSessions = sessions
    .filter((session) => session.courseCode === course.code)
    .sort((a, b) => `${b.date}${b.start}`.localeCompare(`${a.date}${a.start}`))
  const upcoming = courseSessions.filter((session) => session.status !== 'completed')

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Course details"
      description="Course offering, teaching assignment and enrolment summary."
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
          <Button variant="secondary" icon={Pencil} onClick={() => onEdit(course)}>
            Edit course
          </Button>
          <Button
            icon={UserCheck}
            onClick={() => navigate(`/attendance?course=${encodeURIComponent(course.code)}`)}
          >
            Take attendance
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <span
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl text-[15px] font-bold text-white shadow-sm"
          style={{ backgroundColor: course.color }}
        >
          {course.code.slice(0, 2)}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-semibold tracking-[-0.01em] text-ink">{course.name}</h3>
            <Badge variant="outline">{course.code}</Badge>
          </div>
          <p className="mt-0.5 text-[12.5px] text-muted">
            {course.department} · {course.credits} credits · {course.semester}
          </p>
          <div className="mt-2 flex items-center gap-2">
            <Avatar name={course.teacher} size="xs" />
            <span className="text-[11.5px] text-slate-600">{course.teacher}</span>
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3">
          <p className="text-[10.5px] font-medium uppercase tracking-wider text-slate-400">Enrolled</p>
          <p className="mt-1 text-[18px] font-bold text-ink">
            {course.enrolled}
            <span className="text-[11px] font-medium text-muted"> / {course.capacity}</span>
          </p>
          <div className="mt-2">
            <Progress value={percent(course.enrolled, course.capacity)} size="xs" />
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3">
          <p className="text-[10.5px] font-medium uppercase tracking-wider text-slate-400">Attendance</p>
          <p className="mt-1 text-[18px] font-bold text-ink">{course.attendanceRate}%</p>
          <p className="mt-1 text-[10px] text-success">On target</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3">
          <p className="text-[10.5px] font-medium uppercase tracking-wider text-slate-400">Sessions</p>
          <p className="mt-1 text-[18px] font-bold text-ink">{courseSessions.length}</p>
          <p className="mt-1 text-[10px] text-muted">{upcoming.length} upcoming</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3">
          <p className="text-[10.5px] font-medium uppercase tracking-wider text-slate-400">Credits</p>
          <p className="mt-1 text-[18px] font-bold text-ink">{course.credits}</p>
          <p className="mt-1 text-[10px] text-muted">{course.semester}</p>
        </div>
      </div>

      {course.description && (
        <div className="mt-5">
          <p className="mb-1.5 text-[12px] font-semibold text-ink">Course overview</p>
          <p className="text-[12.5px] leading-relaxed text-muted">{course.description}</p>
        </div>
      )}

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex items-start gap-2.5 rounded-lg border border-slate-200 p-3">
          <CalendarDays size={16} className="mt-0.5 shrink-0 text-primary-600" />
          <div>
            <p className="text-[11px] font-medium text-slate-500">Schedule</p>
            <p className="mt-0.5 text-[12px] font-medium text-slate-700">{course.schedule}</p>
          </div>
        </div>
        <div className="flex items-start gap-2.5 rounded-lg border border-slate-200 p-3">
          <MapPin size={16} className="mt-0.5 shrink-0 text-primary-600" />
          <div>
            <p className="text-[11px] font-medium text-slate-500">Classroom</p>
            <p className="mt-0.5 text-[12px] font-medium text-slate-700">{course.room}</p>
          </div>
        </div>
      </div>

      <div className="mt-5">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-[12px] font-semibold text-ink">Recent sessions</p>
          <span className="text-[11px] text-muted">{courseSessions.length} total</span>
        </div>
        <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
          {courseSessions.slice(0, 3).map((session) => (
            <div key={session.id} className="flex items-center gap-3 px-3 py-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-50 text-slate-500">
                <Clock3 size={14} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12px] font-medium text-ink">{session.topic}</p>
                <p className="mt-0.5 text-[10.5px] text-muted">
                  {formatDate(session.date)} · {formatTime(session.start)} – {formatTime(session.end)}
                </p>
              </div>
              <Badge variant={session.status === 'live' ? 'success' : session.status === 'completed' ? 'neutral' : 'primary'} dot>
                {session.status}
              </Badge>
            </div>
          ))}
          {courseSessions.length === 0 && (
            <p className="px-3 py-4 text-[12px] text-muted">No sessions scheduled yet.</p>
          )}
        </div>
      </div>

      <div className="mt-5">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-[12px] font-semibold text-ink">Demo roster</p>
          <span className="inline-flex items-center gap-1 text-[11px] text-muted">
            <Users size={12} /> {roster.length} students
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {roster.slice(0, 6).map((student) => (
            <span
              key={student.id}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white py-1 pl-1 pr-2.5"
            >
              <Avatar name={student.name} size="xs" />
              <span className="text-[11px] font-medium text-slate-600">{student.name}</span>
            </span>
          ))}
          {roster.length > 6 && (
            <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-500">
              +{roster.length - 6} more
            </span>
          )}
        </div>
      </div>
    </Modal>
  )
}
