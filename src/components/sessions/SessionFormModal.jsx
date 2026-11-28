import { useEffect, useState } from 'react'
import { CalendarPlus } from 'lucide-react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import { Input, Select } from '../ui/Input'
import { todayISO, statusFromTime } from '../../utils/helpers'

const emptyForm = {
  courseCode: '',
  date: todayISO(),
  start: '09:00',
  end: '10:30',
  room: '',
  topic: '',
}

export function resolveSessionStatus(date, start, end) {
  const today = todayISO()
  if (date > today) return 'upcoming'
  if (date < today) return 'completed'
  return statusFromTime(start, end)
}

export default function SessionFormModal({ open, onClose, session, courses, onSubmit }) {
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const isEdit = Boolean(session)

  useEffect(() => {
    if (!open) return
    setErrors({})
    if (session) {
      setForm({
        courseCode: session.courseCode,
        date: session.date,
        start: session.start,
        end: session.end,
        room: session.room,
        topic: session.topic,
      })
    } else {
      const first = courses[0]
      setForm({
        ...emptyForm,
        courseCode: first?.code || '',
        room: first?.room || '',
        topic: '',
      })
    }
  }, [open, session, courses])

  const update = (field) => (event) => {
    const value = event.target.value
    setForm((prev) => {
      const next = { ...prev, [field]: value }
      if (field === 'courseCode') {
        const course = courses.find((item) => item.code === value)
        if (course) next.room = course.room
      }
      return next
    })
    setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  const validate = () => {
    const next = {}
    if (!form.courseCode) next.courseCode = 'Select a course.'
    if (!form.date) next.date = 'Session date is required.'
    if (!form.start) next.start = 'Start time is required.'
    if (!form.end) next.end = 'End time is required.'
    else if (form.start && form.end <= form.start) next.end = 'End time must be after start time.'
    if (!form.room.trim()) next.room = 'Classroom is required.'
    if (!form.topic.trim()) next.topic = 'Session topic is required.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const submit = (event) => {
    event.preventDefault()
    if (!validate()) return
    const course = courses.find((item) => item.code === form.courseCode)
    onSubmit({
      ...form,
      courseId: course?.id,
      courseName: course?.name,
      teacher: course?.teacher,
      room: form.room.trim(),
      topic: form.topic.trim(),
      status: resolveSessionStatus(form.date, form.start, form.end),
    })
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit class session' : 'Schedule a class session'}
      description={
        isEdit
          ? 'Update the schedule, classroom or topic for this session.'
          : 'Create a session and make it available for face-recognition attendance.'
      }
      icon={CalendarPlus}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit}>{isEdit ? 'Save changes' : 'Schedule session'}</Button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Select
          label="Course"
          required
          value={form.courseCode}
          onChange={update('courseCode')}
          error={errors.courseCode}
          disabled={isEdit}
        >
          <option value="">Select a course…</option>
          {courses.map((course) => (
            <option key={course.id} value={course.code}>
              {course.code} — {course.name}
            </option>
          ))}
        </Select>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input
            label="Session date"
            required
            type="date"
            value={form.date}
            onChange={update('date')}
            error={errors.date}
          />
          <Input
            label="Start time"
            required
            type="time"
            value={form.start}
            onChange={update('start')}
            error={errors.start}
          />
          <Input
            label="End time"
            required
            type="time"
            value={form.end}
            onChange={update('end')}
            error={errors.end}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Classroom"
            required
            placeholder="e.g. A-204"
            value={form.room}
            onChange={update('room')}
            error={errors.room}
          />
          <Input
            label="Assigned teacher"
            value={courses.find((course) => course.code === form.courseCode)?.teacher || ''}
            disabled
            readOnly
            hint="Derived from the selected course."
          />
        </div>

        <Input
          label="Session topic"
          required
          placeholder="e.g. Graph traversal & shortest paths"
          value={form.topic}
          onChange={update('topic')}
          error={errors.topic}
        />

        <div className="rounded-lg border border-primary-100 bg-primary-50/60 px-3.5 py-3 text-[11.5px] leading-relaxed text-primary-800/80">
          Attendance can be recorded through the live recognition station or manually by the assigned teacher once the
          session begins.
        </div>
      </form>
    </Modal>
  )
}
