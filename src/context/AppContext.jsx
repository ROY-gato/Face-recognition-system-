import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { CheckCircle2, Info, AlertTriangle, XCircle, X } from 'lucide-react'
import {
  students as initialStudents,
  courses as initialCourses,
  sessions as initialSessions,
  users as initialUsers,
  attendanceRecords as initialAttendanceRecords,
  initialSessionAttendance,
} from '../data/mockData'
import { cn } from '../utils/helpers'

const AppContext = createContext(null)

const toastStyles = {
  success: { icon: CheckCircle2, classes: 'text-success bg-success/10' },
  error: { icon: XCircle, classes: 'text-danger bg-danger/10' },
  warning: { icon: AlertTriangle, classes: 'text-warning bg-warning/10' },
  info: { icon: Info, classes: 'text-primary-600 bg-primary-50' },
}

function ToastStack({ toasts, dismiss }) {
  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-[100] flex w-[calc(100vw-2.5rem)] max-w-sm flex-col gap-2.5">
      {toasts.map((toast) => {
        const style = toastStyles[toast.type] || toastStyles.info
        const Icon = style.icon
        return (
          <div
            key={toast.id}
            className="pointer-events-auto flex animate-slide-in items-start gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-pop"
            role="status"
          >
            <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-lg', style.classes)}>
              <Icon size={17} />
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
              <p className="text-[13px] font-semibold text-ink">{toast.title}</p>
              {toast.message && <p className="mt-0.5 text-xs leading-relaxed text-muted">{toast.message}</p>}
            </div>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              className="rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
              aria-label="Dismiss notification"
            >
              <X size={14} />
            </button>
          </div>
        )
      })}
    </div>
  )
}

export function AppProvider({ children }) {
  const [students, setStudents] = useState(initialStudents)
  const [courses, setCourses] = useState(initialCourses)
  const [sessions, setSessions] = useState(initialSessions)
  const [users, setUsers] = useState(initialUsers)
  const [attendanceRecords, setAttendanceRecords] = useState(initialAttendanceRecords)
  const [sessionAttendance, setSessionAttendance] = useState(initialSessionAttendance)
  const [toasts, setToasts] = useState([])
  const toastId = useRef(0)

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const notify = useCallback(
    (type, title, message) => {
      toastId.current += 1
      const id = toastId.current
      setToasts((prev) => [...prev.slice(-3), { id, type, title, message }])
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id))
      }, 4200)
    },
    [],
  )

  const toast = useMemo(
    () => ({
      success: (title, message) => notify('success', title, message),
      error: (title, message) => notify('error', title, message),
      warning: (title, message) => notify('warning', title, message),
      info: (title, message) => notify('info', title, message),
    }),
    [notify],
  )

  const addStudent = useCallback((student) => {
    setStudents((prev) => [
      {
        attendanceRate: 100,
        faceStatus: 'not-registered',
        faceRegisteredOn: null,
        courseCodes: [],
        status: 'Active',
        enrolledOn: new Date().toISOString().slice(0, 10),
        ...student,
      },
      ...prev,
    ])
  }, [])

  const updateStudent = useCallback((id, patch) => {
    setStudents((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)))
  }, [])

  const deleteStudent = useCallback((id) => {
    setStudents((prev) => prev.filter((s) => s.id !== id))
  }, [])

  const addCourse = useCallback((course) => {
    setCourses((prev) => [
      {
        attendanceRate: 0,
        color: '#2563EB',
        enrolled: 0,
        capacity: 50,
        ...course,
      },
      ...prev,
    ])
  }, [])

  const updateCourse = useCallback((id, patch) => {
    setCourses((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)))
  }, [])

  const deleteCourse = useCallback((id) => {
    setCourses((prev) => prev.filter((c) => c.id !== id))
  }, [])

  const addSession = useCallback((session) => {
    setSessions((prev) => [{ ...session }, ...prev])
  }, [])

  const updateSession = useCallback((id, patch) => {
    setSessions((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)))
  }, [])

  const deleteSession = useCallback((id) => {
    setSessions((prev) => prev.filter((s) => s.id !== id))
  }, [])

  const addUser = useCallback((user) => {
    setUsers((prev) => [
      { status: 'Active', lastActive: 'Never', joined: new Date().toISOString().slice(0, 10), ...user },
      ...prev,
    ])
  }, [])

  const updateUser = useCallback((id, patch) => {
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...patch } : u)))
  }, [])

  const deleteUser = useCallback((id) => {
    setUsers((prev) => prev.filter((u) => u.id !== id))
  }, [])

  const markAttendance = useCallback((record) => {
    setAttendanceRecords((prev) => [{ ...record }, ...prev])
  }, [])

  const updateSessionAttendance = useCallback((sessionId, studentId, patch) => {
    setSessionAttendance((prev) => ({
      ...prev,
      [sessionId]: {
        ...prev[sessionId],
        [studentId]: { ...(prev[sessionId]?.[studentId] || {}), ...patch },
      },
    }))
  }, [])

  const value = useMemo(
    () => ({
      students,
      courses,
      sessions,
      users,
      attendanceRecords,
      sessionAttendance,
      toast,
      addStudent,
      updateStudent,
      deleteStudent,
      addCourse,
      updateCourse,
      deleteCourse,
      addSession,
      updateSession,
      deleteSession,
      addUser,
      updateUser,
      deleteUser,
      markAttendance,
      updateSessionAttendance,
    }),
    [
      students,
      courses,
      sessions,
      users,
      attendanceRecords,
      sessionAttendance,
      toast,
      addStudent,
      updateStudent,
      deleteStudent,
      addCourse,
      updateCourse,
      deleteCourse,
      addSession,
      updateSession,
      deleteSession,
      addUser,
      updateUser,
      deleteUser,
      markAttendance,
      updateSessionAttendance,
    ],
  )

  return (
    <AppContext.Provider value={value}>
      {children}
      <ToastStack toasts={toasts} dismiss={dismiss} />
    </AppContext.Provider>
  )
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp must be used within an AppProvider')
  return context
}
