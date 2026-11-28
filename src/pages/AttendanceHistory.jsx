import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CalendarDays,
  Download,
  History,
  Pencil,
  RotateCcw,
  ScanFace,
  Search,
  SearchX,
  UserCheck,
  UserPlus,
  UserX,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { ACADEMIC_YEARS, MAJORS, SOURCES } from '../data/constants'
import { cn, exportToCSV, formatDate, formatTime } from '../utils/helpers'
import PageHeader from '../components/ui/PageHeader'
import SearchInput from '../components/ui/SearchInput'
import Button from '../components/ui/Button'
import Badge, { AttendanceStatusBadge } from '../components/ui/Badge'
import Avatar from '../components/ui/Avatar'
import Pagination from '../components/ui/Pagination'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { TableSkeleton } from '../components/ui/Skeleton'

const PAGE_SIZE = 10

export default function AttendanceHistory() {
  const navigate = useNavigate()
  const { attendanceRecords, toast } = useApp()
  const [search, setSearch] = useState('')
  const [course, setCourse] = useState('all')
  const [major, setMajor] = useState('all')
  const [year, setYear] = useState('all')
  const [source, setSource] = useState('all')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 400)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    setPage(1)
  }, [search, course, major, year, source, from, to])

  const courses = useMemo(
    () => [...new Set(attendanceRecords.map((record) => record.courseCode))].sort(),
    [attendanceRecords],
  )

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return attendanceRecords.filter((record) => {
      const matchesQuery =
        !query ||
        record.studentName.toLowerCase().includes(query) ||
        record.studentId.toLowerCase().includes(query) ||
        record.courseCode.toLowerCase().includes(query) ||
        record.courseName.toLowerCase().includes(query)
      const matchesCourse = course === 'all' || record.courseCode === course
      const matchesMajor = major === 'all' || record.major === major
      const matchesYear = year === 'all' || record.year === year
      const matchesSource = source === 'all' || record.source === source
      const matchesFrom = !from || record.date >= from
      const matchesTo = !to || record.date <= to
      return (
        matchesQuery &&
        matchesCourse &&
        matchesMajor &&
        matchesYear &&
        matchesSource &&
        matchesFrom &&
        matchesTo
      )
    })
  }, [attendanceRecords, search, course, major, year, source, from, to])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const hasFilters = search || course !== 'all' || major !== 'all' || year !== 'all' || source !== 'all' || from || to

  const present = filtered.filter((record) => record.status === 'Present').length
  const late = filtered.filter((record) => record.status === 'Late').length
  const face = filtered.filter((record) => record.source === 'Face').length

  const resetFilters = () => {
    setSearch('')
    setCourse('all')
    setMajor('all')
    setYear('all')
    setSource('all')
    setFrom('')
    setTo('')
  }

  const handleExport = () => {
    const rows = filtered.map((record) => ({
      Date: record.date,
      'Student ID': record.studentId,
      Student: record.studentName,
      Course: record.courseCode,
      'Course name': record.courseName,
      Major: record.major,
      'Academic year': record.year,
      'Time in': record.timeIn,
      Source: record.source,
      Status: record.status,
      Confidence: record.confidence ? `${Math.round(record.confidence * 100)}%` : '—',
    }))
    const done = exportToCSV('smartattend-attendance-history.csv', rows)
    if (done) toast.success('Export ready', `${rows.length} attendance records were exported.`)
    else toast.warning('Nothing to export', 'No attendance records match the current filters.')
  }

  return (
    <div>
      <PageHeader
        title="Attendance History"
        description="Search and audit every attendance record, filter by course, major or source, and export reports for review."
        breadcrumb={[
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'Attendance', to: '/attendance' },
          { label: 'Attendance History' },
        ]}
        icon={History}
        actions={
          <>
            <Button variant="secondary" icon={Download} onClick={handleExport}>
              Export
            </Button>
            <Button icon={UserPlus} onClick={() => navigate('/attendance')}>
              Take attendance
            </Button>
          </>
        }
      />

      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'Matching records', value: filtered.length, icon: CalendarDays, tone: 'bg-primary-50 text-primary-600' },
          { label: 'Present', value: present, icon: UserCheck, tone: 'bg-green-50 text-success' },
          { label: 'Late', value: late, icon: CalendarDays, tone: 'bg-amber-50 text-warning' },
          { label: 'Face check-ins', value: face, icon: ScanFace, tone: 'bg-sky-50 text-sky-600' },
        ].map((item) => (
          <div key={item.label} className="card flex items-center gap-3 p-4">
            <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-lg', item.tone)}>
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
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-4">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search by student name, ID or course…"
            className="xl:col-span-2"
          />
          <select
            value={course}
            onChange={(event) => setCourse(event.target.value)}
            className="select h-10 text-[12.5px]"
            aria-label="Filter by course"
          >
            <option value="all">All courses</option>
            {courses.map((code) => (
              <option key={code}>{code}</option>
            ))}
          </select>
          <select
            value={major}
            onChange={(event) => setMajor(event.target.value)}
            className="select h-10 text-[12.5px]"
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
            className="select h-10 text-[12.5px]"
            aria-label="Filter by academic year"
          >
            <option value="all">All academic years</option>
            {ACADEMIC_YEARS.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
          <select
            value={source}
            onChange={(event) => setSource(event.target.value)}
            className="select h-10 text-[12.5px]"
            aria-label="Filter by attendance source"
          >
            <option value="all">All sources</option>
            {SOURCES.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={from}
              onChange={(event) => setFrom(event.target.value)}
              className="input h-10 min-w-0 text-[12px]"
              aria-label="From date"
              title="From date"
            />
            <span className="text-[11px] text-slate-400">to</span>
            <input
              type="date"
              value={to}
              onChange={(event) => setTo(event.target.value)}
              className="input h-10 min-w-0 text-[12px]"
              aria-label="To date"
              title="To date"
            />
          </div>
          <Button
            variant="ghost"
            size="sm"
            icon={RotateCcw}
            onClick={resetFilters}
            disabled={!hasFilters}
            className="h-10 justify-center"
          >
            Reset filters
          </Button>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-3.5 sm:px-6">
          <div>
            <h2 className="section-title">Attendance records</h2>
            <p className="section-subtitle">Immutable audit log · newest first</p>
          </div>
          <Badge variant="neutral">{filtered.length} records</Badge>
        </div>

        {loading ? (
          <TableSkeleton rows={8} columns={7} />
        ) : visible.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No attendance records found"
            description="No records match the selected filters or date range. Try widening the date range or clearing filters."
            action={
              <div className="flex gap-2">
                <Button variant="secondary" size="sm" icon={RotateCcw} onClick={resetFilters}>
                  Clear filters
                </Button>
                <Button size="sm" icon={UserPlus} onClick={() => navigate('/attendance')}>
                  Take attendance
                </Button>
              </div>
            }
          />
        ) : (
          <div className="table-wrap">
            <table className="table min-w-[1000px]">
              <thead>
                <tr>
                  <th className="th pl-5 sm:pl-6">Date</th>
                  <th className="th">Student</th>
                  <th className="th">Course</th>
                  <th className="th">Major / Year</th>
                  <th className="th">Time in</th>
                  <th className="th">Source</th>
                  <th className="th">Confidence</th>
                  <th className="th pr-5 sm:pr-6">Status</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((record) => (
                  <tr key={record.id} className="transition hover:bg-slate-50/60">
                    <td className="td pl-5 sm:pl-6">
                      <p className="text-[12.5px] font-medium text-slate-700">{formatDate(record.date)}</p>
                      <p className="mt-0.5 text-[10px] text-muted">
                        {new Date(`${record.date}T00:00:00`).toLocaleDateString('en-US', { weekday: 'short' })}
                      </p>
                    </td>
                    <td className="td">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={record.studentName} size="sm" />
                        <div className="min-w-0">
                          <p className="truncate text-[12px] font-semibold text-ink">{record.studentName}</p>
                          <p className="mt-0.5 font-mono text-[10px] text-muted">{record.studentId}</p>
                        </div>
                      </div>
                    </td>
                    <td className="td">
                      <p className="text-[12px] font-medium text-slate-700">{record.courseCode}</p>
                      <p className="mt-0.5 max-w-[170px] truncate text-[10px] text-muted">{record.courseName}</p>
                    </td>
                    <td className="td">
                      <p className="text-[12px] text-slate-600">{record.major}</p>
                      <p className="mt-0.5 text-[10px] text-muted">{record.year}</p>
                    </td>
                    <td className="td text-[12px]">{formatTime(record.timeIn)}</td>
                    <td className="td">
                      {record.source === 'Face' ? (
                        <Badge variant="primary" icon={ScanFace}>
                          Face
                        </Badge>
                      ) : (
                        <Badge variant="neutral" icon={Pencil}>
                          Manual
                        </Badge>
                      )}
                    </td>
                    <td className="td">
                      {record.confidence ? (
                        <span className="inline-flex items-center gap-1.5">
                          <span className="h-1.5 w-10 overflow-hidden rounded-full bg-slate-100">
                            <span
                              className="block h-full rounded-full bg-primary-500"
                              style={{ width: `${record.confidence * 100}%` }}
                            />
                          </span>
                          <span className="text-[11px] font-medium text-slate-600">
                            {Math.round(record.confidence * 100)}%
                          </span>
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-400">—</span>
                      )}
                    </td>
                    <td className="td pr-5 sm:pr-6">
                      <AttendanceStatusBadge status={record.status} />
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
              label="records"
            />
          </div>
        )}
      </Card>
    </div>
  )
}
