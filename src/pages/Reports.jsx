import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  Award,
  BarChart3,
  CalendarDays,
  Download,
  GraduationCap,
  SearchX,
  TrendingUp,
  Users,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import {
  attendanceTrend,
  courseRates,
  majorStats,
  monthlyData,
  studentAttendanceHistory,
  weeklyData,
} from '../data/mockData'
import { cn, exportToCSV, percent } from '../utils/helpers'
import PageHeader from '../components/ui/PageHeader'
import StatCard from '../components/ui/StatCard'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import Avatar from '../components/ui/Avatar'
import Progress from '../components/ui/Progress'
import SearchInput from '../components/ui/SearchInput'
import Tabs from '../components/ui/Tabs'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { ChartSkeleton, TableSkeleton } from '../components/ui/Skeleton'
import ReportTrendChart from '../components/charts/ReportTrendChart'
import CourseAttendanceChart from '../components/charts/CourseAttendanceChart'
import MajorAttendanceChart from '../components/charts/MajorAttendanceChart'

const shortMajors = {
  'Computer Science': 'CS',
  'Software Engineering': 'SE',
  'Information Technology': 'IT',
  'Data Science': 'DS',
  'Cyber Security': 'CY',
}

const periodTabs = [
  { id: 'daily', label: 'Daily' },
  { id: 'weekly', label: 'Weekly' },
  { id: 'monthly', label: 'Monthly' },
]

const periodMeta = {
  daily: {
    title: 'Daily attendance overview',
    subtitle: 'Attendance rate across the last 14 teaching days',
    data: attendanceTrend.map((item) => ({ label: item.label, rate: item.rate })),
    color: '#2563EB',
  },
  weekly: {
    title: 'Weekly attendance overview',
    subtitle: 'Average attendance rate across the last 6 weeks',
    data: weeklyData,
    color: '#2563EB',
  },
  monthly: {
    title: 'Monthly attendance overview',
    subtitle: 'Average attendance rate across the last 8 months',
    data: monthlyData,
    color: '#1D4ED8',
  },
}

function rateTone(rate) {
  if (rate >= 85) return 'success'
  if (rate >= 75) return 'warning'
  return 'danger'
}

function rateBadge(rate) {
  if (rate >= 85) return { label: 'On track', variant: 'success' }
  if (rate >= 75) return { label: 'Monitor', variant: 'warning' }
  return { label: 'At risk', variant: 'danger' }
}

