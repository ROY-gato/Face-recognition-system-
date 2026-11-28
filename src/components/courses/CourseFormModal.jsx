import { useEffect, useState } from 'react'
import { BookOpen } from 'lucide-react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import { Input, Select, Textarea } from '../ui/Input'
import { ACADEMIC_YEARS, DEPARTMENTS, MAJORS, SEMESTERS } from '../../data/constants'
import { teachers } from '../../data/mockData'

const emptyForm = {
  code: '',
  name: '',
  teacher: teachers[0].name,
  department: 'Computing',
  major: 'Computer Science',
  credits: '3',
  capacity: '50',
  semester: 'Fall 2026',
  room: '',
  schedule: '',
  description: '',
}

export default function CourseFormModal({ open, onClose, course, onSubmit, existingCodes = [] }) {
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const isEdit = Boolean(course)

  useEffect(() => {
    if (!open) return
    setErrors({})
    setForm(
      course
        ? {
            code: course.code,
            name: course.name,
            teacher: course.teacher,
            department: course.department,
            major: course.major,
            credits: String(course.credits),
            capacity: String(course.capacity),
            semester: course.semester,
            room: course.room,
            schedule: course.schedule,
            description: course.description || '',
          }
        : emptyForm,
    )
  }, [open, course])

  const update = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }))
    setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  const validate = () => {
    const next = {}
    if (!form.code.trim()) next.code = 'Course code is required.'
    else if (!isEdit && existingCodes.includes(form.code.trim().toUpperCase()))
      next.code = 'A course with this code already exists.'
    if (!form.name.trim()) next.name = 'Course name is required.'
    if (!form.room.trim()) next.room = 'Room is required.'
    if (!form.schedule.trim()) next.schedule = 'Schedule is required.'
    if (!form.capacity || Number(form.capacity) < 1) next.capacity = 'Capacity must be at least 1.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const submit = (event) => {
    event.preventDefault()
    if (!validate()) return
    onSubmit({
      ...form,
      code: form.code.trim().toUpperCase(),
      name: form.name.trim(),
      credits: Number(form.credits),
      capacity: Number(form.capacity),
      room: form.room.trim(),
      schedule: form.schedule.trim(),
    })
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit course' : 'Create a new course'}
      description={
        isEdit
          ? 'Update course details, teaching assignment and scheduling information.'
          : 'Add a course offering to the current semester catalogue.'
      }
      icon={BookOpen}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit}>{isEdit ? 'Save changes' : 'Create course'}</Button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-5" noValidate>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input
            label="Course code"
            required
            placeholder="e.g. CS310"
            value={form.code}
            onChange={update('code')}
            error={errors.code}
            disabled={isEdit}
          />
          <div className="sm:col-span-2">
            <Input
              label="Course name"
              required
              placeholder="e.g. Operating Systems"
              value={form.name}
              onChange={update('name')}
              error={errors.name}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select label="Assigned teacher" required value={form.teacher} onChange={update('teacher')}>
            {teachers.map((teacher) => (
              <option key={teacher.id}>{teacher.name}</option>
            ))}
          </Select>
          <Select label="Department" value={form.department} onChange={update('department')}>
            {DEPARTMENTS.map((department) => (
              <option key={department}>{department}</option>
            ))}
          </Select>
          <Select label="Major" value={form.major} onChange={update('major')}>
            {MAJORS.map((major) => (
              <option key={major}>{major}</option>
            ))}
          </Select>
          <Select label="Semester" value={form.semester} onChange={update('semester')}>
            {SEMESTERS.map((semester) => (
              <option key={semester}>{semester}</option>
            ))}
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Input
            label="Credits"
            type="number"
            min="1"
            max="6"
            value={form.credits}
            onChange={update('credits')}
          />
          <Input
            label="Capacity"
            type="number"
            min="1"
            value={form.capacity}
            onChange={update('capacity')}
            error={errors.capacity}
          />
          <Input
            label="Classroom"
            required
            placeholder="A-204"
            value={form.room}
            onChange={update('room')}
            error={errors.room}
          />
          <div className="hidden sm:block" />
        </div>

        <Input
          label="Schedule"
          required
          placeholder="Mon & Wed · 09:00 – 10:30"
          value={form.schedule}
          onChange={update('schedule')}
          error={errors.schedule}
          hint="Used when generating recurring class sessions."
        />

        <Textarea
          label="Course description"
          placeholder="Short outline of course content and learning outcomes…"
          value={form.description}
          onChange={update('description')}
          rows={3}
        />
      </form>
    </Modal>
  )
}
