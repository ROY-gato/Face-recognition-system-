import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CalendarDays,
  CalendarPlus,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Download,
  GraduationCap,
  Info,
  MapPin,
  ScanFace,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import {
  attendanceDistribution,
  attendanceTrend,
  courseRates,
  dashboardStats,
  quickActions,
  recentActivity,
} from '../data/mockData'
import {
  cn,
  exportToCSV,
  formatDate,
  formatDateShort,
  formatTime,
  percent,
  todayISO,
} from '../utils/helpers'
import PageHeader from '../components/ui/PageHeader'
import StatCard from '../components/ui/StatCard'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import Progress from '../components/ui/Progress'
import Avatar from '../components/ui/Avatar'
import { Skeleton, ChartSkeleton } from '../components/ui/Skeleton'
import AttendanceTrendChart from '../components/charts/AttendanceTrendChart'
import AttendanceDistributionChart from '../components/charts/AttendanceDistributionChart'
import CourseAttendanceChart from '../components/charts/CourseAttendanceChart'
import { ChartLegend } from '../components/charts/ChartTooltip'

const actionIcons = {
  '/attendance': UserCheck,
  '/face-registration': ScanFace,
  '/students': UserPlus,
  '/sessions': CalendarPlus,
  '/reports': Download,
}

const activityStyles = {
  success: { icon: CheckCircle2, classes: 'bg-green-50 text-success' },
  info: { icon: Info, classes: 'bg-primary-50 text-primary-600' },
  warning: { icon: AlertTriangle, classes: 'bg-amber-50 text-warning' },
}

function UpcomingSession({ session }) {
  const date = new Date(`${session.date}T00:00:00`)
  return (
    <Link
      to="/sessions"
      className="flex items-start gap-3 rounded-lg border border-transparent px-2.5 py-2.5 transition hover:border-slate-200 hover:bg-slate-50/70"
    >
      <div className="flex w-10 shrink-0 flex-col items-center rounded-lg border border-slate-200 bg-white py-1.5 shadow-sm">
        <span className="text-[9px] font-bold uppercase tracking-wider text-primary-600">
          {date.toLocaleDateString('en-US', { month: 'short' })}
        </span>
        <span className="text-[15px] font-bold leading-tight text-ink">{date.getDate()}</span>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <p className="truncate text-[12.5px] font-semibold text-ink">{session.courseCode}</p>
          <span className="h-1 w-1 rounded-full bg-slate-300" />
          <p className="truncate text-[11px] text-muted">{session.room}</p>
          {session.status === 'live' && <Badge variant="success" dot className="ml-auto px-1.5 py-0 text-[10px]">Live</Badge>}
        </div>
        <p className="mt-0.5 truncate text-[11.5px] text-slate-500">{session.courseName}</p>
        <p className="mt-1 flex items-center gap-1 text-[10.5px] text-slate-400">
          <Clock3 size={11} />
          {formatTime(session.start)} – {formatTime(session.end)}
        </p>
      </div>
    </Link>
  )
}

