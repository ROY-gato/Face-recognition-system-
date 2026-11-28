import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Download,
  MapPin,
  MoreHorizontal,
  Pencil,
  Plus,
  RotateCcw,
  SearchX,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { DEPARTMENTS, SEMESTERS } from '../data/constants'
import { exportToCSV, percent } from '../utils/helpers'
import PageHeader from '../components/ui/PageHeader'
import SearchInput from '../components/ui/SearchInput'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import Avatar from '../components/ui/Avatar'
import Progress from '../components/ui/Progress'
import { Card } from '../components/ui/Card'
import Dropdown, { DropdownDivider, DropdownItem } from '../components/ui/Dropdown'
import { EmptyState } from '../components/ui/EmptyState'
import { Skeleton } from '../components/ui/Skeleton'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import CourseFormModal from '../components/courses/CourseFormModal'
import CourseDetailsModal from '../components/courses/CourseDetailsModal'

const courseColors = ['#2563EB', '#7C3AED', '#0891B2', '#0D9488', '#EA580C', '#DC2626', '#DB2777', '#4F46E5']

function CourseCardSkeleton() {
  return (
    <div className="card overflow-hidden">
      <div className="h-1 bg-slate-100" />
      <div className="space-y-4 p-5">
        <div className="flex items-center gap-3">
          <Skeleton className="h-10 w-10 rounded-lg" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-2/3" />
            <Skeleton className="h-2.5 w-1/2" />
          </div>
        </div>
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-2 w-full" />
        <div className="flex justify-between">
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-5 w-16" />
        </div>
      </div>
    </div>
  )
}