export default function Reports() {
  const { toast } = useApp()
  const [period, setPeriod] = useState('weekly')
  const [studentSearch, setStudentSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 450)
    return () => clearTimeout(timer)
  }, [])

  const meta = periodMeta[period]
  const majorChartData = majorStats.map((item) => ({ ...item, short: shortMajors[item.major] || item.major.slice(0, 2) }))
  const overallRate = Math.round(courseRates.reduce((sum, course) => sum + course.rate, 0) / courseRates.length)
  const bestCourse = courseRates[0]

  const filteredHistory = useMemo(() => {
    const query = studentSearch.trim().toLowerCase()
    if (!query) return studentAttendanceHistory
    return studentAttendanceHistory.filter(
      (student) =>
        student.name.toLowerCase().includes(query) ||
        student.id.toLowerCase().includes(query) ||
        student.major.toLowerCase().includes(query),
    )
  }, [studentSearch])

  const exportCourseReport = () => {
    const rows = courseRates.map((course) => ({
      'Course code': course.code,
      'Course name': course.name,
      'Attendance rate (%)': course.rate,
    }))
    const done = exportToCSV('smartattend-course-attendance-report.csv', rows)
    if (done) toast.success('Report exported', 'Course attendance report has been downloaded.')
  }

  const exportStudentHistory = () => {
    const rows = filteredHistory.map((student) => ({
      'Student ID': student.id,
      Student: student.name,
      Major: student.major,
      'Academic year': student.year,
      Attended: student.attended,
      Total: student.total,
      'Attendance rate (%)': student.rate,
    }))
    const done = exportToCSV('smartattend-student-attendance.csv', rows)
    if (done) toast.success('Student report exported', `${rows.length} student records were exported.`)
    else toast.warning('Nothing to export', 'No student records match your search.')
  }

  return (
    <div>
      <PageHeader
        title="Reports & Statistics"
        description="Analyse attendance performance over time, by course and by major. Export data for academic review."
        breadcrumb={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'Reports & Statistics' }]}
        icon={BarChart3}
        actions={
          <>
            <select className="select h-10 w-auto min-w-[150px] text-[13px]" aria-label="Report period">
              <option>Fall 2026 semester</option>
              <option>Spring 2026 semester</option>
              <option>Academic year 2026</option>
            </select>
            <Button icon={Download} onClick={exportCourseReport}>
              Export report
            </Button>
          </>
        }
      />

      <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Overall attendance"
          value={`${overallRate}%`}
          icon={TrendingUp}
          tone="primary"
          delta={1.8}
          deltaLabel="vs last month"
          footer={
            <div className="mt-3.5">
              <Progress value={overallRate} size="xs" />
            </div>
          }
        />
        <StatCard
          label="Sessions held"
          value="428"
          icon={CalendarDays}
          tone="navy"
          delta={3.4}
          deltaLabel="vs last month"
          footer={<p className="mt-3.5 border-t border-slate-100 pt-3 text-[10.5px] text-muted">32 courses · 5 departments</p>}
        />
        <StatCard
          label="Best performing course"
          value={bestCourse?.code || 'DS340'}
          icon={Award}
          tone="success"
          hint={`${bestCourse?.rate || 94}% attendance rate`}
          footer={
            <p className="mt-3.5 truncate border-t border-slate-100 pt-3 text-[10.5px] text-muted">
              {bestCourse?.name || 'Data Visualization'}
            </p>
          }
        />
        <StatCard
          label="At-risk students"
          value="38"
          icon={AlertTriangle}
          tone="warning"
          hint="below 75% threshold"
          footer={
            <p className="mt-3.5 border-t border-slate-100 pt-3 text-[10.5px] text-muted">
              3.0% of active enrolment
            </p>
          }
        />
      </div>

      {loading ? (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            <div className="card card-pad lg:col-span-2">
              <ChartSkeleton height={280} />
            </div>
            <div className="card card-pad">
              <ChartSkeleton height={280} />
            </div>
          </div>
          <Card>
            <TableSkeleton rows={6} columns={6} />
          </Card>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader
                title={meta.title}
                subtitle={meta.subtitle}
                action={<Tabs items={periodTabs} value={period} onChange={setPeriod} />}
              />
              <CardBody className="pt-0">
                <ReportTrendChart data={meta.data} height={300} color={meta.color} />
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-[10.5px] text-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-success" />
                    Target attendance threshold: 75%
                  </span>
                  <span>Updated 2 minutes ago</span>
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardHeader
                title="Statistics by major"
                subtitle="Average attendance by degree programme"
                action={<Badge variant="primary">5 majors</Badge>}
              />
              <CardBody className="pt-0">
                <MajorAttendanceChart data={majorChartData} height={218} />
                <div className="mt-3 space-y-2 border-t border-slate-100 pt-3">
                  {majorStats.map((item) => (
                    <div key={item.major} className="flex items-center gap-2.5">
                      <span className="flex h-5 w-7 items-center justify-center rounded bg-slate-100 text-[9px] font-bold text-slate-500">
                        {shortMajors[item.major]}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-[11.5px] text-slate-600">{item.major}</span>
                      <span className="text-[10px] text-slate-400">{item.students}</span>
                      <span className="w-8 text-right text-[11px] font-semibold text-ink">{item.rate}%</span>
                    </div>
                  ))}
                </div>
              </CardBody>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader
                title="Attendance rate per course"
                subtitle="Semester average for every active course offering"
                action={
                  <Button variant="ghost" size="sm" icon={Download} onClick={exportCourseReport}>
                    CSV
                  </Button>
                }
              />
              <CardBody className="pt-0">
                <CourseAttendanceChart data={courseRates} height={340} />
              </CardBody>
            </Card>

            <Card>
              <CardHeader title="Course ranking" subtitle="Highest attendance this semester" />
              <CardBody className="pt-0">
                <div className="space-y-3">
                  {courseRates.slice(0, 5).map((course, index) => {
                    const badge = rateBadge(course.rate)
                    return (
                      <div key={course.code}>
                        <div className="mb-1 flex items-center gap-2">
                          <span
                            className={cn(
                              'flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[9px] font-bold',
                              index === 0
                                ? 'bg-amber-100 text-amber-700'
                                : index === 1
                                  ? 'bg-slate-200 text-slate-600'
                                  : 'bg-slate-100 text-slate-500',
                            )}
                          >
                            {index + 1}
                          </span>
                          <span className="flex-1 truncate text-[11.5px] font-semibold text-ink">
                            {course.code}
                            <span className="ml-1.5 font-normal text-muted">{course.name}</span>
                          </span>
                          <Badge variant={badge.variant} className="px-1.5 py-0 text-[9px]">
                            {course.rate}%
                          </Badge>
                        </div>
                        <div className="ml-7">
                          <Progress value={course.rate} tone={rateTone(course.rate)} size="xs" />
                        </div>
                      </div>
                    )
                  })}
                </div>
                <div className="mt-4 rounded-lg bg-primary-50/60 p-3">
                  <p className="text-[10.5px] leading-relaxed text-primary-800/80">
                    Courses below <span className="font-semibold">75%</span> are flagged for academic review. IT210 is
                    closest to the threshold this term.
                  </p>
                </div>
              </CardBody>
            </Card>
          </div>

          <Card className="overflow-hidden">
            <CardHeader
              title="Student attendance history"
              subtitle="Aggregated attendance per student for the selected semester"
              action={
                <div className="flex items-center gap-2">
                  <SearchInput
                    value={studentSearch}
                    onChange={setStudentSearch}
                    placeholder="Search students…"
                    className="w-full sm:w-[220px]"
                  />
                  <Button variant="secondary" size="sm" icon={Download} onClick={exportStudentHistory}>
                    Export
                  </Button>
                </div>
              }
            />
            <div className="table-wrap">
              <table className="table min-w-[860px]">
                <thead>
                  <tr>
                    <th className="th pl-5 sm:pl-6">Student</th>
                    <th className="th">Major</th>
                    <th className="th">Academic year</th>
                    <th className="th">Sessions attended</th>
                    <th className="th">Attendance rate</th>
                    <th className="th">Standing</th>
                    <th className="th pr-5 sm:pr-6 text-right">Trend</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredHistory.map((student) => {
                    const badge = rateBadge(student.rate)
                    return (
                      <tr key={student.id} className="transition hover:bg-slate-50/60">
                        <td className="td pl-5 sm:pl-6">
                          <div className="flex items-center gap-2.5">
                            <Avatar name={student.name} size="sm" />
                            <div className="min-w-0">
                              <p className="truncate text-[12px] font-semibold text-ink">{student.name}</p>
                              <p className="mt-0.5 font-mono text-[10px] text-muted">{student.id}</p>
                            </div>
                          </div>
                        </td>
                        <td className="td text-[12px]">{student.major}</td>
                        <td className="td">
                          <Badge variant="outline">{student.year}</Badge>
                        </td>
                        <td className="td text-[12px]">
                          <span className="font-semibold text-slate-700">{student.attended}</span>
                          <span className="text-muted"> / {student.total}</span>
                        </td>
                        <td className="td">
                          <div className="flex items-center gap-2">
                            <div className="w-20">
                              <Progress value={student.rate} tone={rateTone(student.rate)} size="xs" />
                            </div>
                            <span className="text-[11.5px] font-semibold text-slate-700">{student.rate}%</span>
                          </div>
                        </td>
                        <td className="td">
                          <Badge variant={badge.variant} dot>
                            {badge.label}
                          </Badge>
                        </td>
                        <td className="td pr-5 text-right sm:pr-6">
                          <span
                            className={cn(
                              'text-[11px] font-medium',
                              student.rate >= 85 ? 'text-success' : student.rate >= 75 ? 'text-warning' : 'text-danger',
                            )}
                          >
                            {student.rate >= 85 ? 'Improving' : student.rate >= 75 ? 'Stable' : 'Declining'}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            {filteredHistory.length === 0 && (
              <EmptyState
                icon={SearchX}
                title="No students found"
                description="No student attendance history matches your search."
                className="py-10"
              />
            )}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-5 py-3 text-[10.5px] text-muted sm:px-6">
              <span>
                Showing {filteredHistory.length} of {studentAttendanceHistory.length} students · 40 sessions in the
                reporting window
              </span>
              <span className="inline-flex items-center gap-1">
                <Users size={12} /> {percent(filteredHistory.filter((s) => s.rate >= 75).length, filteredHistory.length)}% above threshold
              </span>
            </div>
          </Card>

          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-[10.5px] leading-relaxed text-muted">
            <GraduationCap size={15} className="shrink-0 text-primary-500" />
            Reports are generated from attendance records captured through face recognition and manual entry. Data is
            refreshed after each completed session.
          </div>
        </div>
      )}
    </div>
  )
}
