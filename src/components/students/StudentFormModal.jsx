import { useEffect, useState } from 'react'
import { GraduationCap } from 'lucide-react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import { Input, Select } from '../ui/Input'
import { ACADEMIC_YEARS, DEPARTMENTS, MAJORS } from '../../data/constants'

const emptyForm = {
  id: '',
  name: '',
  email: '',
  phone: '',
  gender: 'Female',
  major: 'Computer Science',
  department: 'Computing',
  year: 'Year 1',
}

export default function StudentFormModal({ open, onClose, student, onSubmit, existingIds = [] }) {
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const isEdit = Boolean(student)

  useEffect(() => {
    if (!open) return
    setErrors({})
    setForm(
      student
        ? {
            id: student.id,
            name: student.name,
            email: student.email,
            phone: student.phone,
            gender: student.gender,
            major: student.major,
            department: student.department,
            year: student.year,
          }
        : emptyForm,
    )
  }, [open, student])

  const update = (field) => (event) => {
    const value = event.target.value
    setForm((prev) => ({
      ...prev,
      [field]: value,
      ...(field === 'major' && !isEdit ? { department: departmentForMajor(value) } : {}),
    }))
    setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  const departmentForMajor = (major) => {
    if (major === 'Information Technology') return 'Information Systems'
    if (major === 'Data Science') return 'Mathematics & Data'
    return 'Computing'
  }

  const validate = () => {
    const next = {}
    if (!form.id.trim()) next.id = 'Student ID is required.'
    else if (!isEdit && existingIds.includes(form.id.trim())) next.id = 'This student ID is already in use.'
    if (!form.name.trim()) next.name = 'Full name is required.'
    if (!form.email.trim()) next.email = 'Email address is required.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = 'Enter a valid email address.'
    if (!form.phone.trim()) next.phone = 'Phone number is required.'
    if (!form.major) next.major = 'Select a major.'
    if (!form.year) next.year = 'Select an academic year.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const submit = (event) => {
    event.preventDefault()
    if (!validate()) return
    onSubmit({
      ...form,
      id: form.id.trim().toUpperCase(),
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
    })
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit student record' : 'Add new student'}
      description={
        isEdit
          ? 'Update the academic and personal details for this student.'
          : 'Create a student profile. Face registration can be completed afterwards.'
      }
      icon={GraduationCap}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit}>{isEdit ? 'Save changes' : 'Add student'}</Button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-5" noValidate>
        <div>
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Personal information
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Full name"
              required
              placeholder="e.g. Aisha Rahman"
              value={form.name}
              onChange={update('name')}
              error={errors.name}
            />
            <Input
              label="Student ID"
              required
              placeholder="e.g. STU-2026-001"
              value={form.id}
              onChange={update('id')}
              error={errors.id}
              disabled={isEdit}
              hint={isEdit ? 'Student IDs cannot be changed.' : undefined}
            />
            <Input
              label="Email address"
              required
              type="email"
              placeholder="student@university.edu"
              value={form.email}
              onChange={update('email')}
              error={errors.email}
            />
            <Input
              label="Phone number"
              required
              placeholder="+1 (555) 000-0000"
              value={form.phone}
              onChange={update('phone')}
              error={errors.phone}
            />
            <Select label="Gender" value={form.gender} onChange={update('gender')}>
              <option>Female</option>
              <option>Male</option>
              <option>Other</option>
              <option>Prefer not to say</option>
            </Select>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-5">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Academic information
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select label="Major" required value={form.major} onChange={update('major')} error={errors.major}>
              {MAJORS.map((major) => (
                <option key={major}>{major}</option>
              ))}
            </Select>
            <Select label="Department" value={form.department} onChange={update('department')}>
              {DEPARTMENTS.map((department) => (
                <option key={department}>{department}</option>
              ))}
            </Select>
            <Select label="Academic year" required value={form.year} onChange={update('year')} error={errors.year}>
              {ACADEMIC_YEARS.map((year) => (
                <option key={year}>{year}</option>
              ))}
            </Select>
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2.5">
              <p className="text-[11px] font-medium text-slate-500">Face registration</p>
              <p className="mt-1 text-[12px] text-muted">
                {isEdit && student?.faceStatus === 'registered'
                  ? 'Registered — no action needed.'
                  : 'Pending — complete from Face Registration.'}
              </p>
            </div>
          </div>
        </div>
      </form>
    </Modal>
  )
}
