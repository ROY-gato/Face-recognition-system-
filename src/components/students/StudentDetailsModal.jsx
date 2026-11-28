import { useNavigate } from 'react-router-dom'
import { BookOpen, CalendarDays, Mail, Pencil, Phone, ScanFace, ShieldCheck } from 'lucide-react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import Avatar from '../ui/Avatar'
import Badge, { FaceStatusBadge } from '../ui/Badge'
import Progress from '../ui/Progress'
import { useApp } from '../../context/AppContext'
import { formatDate } from '../../utils/helpers'

function InfoItem({ label, value }) {
  return (
    <div>
      <p className="text-[10.5px] font-medium uppercase tracking-wider text-slate-400">{label}</p>
      <p className="mt-1 text-[13px] font-medium text-slate-700">{value || '—'}</p>
    </div>
  )
}

export default function StudentDetailsModal({ open, onClose, student, onEdit }) {
  const navigate = useNavigate()
  const { courses } = useApp()
  if (!student) return null

  const enrolled = courses.filter((course) => student.courseCodes?.includes(course.code))

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Student profile"
      description="Academic record, attendance summary and face enrolment status."
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
          <Button variant="secondary" icon={Pencil} onClick={() => onEdit(student)}>
            Edit record
          </Button>
          <Button
            icon={ScanFace}
            onClick={() => navigate(`/face-registration?student=${encodeURIComponent(student.id)}`)}
          >
            {student.faceStatus === 'registered' ? 'Manage face data' : 'Register face'}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <Avatar name={student.name} size="2xl" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-semibold tracking-[-0.01em] text-ink">{student.name}</h3>
            <FaceStatusBadge status={student.faceStatus} />
          </div>
          <p className="mt-0.5 text-[12.5px] text-muted">
            {student.id} · {student.major} · {student.year}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11.5px] text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <Mail size={12} /> {student.email}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Phone size={12} /> {student.phone}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4 rounded-xl border border-slate-200 bg-slate-50/50 p-4 sm:grid-cols-4">
        <InfoItem label="Department" value={student.department} />
        <InfoItem label="Academic year" value={student.year} />
        <InfoItem label="Gender" value={student.gender} />
        <InfoItem label="Enrolled on" value={formatDate(student.enrolledOn)} />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 p-4">
          <div className="flex items-center justify-between">
            <p className="text-[12px] font-semibold text-ink">Attendance summary</p>
            <Badge variant={student.attendanceRate >= 75 ? 'success' : 'danger'}>
              {student.attendanceRate}%
            </Badge>
          </div>
          <Progress
            value={student.attendanceRate}
            tone={student.attendanceRate >= 75 ? 'success' : 'danger'}
            className="mt-3"
          />
          <div className="mt-3 flex items-center justify-between text-[11px] text-muted">
            <span>{Math.round((student.attendanceRate / 100) * 40)} of 40 sessions attended</span>
            <span className={student.attendanceRate >= 75 ? 'text-success' : 'text-danger'}>
              {student.attendanceRate >= 75 ? 'Above threshold' : 'At risk'}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 p-4">
          <div className="flex items-center justify-between">
            <p className="text-[12px] font-semibold text-ink">Face enrolment</p>
            <FaceStatusBadge status={student.faceStatus} />
          </div>
          {student.faceStatus === 'registered' ? (
            <div className="mt-3 space-y-1.5 text-[11.5px] text-muted">
              <p className="flex items-center justify-between">
                <span>Registered</span>
                <span className="font-medium text-slate-600">{formatDate(student.faceRegisteredOn)}</span>
              </p>
              <p className="flex items-center justify-between">
                <span>Embeddings</span>
                <span className="font-medium text-slate-600">10 × 512-d vectors</span>
              </p>
              <p className="flex items-center justify-between">
                <span>Model</span>
                <span className="font-medium text-slate-600">ArcFace v2.4</span>
              </p>
            </div>
          ) : (
            <p className="mt-3 text-[11.5px] leading-relaxed text-muted">
              No facial embeddings stored yet. Complete the registration workflow to enable recognition check-in.
            </p>
          )}
        </div>
      </div>

      <div className="mt-5">
        <div className="mb-2.5 flex items-center justify-between">
          <p className="text-[12px] font-semibold text-ink">Enrolled courses</p>
          <span className="text-[11px] text-muted">{enrolled.length} courses</span>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {enrolled.map((course) => (
            <div key={course.id} className="flex items-center gap-2.5 rounded-lg border border-slate-200 px-3 py-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
                <BookOpen size={14} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12px] font-semibold text-ink">{course.code}</p>
                <p className="truncate text-[10.5px] text-muted">{course.name}</p>
              </div>
            </div>
          ))}
          {enrolled.length === 0 && (
            <p className="text-[12px] text-muted">No courses assigned yet.</p>
          )}
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 rounded-lg bg-primary-50/60 px-3 py-2.5 text-[11px] leading-relaxed text-primary-800/80">
        <ShieldCheck size={14} className="shrink-0 text-primary-600" />
        Raw photographs are never stored. Only encrypted facial embeddings are retained for recognition.
      </div>
    </Modal>
  )
}
