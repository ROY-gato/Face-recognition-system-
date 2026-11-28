import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Download,
  Eye,
  GraduationCap,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  Users,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { ACADEMIC_YEARS, DEPARTMENTS, MAJORS } from '../data/constants'
import { exportToCSV } from '../utils/helpers'
import PageHeader from '../components/ui/PageHeader'
import SearchInput from '../components/ui/SearchInput'
import Button from '../components/ui/Button'
import Badge, { FaceStatusBadge } from '../components/ui/Badge'
import Avatar from '../components/ui/Avatar'
import Pagination from '../components/ui/Pagination'
import Tabs from '../components/ui/Tabs'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { TableSkeleton } from '../components/ui/Skeleton'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import StudentFormModal from '../components/students/StudentFormModal'
import StudentDetailsModal from '../components/students/StudentDetailsModal'

const PAGE_SIZE = 8

const faceTabs = [
  { id: 'all', label: 'All students' },
  { id: 'registered', label: 'Registered' },
  { id: 'pending', label: 'Pending' },
  { id: 'not-registered', label: 'Not registered' },
]

export default function Students() {
  const { students, addStudent, updateStudent, deleteStudent, toast } = useApp()
  const [params] = useSearchParams()
  const [search, setSearch] = useState(params.get('q') || '')
  const [department, setDepartment] = useState('all')
  const [major, setMajor] = useState('all')
  const [year, setYear] = useState('all')
  const [faceTab, setFaceTab] = useState('all')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [viewing, setViewing] = useState(null)
  const [deleting, setDeleting] = useState(null)

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 400)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    const q = params.get('q')
    if (q != null) setSearch(q)
  }, [params])

  useEffect(() => {
    setPage(1)
  }, [search, department, major, year, faceTab])

  const counts = useMemo(
    () => ({
      all: students.length,
      registered: students.filter((s) => s.faceStatus === 'registered').length,
      pending: students.filter((s) => s.faceStatus === 'pending').length,
      'not-registered': students.filter((s) => s.faceStatus === 'not-registered').length,
    }),
    [students],
  )

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return students.filter((student) => {
      const matchesQuery =
        !query ||
        student.name.toLowerCase().includes(query) ||
        student.id.toLowerCase().includes(query) ||
        student.email.toLowerCase().includes(query) ||
        student.major.toLowerCase().includes(query)
      const matchesDepartment = department === 'all' || student.department === department
      const matchesMajor = major === 'all' || student.major === major
      const matchesYear = year === 'all' || student.year === year
      const matchesFace = faceTab === 'all' || student.faceStatus === faceTab
      return matchesQuery && matchesDepartment && matchesMajor && matchesYear && matchesFace
    })
  }, [students, search, department, major, year, faceTab])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const hasFilters = search || department !== 'all' || major !== 'all' || year !== 'all' || faceTab !== 'all'

  const resetFilters = () => {
    setSearch('')
    setDepartment('all')
    setMajor('all')
    setYear('all')
    setFaceTab('all')
  }

  const handleSubmit = (values) => {
    if (editing) {
      updateStudent(editing.id, values)
      toast.success('Student updated', `${values.name}’s record has been saved.`)
    } else {
      addStudent(values)
      toast.success('Student added', `${values.name} has been added to the student directory.`)
    }
    setFormOpen(false)
    setEditing(null)
  }

  const handleDelete = () => {
    if (!deleting) return
    deleteStudent(deleting.id)
    toast.success('Student removed', `${deleting.name} and associated attendance links were removed.`)
    setDeleting(null)
    if (viewing?.id === deleting.id) setViewing(null)
  }

  const handleExport = () => {
    const rows = filtered.map((student) => ({
      'Student ID': student.id,
      'Full name': student.name,
      Email: student.email,
      Major: student.major,
      Department: student.department,
      'Academic year': student.year,
      'Face registration': student.faceStatus,
      'Attendance rate': `${student.attendanceRate}%`,
    }))
    const done = exportToCSV('smartattend-students.csv', rows)
    if (done) toast.success('Export ready', `${rows.length} student records were exported.`)
    else toast.warning('Nothing to export', 'Adjust the filters to include at least one student.')
  }

  return (
    <div>
      <PageHeader
        title="Student Management"
        description="Browse, search and maintain student records, academic details and face enrolment status."
        breadcrumb={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'Students' }]}
        icon={GraduationCap}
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
              Add student
            </Button>
          </>
        }
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Tabs
          items={faceTabs.map((tab) => ({ ...tab, count: counts[tab.id] }))}
          value={faceTab}
          onChange={setFaceTab}
          variant="underline"
          className="border-b-0"
        />
        <p className="hidden text-[11.5px] text-muted sm:block">
          {filtered.length} of {students.length} students
        </p>
      </div>

      <Card className="mb-4 p-3.5">
        <div className="flex flex-col gap-2.5 xl:flex-row xl:items-center">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search by name, student ID, email or major…"
            className="min-w-0 flex-1"
          />
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:flex">
            <select
              value={department}
              onChange={(event) => setDepartment(event.target.value)}
              className="select h-9 text-[12.5px] xl:w-[170px]"
              aria-label="Filter by department"
            >
              <option value="all">All departments</option>
              {DEPARTMENTS.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
            <select
              value={major}
              onChange={(event) => setMajor(event.target.value)}
              className="select h-9 text-[12.5px] xl:w-[180px]"
              aria-label="Filter by major"
            >
              <option value="all">All majors</option>
              {MAJORS.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
            <select
              value={year}
              onChange={(event) => setYear(event.target.value)}
              className="select h-9 text-[12.5px] xl:w-[130px]"
              aria-label="Filter by academic year"
            >
              <option value="all">All years</option>
              {ACADEMIC_YEARS.map((item) => (
                <option key={item}>{item}</option>
              ))}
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

      <Card className="overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5 sm:px-6">
          <div>
            <h2 className="section-title">Student directory</h2>
            <p className="section-subtitle">Fall 2026 enrolment records</p>
          </div>
          <Badge variant="neutral" icon={Users}>
            {filtered.length} results
          </Badge>
        </div>

        {loading ? (
          <TableSkeleton rows={7} columns={6} />
        ) : visible.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No students found"
            description="No student records match the current search and filters. Try adjusting them or add a new student."
            action={
              <div className="flex gap-2">
                <Button variant="secondary" size="sm" onClick={resetFilters} icon={RotateCcw}>
                  Clear filters
                </Button>
                <Button size="sm" icon={Plus} onClick={() => setFormOpen(true)}>
                  Add student
                </Button>
              </div>
            }
          />
        ) : (
          <div className="table-wrap">
            <table className="table min-w-[900px]">
              <thead>
                <tr>
                  <th className="th pl-5 sm:pl-6">Student</th>
                  <th className="th">Student ID</th>
                  <th className="th">Major</th>
                  <th className="th">Academic year</th>
                  <th className="th">Department</th>
                  <th className="th">Face registration</th>
                  <th className="th pr-5 text-right sm:pr-6">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((student) => (
                  <tr key={student.id} className="group transition hover:bg-slate-50/60">
                    <td className="td pl-5 sm:pl-6">
                      <button
                        type="button"
                        onClick={() => setViewing(student)}
                        className="flex items-center gap-3 text-left"
                      >
                        <Avatar name={student.name} size="md" />
                        <span className="min-w-0">
                          <span className="block truncate text-[13px] font-semibold text-ink transition group-hover:text-primary-700">
                            {student.name}
                          </span>
                          <span className="mt-0.5 block max-w-[210px] truncate text-[11px] text-muted">
                            {student.email}
                          </span>
                        </span>
                      </button>
                    </td>
                    <td className="td font-mono text-[12px] text-slate-500">{student.id}</td>
                    <td className="td text-[12.5px]">{student.major}</td>
                    <td className="td">
                      <Badge variant="outline">{student.year}</Badge>
                    </td>
                    <td className="td text-[12.5px]">{student.department}</td>
                    <td className="td">
                      <FaceStatusBadge status={student.faceStatus} />
                    </td>
                    <td className="td pr-5 sm:pr-6">
                      <div className="flex items-center justify-end gap-0.5">
                        <button
                          type="button"
                          onClick={() => setViewing(student)}
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-primary-50 hover:text-primary-600"
                          title="View details"
                          aria-label={`View ${student.name}`}
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditing(student)
                            setFormOpen(true)
                          }}
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                          title="Edit student"
                          aria-label={`Edit ${student.name}`}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleting(student)}
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-danger"
                          title="Delete student"
                          aria-label={`Delete ${student.name}`}
                        >
                          <Trash2 size={15} />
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
              label="students"
            />
          </div>
        )}
      </Card>

      <StudentFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false)
          setEditing(null)
        }}
        student={editing}
        onSubmit={handleSubmit}
        existingIds={students.map((s) => s.id)}
      />

      <StudentDetailsModal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        student={viewing}
        onEdit={(student) => {
          setViewing(null)
          setEditing(student)
          setFormOpen(true)
        }}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        title="Delete student record?"
        description={
          deleting
            ? `${deleting.name} (${deleting.id}) will be removed from the directory. Attendance history will be retained for audit purposes.`
            : ''
        }
        confirmLabel="Delete student"
      />
    </div>
  )
}
