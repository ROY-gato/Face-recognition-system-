import { useEffect, useMemo, useState } from 'react'
import { CheckCheck, Search, UserCheck, UserPlus, Users } from 'lucide-react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import SearchInput from '../ui/SearchInput'
import Toggle from '../ui/Toggle'
import Avatar from '../ui/Avatar'
import Badge from '../ui/Badge'
import { EmptyState } from '../ui/EmptyState'

export default function ManualAttendanceModal({ open, onClose, roster, attendanceMap, onSave, course, session }) {
  const [draft, setDraft] = useState({})
  const [search, setSearch] = useState('')

  useEffect(() => {
    if (!open) return
    const next = {}
    roster.forEach((student) => {
      const current = attendanceMap?.[student.id]
      next[student.id] = current && current.status !== 'Absent' ? 'Present' : 'Absent'
    })
    setDraft(next)
    setSearch('')
  }, [open, roster, attendanceMap])

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return roster
    return roster.filter(
      (student) =>
        student.name.toLowerCase().includes(query) ||
        student.id.toLowerCase().includes(query) ||
        student.major.toLowerCase().includes(query),
    )
  }, [roster, search])

  const presentCount = Object.values(draft).filter((status) => status !== 'Absent').length

  const setStatus = (id, value) => {
    setDraft((prev) => ({ ...prev, [id]: value ? 'Present' : 'Absent' }))
  }

  const markAll = (present) => {
    const next = {}
    roster.forEach((student) => {
      next[student.id] = present ? 'Present' : 'Absent'
    })
    setDraft(next)
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Manual attendance"
      description={
        course && session
          ? `${course.code} · ${session.topic} · ${session.room}`
          : 'Update the attendance roster for this session.'
      }
      icon={UserPlus}
      size="lg"
      footer={
        <>
          <div className="mr-auto flex items-center gap-2 text-[11.5px] text-muted">
            <UserCheck size={14} className="text-success" />
            <span>
              <span className="font-semibold text-slate-700">{presentCount}</span> present ·{' '}
              <span className="font-semibold text-slate-700">{roster.length - presentCount}</span> absent
            </span>
          </div>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button icon={CheckCheck} onClick={() => onSave(draft)}>
            Save attendance
          </Button>
        </>
      }
    >
      <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search roster by name or student ID…"
          className="flex-1"
        />
        <div className="flex gap-1.5">
          <Button variant="secondary" size="sm" onClick={() => markAll(true)}>
            Mark all present
          </Button>
          <Button variant="ghost" size="sm" onClick={() => markAll(false)}>
            Clear
          </Button>
        </div>
      </div>

      <div className="mb-2 flex items-center justify-between px-1">
        <p className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">Student</p>
        <p className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">Present</p>
      </div>

      <div className="scrollbar-thin max-h-[380px] divide-y divide-slate-100 overflow-y-auto rounded-lg border border-slate-200">
        {filtered.map((student) => {
          const isPresent = draft[student.id] !== 'Absent'
          return (
            <div key={student.id} className="flex items-center gap-3 px-3 py-2.5">
              <Avatar name={student.name} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12px] font-medium text-ink">{student.name}</p>
                <p className="mt-0.5 text-[10px] text-muted">
                  {student.id} · {student.major}
                </p>
              </div>
              <Badge variant={isPresent ? 'success' : 'neutral'} className="hidden sm:inline-flex">
                {isPresent ? 'Present' : 'Absent'}
              </Badge>
              <Toggle checked={isPresent} onChange={(value) => setStatus(student.id, value)} />
            </div>
          )
        })}
        {filtered.length === 0 && (
          <EmptyState
            icon={Users}
            title="No students found"
            description="No one on this roster matches your search."
            className="py-8"
          />
        )}
      </div>

      <p className="mt-3 flex items-center gap-1.5 text-[10.5px] text-muted">
        <Search size={12} />
        Manual entries are tagged with the “Manual” source for audit reporting.
      </p>
    </Modal>
  )
}
