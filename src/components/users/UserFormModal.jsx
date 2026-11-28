import { useEffect, useState } from 'react'
import { UserPlus } from 'lucide-react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import { Input, Select } from '../ui/Input'
import { DEPARTMENTS, USER_ROLES } from '../../data/constants'

const emptyForm = {
  name: '',
  email: '',
  phone: '',
  role: 'Teacher',
  department: 'Computing',
  status: 'Active',
}

export default function UserFormModal({ open, onClose, user, onSubmit, existingEmails = [] }) {
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const isEdit = Boolean(user)

  useEffect(() => {
    if (!open) return
    setErrors({})
    setForm(
      user
        ? {
            name: user.name,
            email: user.email,
            phone: user.phone || '',
            role: user.role,
            department: user.department,
            status: user.status,
          }
        : emptyForm,
    )
  }, [open, user])

  const update = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }))
    setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  const validate = () => {
    const next = {}
    if (!form.name.trim()) next.name = 'Full name is required.'
    if (!form.email.trim()) next.email = 'Email address is required.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = 'Enter a valid email address.'
    else if (!isEdit && existingEmails.includes(form.email.trim().toLowerCase()))
      next.email = 'A user with this email already exists.'
    if (!form.phone.trim()) next.phone = 'Phone number is required.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const submit = (event) => {
    event.preventDefault()
    if (!validate()) return
    onSubmit({
      ...form,
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
    })
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit system user' : 'Add system user'}
      description={
        isEdit
          ? 'Update the user’s role, department and account status.'
          : 'Create an account and assign an access role. An invitation email will be sent.'
      }
      icon={UserPlus}
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit}>{isEdit ? 'Save changes' : 'Add user'}</Button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Input
          label="Full name"
          required
          placeholder="e.g. Dr. Sarah Mitchell"
          value={form.name}
          onChange={update('name')}
          error={errors.name}
        />
        <Input
          label="Email address"
          required
          type="email"
          placeholder="name@smartattend.edu"
          value={form.email}
          onChange={update('email')}
          error={errors.email}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Phone number"
            required
            placeholder="+1 (555) 000-0000"
            value={form.phone}
            onChange={update('phone')}
            error={errors.phone}
          />
          <Select label="Department" value={form.department} onChange={update('department')}>
            {DEPARTMENTS.map((department) => (
              <option key={department}>{department}</option>
            ))}
            <option>Student Affairs</option>
            <option>IT Services</option>
          </Select>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select label="Role" value={form.role} onChange={update('role')}>
            {USER_ROLES.map((role) => (
              <option key={role}>{role}</option>
            ))}
          </Select>
          <Select label="Account status" value={form.status} onChange={update('status')}>
            <option>Active</option>
            <option>Inactive</option>
          </Select>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50/60 px-3.5 py-3">
          <p className="text-[11px] font-semibold text-slate-700">Role permissions</p>
          <p className="mt-1 text-[10.5px] leading-relaxed text-muted">
            {form.role === 'Administrator'
              ? 'Full access to every module, user management and system settings.'
              : form.role === 'Teacher'
                ? 'Manage assigned courses, class sessions and attendance for those courses.'
                : 'Run recognition stations, view rosters and correct attendance records.'}
          </p>
        </div>
      </form>
    </Modal>
  )
}
