import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CalendarDays,
  CalendarPlus,
  Clock3,
  Download,
  MapPin,
  Pencil,
  Radio,
  RotateCcw,
  SearchX,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { exportToCSV, formatDate, formatTime, percent, todayISO } from '../utils/helpers'
import PageHeader from '../components/ui/PageHeader'
import SearchInput from '../components/ui/SearchInput'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import Avatar from '../components/ui/Avatar'
import Progress from '../components/ui/Progress'
import Tabs from '../components/ui/Tabs'
import Pagination from '../components/ui/Pagination'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { TableSkeleton } from '../components/ui/Skeleton'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import SessionFormModal, { resolveSessionStatus } from '../components/sessions/SessionFormModal'

const PAGE_SIZE = 8

const statusVariant = {
  live: 'success',
  upcoming: 'primary',
  completed: 'neutral',
}

const tabs = [
  { id: 'all', label: 'All sessions' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'live', label: 'Live' },
  { id: 'completed', label: 'Completed' },
]

export default function ClassSessions() {
  const navigate = useNavigate()
  const { sessions, courses, addSession, updateSession, deleteSession, toast } = useApp()
  const [tab, setTab] = useState('all')
  const [search, setSearch] = useState('')
  const [date, setDate] = useState('')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 400)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    setPage(1)
  }, [tab, search, date])

  const sorted = useMemo(
    () =>
      [...sessions].sort((a, b) => {
        const aKey = `${a.date}${a.start}`
        const bKey = `${b.date}${b.start}`
        const today = todayISO()
        const aUpcoming = a.date >= today
        const bUpcoming = b.date >= today
        if (aUpcoming && bUpcoming) return aKey.localeCompare(bKey)
        if (!aUpcoming && !bUpcoming) return bKey.localeCompare(aKey)
        return aUpcoming ? -1 : 1
      }),
    [sessions],
  )

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return sorted.filter((session) => {
      const matchesQuery =
        !query ||
        session.courseCode.toLowerCase().includes(query) ||
        session.courseName.toLowerCase().includes(query) ||
        session.teacher.toLowerCase().includes(query) ||
        session.room.toLowerCase().includes(query) ||
        session.topic.toLowerCase().includes(query)
      const matchesTab = tab === 'all' || session.status === tab
      const matchesDate = !date || session.date === date
      return matchesQuery && matchesTab && matchesDate
    })
  }, [sorted, search, tab, date])

  const counts = useMemo(
    () => ({
      all: sessions.length,
      upcoming: sessions.filter((s) => s.status === 'upcoming').length,
      live: sessions.filter((s) => s.status === 'live').length,
      completed: sessions.filter((s) => s.status === 'completed').length,
    }),
    [sessions],
  )

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const todaysSessions = sessions.filter((session) => session.date === todayISO())

  const resetFilters = () => {
    setSearch('')
    setDate('')
    setTab('all')
  }

  const handleSubmit = (values) => {
    if (editing) {
      updateSession(editing.id, values)
      toast.success('Session updated', `${values.courseCode} session on ${formatDate(values.date)} has been saved.`)
    } else {
      const newSession = {
        id: `SES-${String(1100 + sessions.length)}`,
        present: 0,
        enrolled: courses.find((course) => course.code === values.courseCode)?.enrolled || 0,
        ...values,
      }
      addSession(newSession)
      toast.success('Session scheduled', `${values.courseCode} has been added to the class schedule.`)
    }
    setFormOpen(false)
    setEditing(null)
  }

  const handleDelete = () => {
    if (!deleting) return
    deleteSession(deleting.id)
    toast.success('Session removed', `${deleting.courseCode} on ${formatDate(deleting.date)} was deleted.`)
    setDeleting(null)
  }

  const handleExport = () => {
    const rows = filtered.map((session) => ({
      Course: session.courseCode,
      'Course name': session.courseName,
      Date: session.date,
      Start: session.start,
      End: session.end,
      Classroom: session.room,
      Teacher: session.teacher,
      Present: session.present,
      Enrolled: session.enrolled,
      Status: session.status,
    }))
    const done = exportToCSV('smartattend-class-sessions.csv', rows)
    if (done) toast.success('Schedule exported', `${rows.length} sessions were exported.`)
    else toast.warning('Nothing to export', 'No sessions match the current filters.')
  }

  const stats = [
    { label: 'Today’s sessions', value: todaysSessions.length, icon: CalendarDays },
    { label: 'Scheduled this week', value: sessions.filter((s) => s.status !== 'completed').length, icon: Clock3 },
    { label: 'Live right now', value: counts.live, icon: Radio },
    {
      label: 'Average attendance',
      value: `${Math.round(
        (sessions.filter((s) => s.status === 'completed').reduce((sum, s) => sum + percent(s.present, s.enrolled), 0) /
          (sessions.filter((s) => s.status === 'completed').length || 1)) || 0,
      )}%`,
      icon: UserCheck,
    },
  ]

  return (
    <div>
      <PageHeader
        title="Class Sessions"
        description="Plan and manage class sessions, classrooms and the attendance windows used by recognition stations."
        breadcrumb={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'Class Sessions' }]}
        icon={CalendarDays}
        actions={
          <>
            <Button variant="secondary" icon={Download} onClick={handleExport}>
              Export
            </Button>
            <Button
              icon={CalendarPlus}
              onClick={() => {
                setEditing(null)
                setFormOpen(true)
              }}
            >
              Schedule session
            </Button>
          </>
        }
      />

      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((item) => (
          <div key={item.label} className="card flex items-center gap-3 p-4">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
              <item.icon size={17} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[10.5px] font-medium uppercase tracking-wide text-slate-400">{item.label}</p>
              <p className="text-[18px] font-bold leading-tight text-ink">{item.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Tabs
          items={tabs.map((item) => ({ ...item, count: counts[item.id] }))}
          value={tab}
          onChange={setTab}
          variant="underline"
          className="border-b-0"
        />
        <p className="hidden text-[11.5px] text-muted sm:block">
          {filtered.length} of {sessions.length} sessions
        </p>
      </div>

      <Card className="mb-4 p-3.5">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search by course, teacher, room or topic…"
            className="min-w-0 flex-1"
          />
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <input
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                className="input h-9 w-[160px] text-[12.5px]"
                aria-label="Filter by date"
              />
            </div>
            <Button
              variant="secondary"
              size="sm"
              className="h-9"
              onClick={() => {
                setDate(todayISO())
                setTab('all')
              }}
            >
              Today
            </Button>
            <Button
              variant="ghost"
              size="sm"
              icon={RotateCcw}
              onClick={resetFilters}
              disabled={!search && !date && tab === 'all'}
              className="h-9"
            >
              Reset
            </Button>
          </div>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-3.5 sm:px-6">
          <div>
            <h2 className="section-title">Session schedule</h2>
            <p className="section-subtitle">Face recognition is available for live and completed sessions</p>
          </div>
          <Badge variant="neutral" icon={Users}>
            {filtered.length} sessions
          </Badge>
        </div>

        {loading ? (
          <TableSkeleton rows={7} columns={6} />
        ) : visible.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No sessions found"
            description="No class sessions match the selected status, date or search term. Try clearing the filters."
            action={
              <Button variant="secondary" size="sm" icon={RotateCcw} onClick={resetFilters}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <div className="table-wrap">
            <table className="table min-w-[980px]">
              <thead>
                <tr>
                  <th className="th pl-5 sm:pl-6">Course</th>
                  <th className="th">Date</th>
                  <th className="th">Time</th>
                  <th className="th">Classroom</th>
                  <th className="th">Teacher</th>
                  <th className="th">Attendance</th>
                  <th className="th">Status</th>
                  <th className="th pr-5 text-right sm:pr-6">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((session) => (
                  <tr key={session.id} className="transition hover:bg-slate-50/60">
                    <td className="td pl-5 sm:pl-6">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-50 font-mono text-[10px] font-bold text-primary-700">
                          {session.courseCode.slice(0, 2)}
                        </span>
                        <div className="min-w-0">
                          <p className="text-[12.5px] font-semibold text-ink">{session.courseCode}</p>
                          <p className="mt-0.5 max-w-[200px] truncate text-[10.5px] text-muted">{session.courseName}</p>
                        </div>
                      </div>
                    </td>
                    <td className="td">
                      <p className="text-[12.5px] font-medium text-slate-700">{formatDate(session.date)}</p>
                      <p className="mt-0.5 text-[10.5px] text-muted">
                        {new Date(`${session.date}T00:00:00`).toLocaleDateString('en-US', { weekday: 'long' })}
                      </p>
                    </td>
                    <td className="td whitespace-nowrap text-[12px]">
                      {formatTime(session.start)}
                      <span className="mx-1 text-slate-300">–</span>
                      {formatTime(session.end)}
                    </td>
                    <td className="td">
                      <span className="inline-flex items-center gap-1.5 text-[12px]">
                        <MapPin size={12} className="text-slate-400" />
                        {session.room}
                      </span>
                    </td>
                    <td className="td">
                      <span className="inline-flex items-center gap-2">
                        <Avatar name={session.teacher} size="xs" />
                        <span className="max-w-[140px] truncate text-[12px]">{session.teacher}</span>
                      </span>
                    </td>
                    <td className="td">
                      <div className="w-[110px]">
                        <div className="mb-1 flex items-center justify-between text-[10.5px]">
                          <span className="text-muted">
                            {session.present}/{session.enrolled}
                          </span>
                          <span className="font-semibold text-slate-600">
                            {percent(session.present, session.enrolled)}%
                          </span>
                        </div>
                        <Progress value={percent(session.present, session.enrolled)} size="xs" />
                      </div>
                    </td>
                    <td className="td">
                      <Badge variant={statusVariant[session.status]} dot>
                        {session.status === 'live' ? 'Live' : session.status === 'upcoming' ? 'Upcoming' : 'Completed'}
                      </Badge>
                    </td>
                    <td className="td pr-5 sm:pr-6">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant={session.status === 'completed' ? 'secondary' : 'primary'}
                          size="sm"
                          className="h-8"
                          icon={UserCheck}
                          onClick={() => navigate(`/attendance?session=${encodeURIComponent(session.id)}`)}
                        >
                          Attendance
                        </Button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditing(session)
                            setFormOpen(true)
                          }}
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                          title="Edit session"
                          aria-label="Edit session"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleting(session)}
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-danger"
                          title="Delete session"
                          aria-label="Delete session"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && visible.length > 0 && (
          <div className="border-t border-slate-100">
            <Pagination
              page={page}
              totalPages={totalPages}
              onChange={setPage}
              total={filtered.length}
              pageSize={PAGE_SIZE}
              label="sessions"
            />
          </div>
        )}
      </Card>

      <SessionFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false)
          setEditing(null)
        }}
        session={editing}
        courses={courses}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        title="Delete class session?"
        description={
          deleting
            ? `${deleting.courseCode} on ${formatDate(deleting.date)} will be removed. Attendance records already captured will be preserved.`
            : ''
        }
        confirmLabel="Delete session"
      />
    </div>
  )
}