export default function Courses() {
  const navigate = useNavigate()
  const { courses, addCourse, updateCourse, deleteCourse, toast } = useApp()
  const [search, setSearch] = useState('')
  const [department, setDepartment] = useState('all')
  const [semester, setSemester] = useState('all')
  const [sort, setSort] = useState('code')
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [viewing, setViewing] = useState(null)
  const [deleting, setDeleting] = useState(null)

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 400)
    return () => clearTimeout(timer)
  }, [])

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    const result = courses.filter((course) => {
      const matchesQuery =
        !query ||
        course.code.toLowerCase().includes(query) ||
        course.name.toLowerCase().includes(query) ||
        course.teacher.toLowerCase().includes(query)
      const matchesDepartment = department === 'all' || course.department === department
      const matchesSemester = semester === 'all' || course.semester === semester
      return matchesQuery && matchesDepartment && matchesSemester
    })
    return [...result].sort((a, b) => {
      if (sort === 'name') return a.name.localeCompare(b.name)
      if (sort === 'attendance') return b.attendanceRate - a.attendanceRate
      if (sort === 'enrolled') return b.enrolled - a.enrolled
      return a.code.localeCompare(b.code)
    })
  }, [courses, search, department, semester, sort])

  const hasFilters = search || department !== 'all' || semester !== 'all'

  const resetFilters = () => {
    setSearch('')
    setDepartment('all')
    setSemester('all')
  }

  const handleSubmit = (values) => {
    if (editing) {
      updateCourse(editing.id, values)
      toast.success('Course updated', `${values.code} — ${values.name} has been saved.`)
    } else {
      const newCourse = {
        id: `C-${String(Date.now()).slice(-4)}`,
        ...values,
        enrolled: 0,
        attendanceRate: 0,
        color: courseColors[courses.length % courseColors.length],
      }
      addCourse(newCourse)
      toast.success('Course created', `${values.code} is now available in the course catalogue.`)
    }
    setFormOpen(false)
    setEditing(null)
  }

  const handleDelete = () => {
    if (!deleting) return
    deleteCourse(deleting.id)
    toast.success('Course removed', `${deleting.code} has been removed from the catalogue.`)
    setDeleting(null)
  }

  const handleExport = () => {
    const rows = filtered.map((course) => ({
      'Course code': course.code,
      'Course name': course.name,
      Teacher: course.teacher,
      Department: course.department,
      Semester: course.semester,
      Credits: course.credits,
      Enrolled: course.enrolled,
      Capacity: course.capacity,
      'Attendance rate': `${course.attendanceRate}%`,
      Schedule: course.schedule,
      Room: course.room,
    }))
    const done = exportToCSV('smartattend-courses.csv', rows)
    if (done) toast.success('Export ready', `${rows.length} courses were exported.`)
    else toast.warning('Nothing to export', 'No courses match the current filters.')
  }

  return (
    <div>
      <PageHeader
        title="Course Management"
        description="Manage course offerings, teaching assignments, enrolment capacity and attendance performance."
        breadcrumb={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'Courses' }]}
        icon={BookOpen}
        actions={
          <>
            <Button variant="secondary" icon={Download} onClick={handleExport}>
              Export
            </Button>
            <Button
              icon={Plus}
              onClick={() => {
                setEditing(null)
                setFormOpen(true)
              }}
            >
              New course
            </Button>
          </>
        }
      />

      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'Active courses', value: courses.length, icon: BookOpen },
          { label: 'Total enrolment', value: courses.reduce((sum, course) => sum + course.enrolled, 0), icon: Users },
          {
            label: 'Average attendance',
            value: `${Math.round(courses.reduce((sum, course) => sum + course.attendanceRate, 0) / (courses.length || 1))}%`,
            icon: UserCheck,
          },
          { label: 'Departments', value: new Set(courses.map((course) => course.department)).size, icon: CalendarDays },
        ].map((item) => (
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

      <Card className="mb-4 p-3.5">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search by course code, name or teacher…"
            className="min-w-0 flex-1"
          />
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:flex">
            <select
              value={department}
              onChange={(event) => setDepartment(event.target.value)}
              className="select h-9 text-[12.5px] lg:w-[165px]"
              aria-label="Filter by department"
            >
              <option value="all">All departments</option>
              {DEPARTMENTS.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
            <select
              value={semester}
              onChange={(event) => setSemester(event.target.value)}
              className="select h-9 text-[12.5px] lg:w-[140px]"
              aria-label="Filter by semester"
            >
              <option value="all">All semesters</option>
              {SEMESTERS.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className="select h-9 text-[12.5px] lg:w-[160px]"
              aria-label="Sort courses"
            >
              <option value="code">Sort: course code</option>
              <option value="name">Sort: name</option>
              <option value="attendance">Sort: attendance</option>
              <option value="enrolled">Sort: enrolment</option>
            </select>
            <Button
              variant="ghost"
              size="sm"
              icon={RotateCcw}
              onClick={resetFilters}
              disabled={!hasFilters}
              className="h-9 justify-center"
            >
              Reset
            </Button>
          </div>
        </div>
      </Card>

      <div className="mb-3 flex items-center justify-between">
        <p className="text-[12px] text-muted">
          Showing <span className="font-semibold text-slate-700">{filtered.length}</span> of {courses.length} courses
        </p>
        <p className="hidden text-[11px] text-slate-400 sm:block">Fall 2026 · Undergraduate catalogue</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((item) => (
            <CourseCardSkeleton key={item} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={SearchX}
            title="No courses match your filters"
            description="Try a different search term, department or semester. You can also create a new course offering."
            action={
              <div className="flex gap-2">
                <Button variant="secondary" size="sm" icon={RotateCcw} onClick={resetFilters}>
                  Clear filters
                </Button>
                <Button size="sm" icon={Plus} onClick={() => setFormOpen(true)}>
                  New course
                </Button>
              </div>
            }
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((course) => (
            <Card key={course.id} className="group flex flex-col overflow-hidden transition hover:shadow-lift">
              <div className="h-1 shrink-0" style={{ backgroundColor: course.color }} />
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-start gap-3">
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold text-white"
                      style={{ backgroundColor: course.color }}
                    >
                      {course.code.slice(0, 2)}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[11px] font-semibold text-primary-600">{course.code}</span>
                        <span className="h-1 w-1 rounded-full bg-slate-300" />
                        <span className="text-[10.5px] text-slate-400">{course.credits} credits</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setViewing(course)}
                        className="mt-0.5 line-clamp-2 text-left text-[14px] font-semibold leading-snug text-ink transition hover:text-primary-700"
                      >
                        {course.name}
                      </button>
                    </div>
                  </div>
                  <Dropdown
                    width="w-48"
                    trigger={(toggle) => (
                      <button
                        type="button"
                        onClick={toggle}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                        aria-label={`Actions for ${course.code}`}
                      >
                        <MoreHorizontal size={17} />
                      </button>
                    )}
                  >
                    <DropdownItem icon={BookOpen} onClick={() => setViewing(course)}>
                      View details
                    </DropdownItem>
                    <DropdownItem
                      icon={Pencil}
                      onClick={() => {
                        setEditing(course)
                        setFormOpen(true)
                      }}
                    >
                      Edit course
                    </DropdownItem>
                    <DropdownItem
                      icon={UserCheck}
                      onClick={() => navigate(`/attendance?course=${encodeURIComponent(course.code)}`)}
                    >
                      Take attendance
                    </DropdownItem>
                    <DropdownDivider />
                    <DropdownItem icon={Trash2} danger onClick={() => setDeleting(course)}>
                      Delete course
                    </DropdownItem>
                  </Dropdown>
                </div>

                <div className="mt-3.5 flex items-center gap-2">
                  <Avatar name={course.teacher} size="xs" />
                  <span className="truncate text-[11.5px] text-slate-600">{course.teacher}</span>
                  <span className="ml-auto shrink-0 text-[10.5px] text-slate-400">{course.department}</span>
                </div>

                <div className="mt-3.5 space-y-1.5 text-[11px] text-slate-500">
                  <p className="flex items-center gap-1.5">
                    <CalendarDays size={12} className="shrink-0 text-slate-400" />
                    <span className="truncate">{course.schedule}</span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <MapPin size={12} className="shrink-0 text-slate-400" />
                    Room {course.room}
                  </p>
                </div>

                <div className="mt-4">
                  <div className="mb-1.5 flex items-center justify-between text-[10.5px]">
                    <span className="text-muted">Enrolment</span>
                    <span className="font-medium text-slate-600">
                      {course.enrolled} / {course.capacity}
                    </span>
                  </div>
                  <Progress
                    value={percent(course.enrolled, course.capacity)}
                    size="xs"
                    tone={percent(course.enrolled, course.capacity) > 90 ? 'warning' : 'primary'}
                  />
                </div>

                <div className="mt-auto flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
                  <div className="flex items-center gap-1.5">
                    <Badge
                      variant={course.attendanceRate >= 85 ? 'success' : course.attendanceRate >= 75 ? 'warning' : 'danger'}
                      dot
                    >
                      {course.attendanceRate}% attendance
                    </Badge>
                  </div>
                  <button
                    type="button"
                    onClick={() => setViewing(course)}
                    className="inline-flex items-center gap-1 text-[11.5px] font-medium text-primary-600 transition hover:text-primary-700"
                  >
                    Details <ArrowRight size={12} />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <CourseFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false)
          setEditing(null)
        }}
        course={editing}
        onSubmit={handleSubmit}
        existingCodes={courses.map((course) => course.code)}
      />

      <CourseDetailsModal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        course={viewing}
        onEdit={(course) => {
          setViewing(null)
          setEditing(course)
          setFormOpen(true)
        }}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        title="Delete course offering?"
        description={
          deleting
            ? `${deleting.code} — ${deleting.name} will be removed. Existing session and attendance records will be archived.`
            : ''
        }
        confirmLabel="Delete course"
      />
    </div>
  )
}