export default function Dashboard() {
  const navigate = useNavigate()
  const { sessions, toast } = useApp()
  const [loading, setLoading] = useState(true)
  const [range, setRange] = useState('week')

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 550)
    return () => clearTimeout(timer)
  }, [])

  const upcoming = useMemo(
    () =>
      [...sessions]
        .filter((session) => session.status !== 'completed')
        .sort((a, b) => `${a.date}${a.start}`.localeCompare(`${b.date}${b.start}`))
        .slice(0, 4),
    [sessions],
  )

  const todaysSessions = sessions.filter((session) => session.date === todayISO())

  const exportOverview = () => {
    const rows = attendanceTrend.map((item) => ({
      Date: item.date,
      'Attendance rate (%)': item.rate,
      'Previous period (%)': item.previous,
    }))
    exportToCSV('smartattend-attendance-overview.csv', rows)
    toast.success('Report exported', 'Attendance overview has been downloaded as a CSV file.')
  }

  const today = new Date()

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="A live overview of student attendance, sessions and recognition activity across the university."
        breadcrumb={[{ label: 'Home', to: '/dashboard' }, { label: 'Dashboard' }]}
        meta={
          <>
            <span className="inline-flex items-center gap-1.5 text-[12px] text-muted">
              <CalendarDays size={13} />
              {today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
            </span>
            <span className="h-1 w-1 rounded-full bg-slate-300" />
            <span className="inline-flex items-center gap-1.5 text-[12px] text-success">
              <span className="h-1.5 w-1.5 rounded-full bg-success" />
              All recognition stations online
            </span>
          </>
        }
        actions={
          <>
            <select
              value={range}
              onChange={(event) => setRange(event.target.value)}
              className="select h-10 w-auto min-w-[140px] text-[13px]"
              aria-label="Dashboard date range"
            >
              <option value="week">This week</option>
              <option value="month">This month</option>
              <option value="semester">This semester</option>
            </select>
            <Button variant="secondary" icon={Download} onClick={exportOverview}>
              Export
            </Button>
            <Button icon={UserCheck} onClick={() => navigate('/attendance')}>
              Take attendance
            </Button>
          </>
        }
      />

      {loading ? (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((item) => (
              <div key={item} className="card space-y-4 p-5">
                <Skeleton className="h-3 w-1/3" />
                <Skeleton className="h-7 w-1/2" />
                <Skeleton className="h-3 w-2/3" />
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            <div className="card card-pad lg:col-span-2">
              <Skeleton className="mb-6 h-4 w-1/3" />
              <ChartSkeleton />
            </div>
            <div className="card card-pad">
              <Skeleton className="mb-6 h-4 w-1/2" />
              <div className="mx-auto h-40 w-40 animate-pulse rounded-full bg-slate-100" />
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {/* KPI cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total students"
              value={dashboardStats.totalStudents.toLocaleString()}
              icon={GraduationCap}
              tone="primary"
              delta={dashboardStats.totalStudentsDelta}
              deltaLabel="vs last semester"
              footer={
                <div className="mt-3.5 border-t border-slate-100 pt-3">
                  <div className="mb-1.5 flex items-center justify-between text-[10.5px]">
                    <span className="text-muted">Face registered</span>
                    <span className="font-semibold text-slate-600">
                      {dashboardStats.faceRegistered.toLocaleString()} · {dashboardStats.faceRegisteredRate}%
                    </span>
                  </div>
                  <Progress value={dashboardStats.faceRegisteredRate} size="xs" />
                </div>
              }
            />
            <StatCard
              label="Total courses"
              value={dashboardStats.totalCourses}
              icon={BookOpen}
              tone="navy"
              delta={dashboardStats.totalCoursesDelta}
              deltaLabel="new this term"
              footer={
                <p className="mt-3.5 border-t border-slate-100 pt-3 text-[10.5px] text-muted">
                  Across 5 departments · Fall 2026
                </p>
              }
            />
            <StatCard
              label="Today’s classes"
              value={dashboardStats.todaysClasses}
              icon={CalendarDays}
              tone="info"
              hint={`${todaysSessions.filter((s) => s.status === 'live').length} in progress · ${todaysSessions.filter((s) => s.status === 'upcoming').length} upcoming`}
              footer={
                <p className="mt-3.5 border-t border-slate-100 pt-3 text-[10.5px] text-muted">
                  Next: {todaysSessions.find((s) => s.status === 'upcoming')?.courseCode || 'CS405'} ·{' '}
                  {formatTime(todaysSessions.find((s) => s.status === 'upcoming')?.start || '14:00')}
                </p>
              }
            />
            <StatCard
              label="Today’s attendance rate"
              value={`${dashboardStats.todaysRate}%`}
              icon={UserCheck}
              tone="success"
              delta={dashboardStats.todaysRateDelta}
              deltaLabel="vs yesterday"
              footer={
                <div className="mt-3.5 border-t border-slate-100 pt-3">
                  <Progress value={dashboardStats.todaysRate} tone="success" size="xs" />
                  <p className="mt-1.5 text-[10.5px] text-muted">1,142 present · 106 absent of 1,248</p>
                </div>
              }
            />
          </div>

          {/* Trend + distribution */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader
                title="Attendance trends"
                subtitle="Daily attendance rate over the last 14 teaching days"
                action={
                  <ChartLegend
                    items={[
                      { label: 'This period', color: '#2563EB' },
                      { label: 'Previous period', color: '#CBD5E1' },
                    ]}
                  />
                }
              />
              <CardBody className="pt-0">
                <AttendanceTrendChart data={attendanceTrend} />
              </CardBody>
            </Card>

            <Card>
              <CardHeader
                title="Attendance distribution"
                subtitle="All sessions this week"
                action={<Badge variant="primary">Week 48</Badge>}
              />
              <CardBody className="pt-1">
                <AttendanceDistributionChart data={attendanceDistribution} />
                <div className="mt-4 rounded-lg bg-slate-50 px-3 py-2.5 text-[11px] leading-relaxed text-muted">
                  Present rate improved by <span className="font-semibold text-success">1.8%</span> compared with
                  last week.
                </div>
              </CardBody>
            </Card>
          </div>

          {/* Course rates + upcoming sessions */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader
                title="Attendance rate by course"
                subtitle="Average across all recorded sessions this semester"
                action={
                  <Link to="/reports" className="link flex items-center gap-1 text-[12px]">
                    View report <ArrowRight size={13} />
                  </Link>
                }
              />
              <CardBody className="pt-0">
                <CourseAttendanceChart data={courseRates.slice(0, 6)} height={270} />
              </CardBody>
            </Card>

            <Card className="flex flex-col">
              <CardHeader
                title="Upcoming sessions"
                subtitle="Next classes on the schedule"
                action={
                  <Link to="/sessions" className="link text-[12px]">
                    View all
                  </Link>
                }
              />
              <CardBody className="flex flex-1 flex-col pt-0">
                <div className="space-y-0.5">
                  {upcoming.map((session) => (
                    <UpcomingSession key={session.id} session={session} />
                  ))}
                </div>
                <div className="mt-auto pt-4">
                  <Button variant="secondary" size="sm" className="w-full" icon={CalendarPlus} onClick={() => navigate('/sessions')}>
                    Schedule a session
                  </Button>
                </div>
              </CardBody>
            </Card>
          </div>

          {/* Activity + quick actions */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader
                title="Recent attendance activity"
                subtitle="Latest check-ins and recognition events"
                action={
                  <Link to="/attendance/history" className="link flex items-center gap-1 text-[12px]">
                    View history <ArrowRight size={13} />
                  </Link>
                }
              />
              <CardBody className="pt-0">
                <div className="divide-y divide-slate-100">
                  {recentActivity.map((activity) => {
                    const style = activityStyles[activity.type] || activityStyles.info
                    const Icon = style.icon
                    const isPerson = !activity.student.startsWith('Attendance Station')
                    return (
                      <div key={activity.id} className="flex items-center gap-3 py-3 first:pt-1 last:pb-1">
                        <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-lg', style.classes)}>
                          <Icon size={15} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[12.5px] text-slate-600">
                            <span className="font-semibold text-ink">{activity.student}</span> {activity.action}
                          </p>
                          <p className="mt-0.5 text-[10.5px] text-slate-400">
                            {activity.course} · {activity.time}
                          </p>
                        </div>
                        {isPerson && <Avatar name={activity.student} size="xs" className="hidden sm:inline-flex" />}
                        <ChevronRight size={14} className="shrink-0 text-slate-300" />
                      </div>
                    )
                  })}
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardHeader title="Quick actions" subtitle="Shortcuts for daily tasks" />
              <CardBody className="pt-0">
                <div className="space-y-1">
                  {quickActions.map((action) => {
                    const Icon = actionIcons[action.to] || ChevronRight
                    return (
                      <button
                        key={action.label}
                        type="button"
                        onClick={() => navigate(action.to)}
                        className="group flex w-full items-center gap-3 rounded-lg px-2.5 py-2.5 text-left transition hover:bg-slate-50"
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-600 transition group-hover:bg-primary-100">
                          <Icon size={15} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[12.5px] font-medium text-ink">{action.label}</span>
                          <span className="block truncate text-[10.5px] text-muted">{action.description}</span>
                        </span>
                        <ChevronRight size={14} className="shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-slate-400" />
                      </button>
                    )
                  })}
                </div>
                <div className="mt-3 rounded-lg border border-primary-100 bg-primary-50/60 p-3">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-primary-800">Face enrolment</span>
                    <span className="font-semibold text-primary-700">{dashboardStats.faceRegisteredRate}%</span>
                  </div>
                  <div className="mt-2">
                    <Progress value={dashboardStats.faceRegisteredRate} size="xs" />
                  </div>
                  <p className="mt-2 text-[10.5px] leading-relaxed text-primary-700/70">
                    {dashboardStats.totalStudents - dashboardStats.faceRegistered} students still need face registration.
                  </p>
                </div>
              </CardBody>
            </Card>
          </div>
        </div>
      )}
    </div>
  )
}
