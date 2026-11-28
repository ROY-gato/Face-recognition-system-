import { dayOffset } from '../utils/helpers'

/* ------------------------------------------------------------------ */
/*  Teaching staff                                                     */
/* ------------------------------------------------------------------ */

export const teachers = [
  { id: 'T-01', name: 'Dr. Sarah Mitchell', department: 'Computing', email: 'sarah.mitchell@smartattend.edu' },
  { id: 'T-02', name: 'Prof. James Anderson', department: 'Computing', email: 'james.anderson@smartattend.edu' },
  { id: 'T-03', name: 'Dr. Priya Nair', department: 'Mathematics & Data', email: 'priya.nair@smartattend.edu' },
  { id: 'T-04', name: 'Mr. Daniel Kim', department: 'Information Systems', email: 'daniel.kim@smartattend.edu' },
  { id: 'T-05', name: 'Dr. Elena Petrova', department: 'Computing', email: 'elena.petrova@smartattend.edu' },
  { id: 'T-06', name: 'Dr. Michael Chen', department: 'Computing', email: 'michael.chen@smartattend.edu' },
]

/* ------------------------------------------------------------------ */
/*  Courses                                                            */
/* ------------------------------------------------------------------ */

export const courses = [
  {
    id: 'C-01',
    code: 'CS301',
    name: 'Data Structures & Algorithms',
    teacher: 'Dr. Sarah Mitchell',
    teacherId: 'T-01',
    department: 'Computing',
    major: 'Computer Science',
    credits: 3,
    enrolled: 64,
    capacity: 80,
    semester: 'Fall 2026',
    room: 'A-204',
    schedule: 'Mon & Wed · 09:00 – 10:30',
    attendanceRate: 92,
    color: '#2563EB',
    description:
      'Core algorithmic foundations covering complexity analysis, linear and non-linear data structures, sorting, searching and graph traversal techniques.',
  },
  {
    id: 'C-02',
    code: 'SE302',
    name: 'Software Engineering Principles',
    teacher: 'Prof. James Anderson',
    teacherId: 'T-02',
    department: 'Computing',
    major: 'Software Engineering',
    credits: 3,
    enrolled: 48,
    capacity: 60,
    semester: 'Fall 2026',
    room: 'B-112',
    schedule: 'Tue & Thu · 11:00 – 12:30',
    attendanceRate: 88,
    color: '#7C3AED',
    description:
      'Software development lifecycles, requirements engineering, architectural design patterns, testing strategies and agile project delivery.',
  },
  {
    id: 'C-03',
    code: 'CS405',
    name: 'Machine Learning Fundamentals',
    teacher: 'Dr. Priya Nair',
    teacherId: 'T-03',
    department: 'Mathematics & Data',
    major: 'Data Science',
    credits: 4,
    enrolled: 36,
    capacity: 45,
    semester: 'Fall 2026',
    room: 'A-310',
    schedule: 'Mon & Wed · 14:00 – 15:30',
    attendanceRate: 84,
    color: '#0891B2',
    description:
      'Supervised and unsupervised learning, model evaluation, feature engineering and practical implementation of classical ML algorithms.',
  },
  {
    id: 'C-04',
    code: 'IT210',
    name: 'Database Systems',
    teacher: 'Mr. Daniel Kim',
    teacherId: 'T-04',
    department: 'Information Systems',
    major: 'Information Technology',
    credits: 3,
    enrolled: 72,
    capacity: 90,
    semester: 'Fall 2026',
    room: 'C-105',
    schedule: 'Tue & Thu · 09:00 – 10:30',
    attendanceRate: 79,
    color: '#0D9488',
    description:
      'Relational modelling, normalisation, SQL query optimisation, transactions, indexing and an introduction to NoSQL data stores.',
  },
  {
    id: 'C-05',
    code: 'CS220',
    name: 'Computer Networks',
    teacher: 'Dr. Elena Petrova',
    teacherId: 'T-05',
    department: 'Computing',
    major: 'Computer Science',
    credits: 3,
    enrolled: 56,
    capacity: 70,
    semester: 'Fall 2026',
    room: 'A-118',
    schedule: 'Wed & Fri · 10:00 – 11:30',
    attendanceRate: 86,
    color: '#EA580C',
    description:
      'OSI and TCP/IP models, routing, switching, transport protocols, network security fundamentals and hands-on packet analysis.',
  },
  {
    id: 'C-06',
    code: 'SEC330',
    name: 'Cyber Security Essentials',
    teacher: 'Dr. Michael Chen',
    teacherId: 'T-06',
    department: 'Computing',
    major: 'Cyber Security',
    credits: 3,
    enrolled: 40,
    capacity: 50,
    semester: 'Fall 2026',
    room: 'D-202',
    schedule: 'Mon & Thu · 13:00 – 14:30',
    attendanceRate: 90,
    color: '#DC2626',
    description:
      'Threat modelling, cryptography basics, authentication, secure coding practices and incident response workflows.',
  },
  {
    id: 'C-07',
    code: 'DS340',
    name: 'Data Visualization',
    teacher: 'Dr. Priya Nair',
    teacherId: 'T-03',
    department: 'Mathematics & Data',
    major: 'Data Science',
    credits: 3,
    enrolled: 32,
    capacity: 40,
    semester: 'Fall 2026',
    room: 'B-205',
    schedule: 'Fri · 09:00 – 12:00',
    attendanceRate: 94,
    color: '#DB2777',
    description:
      'Visual encoding principles, exploratory analytics, dashboard design and storytelling with data using modern charting libraries.',
  },
  {
    id: 'C-08',
    code: 'IT150',
    name: 'Web Technologies',
    teacher: 'Mr. Daniel Kim',
    teacherId: 'T-04',
    department: 'Information Systems',
    major: 'Information Technology',
    credits: 3,
    enrolled: 80,
    capacity: 100,
    semester: 'Fall 2026',
    room: 'C-110',
    schedule: 'Tue & Thu · 15:00 – 16:30',
    attendanceRate: 81,
    color: '#4F46E5',
    description:
      'Modern front-end and back-end fundamentals, HTTP, REST APIs, responsive design and deployment of web applications.',
  },
  {
    id: 'C-09',
    code: 'CS480',
    name: 'Artificial Intelligence',
    teacher: 'Dr. Sarah Mitchell',
    teacherId: 'T-01',
    department: 'Computing',
    major: 'Computer Science',
    credits: 4,
    enrolled: 28,
    capacity: 35,
    semester: 'Fall 2026',
    room: 'A-402',
    schedule: 'Wed · 14:00 – 17:00',
    attendanceRate: 87,
    color: '#16A34A',
    description:
      'Search, knowledge representation, reasoning under uncertainty, neural networks and an overview of modern AI systems.',
  },
  {
    id: 'C-10',
    code: 'SE410',
    name: 'Mobile Application Development',
    teacher: 'Prof. James Anderson',
    teacherId: 'T-02',
    department: 'Computing',
    major: 'Software Engineering',
    credits: 3,
    enrolled: 44,
    capacity: 55,
    semester: 'Fall 2026',
    room: 'B-118',
    schedule: 'Fri · 11:00 – 14:00',
    attendanceRate: 83,
    color: '#CA8A04',
    description:
      'Cross-platform mobile development, UI patterns, local persistence, device APIs and app store deployment.',
  },
]

/* ------------------------------------------------------------------ */
/*  Students                                                           */
/* ------------------------------------------------------------------ */

const majorCourses = {
  'Computer Science': ['CS301', 'CS405', 'CS220', 'CS480'],
  'Software Engineering': ['SE302', 'SE410', 'CS301', 'IT150'],
  'Information Technology': ['IT210', 'IT150', 'CS220', 'SEC330'],
  'Data Science': ['DS340', 'CS405', 'IT210', 'CS301'],
  'Cyber Security': ['SEC330', 'CS220', 'CS480', 'IT210'],
}

const departmentByMajor = {
  'Computer Science': 'Computing',
  'Software Engineering': 'Computing',
  'Information Technology': 'Information Systems',
  'Data Science': 'Mathematics & Data',
  'Cyber Security': 'Computing',
}

const studentSeed = [
  ['STU-2023-001', 'Aisha Rahman', 'Software Engineering', 'Year 3', 'registered'],
  ['STU-2023-002', 'Daniel Okafor', 'Computer Science', 'Year 2', 'registered'],
  ['STU-2023-003', 'Sofia Martinez', 'Data Science', 'Year 3', 'registered'],
  ['STU-2022-014', 'Liam Bennett', 'Cyber Security', 'Year 4', 'registered'],
  ['STU-2024-021', 'Priya Sharma', 'Information Technology', 'Year 2', 'pending'],
  ['STU-2025-008', 'Noah Williams', 'Computer Science', 'Year 1', 'not-registered'],
  ['STU-2022-006', 'Hana Yoshida', 'Software Engineering', 'Year 4', 'registered'],
  ['STU-2023-019', 'Omar Al-Farsi', 'Cyber Security', 'Year 3', 'registered'],
  ['STU-2024-033', 'Emily Carter', 'Data Science', 'Year 2', 'registered'],
  ['STU-2023-027', 'Kwame Mensah', 'Information Technology', 'Year 3', 'pending'],
  ['STU-2022-041', 'Isabella Rossi', 'Computer Science', 'Year 4', 'registered'],
  ['STU-2025-012', 'Youssef Haddad', 'Software Engineering', 'Year 1', 'not-registered'],
  ['STU-2022-024', 'Grace Kim', 'Data Science', 'Year 4', 'registered'],
  ['STU-2024-009', 'Lucas Silva', 'Cyber Security', 'Year 2', 'registered'],
  ['STU-2025-036', 'Fatima Noor', 'Information Technology', 'Year 1', 'pending'],
  ['STU-2023-015', 'Ethan Brooks', 'Computer Science', 'Year 3', 'registered'],
  ['STU-2024-042', 'Amara Diallo', 'Software Engineering', 'Year 2', 'registered'],
  ['STU-2022-031', 'Viktor Petrov', 'Cyber Security', 'Year 4', 'registered'],
  ['STU-2025-004', 'Chloe Dubois', 'Data Science', 'Year 1', 'not-registered'],
  ['STU-2022-018', 'Arjun Mehta', 'Information Technology', 'Year 4', 'registered'],
  ['STU-2024-011', 'Maya Johnson', 'Computer Science', 'Year 2', 'registered'],
  ['STU-2023-038', 'Ali Hassan', 'Software Engineering', 'Year 3', 'registered'],
  ['STU-2023-045', 'Emma Wilson', 'Data Science', 'Year 3', 'pending'],
  ['STU-2025-017', 'Diego Torres', 'Cyber Security', 'Year 1', 'not-registered'],
  ['STU-2024-028', 'Leila Ahmed', 'Information Technology', 'Year 2', 'registered'],
  ['STU-2022-050', 'Ryan O’Connor', 'Computer Science', 'Year 4', 'registered'],
  ['STU-2022-009', 'Nia Thompson', 'Software Engineering', 'Year 4', 'registered'],
  ['STU-2024-024', 'Kenji Sato', 'Data Science', 'Year 2', 'not-registered'],
]

export const students = studentSeed.map(([id, name, major, year, faceStatus], index) => {
  const pool = majorCourses[major]
  const courseCodes =
    index % 2 === 0 ? pool.slice(0, 3) : [pool[1], pool[2], pool[3]]
  const slug = name
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z\s]/g, '')
    .replace(/\s+/g, '.')
  return {
    id,
    name,
    email: `${slug}@student.smartattend.edu`,
    phone: `+1 (555) 0${String(120 + index).padStart(3, '0')}-${String(2100 + index * 7).slice(-4)}`,
    gender: index % 2 === 0 ? 'Female' : 'Male',
    major,
    department: departmentByMajor[major],
    year,
    faceStatus,
    faceRegisteredOn:
      faceStatus === 'registered' ? dayOffset(-(20 + index * 3)) : null,
    courseCodes,
    enrolledOn: dayOffset(-(180 + index * 5)),
    attendanceRate: 72 + ((index * 7) % 27),
    status: 'Active',
  }
})

/* ------------------------------------------------------------------ */
/*  Class sessions                                                     */
/* ------------------------------------------------------------------ */

const sessionSeed = [
  { courseCode: 'CS301', offset: 0, start: '09:00', end: '10:30', room: 'A-204', topic: 'Graph traversal & shortest paths', present: 58, enrolled: 64, status: 'completed' },
  { courseCode: 'IT210', offset: 0, start: '11:00', end: '12:30', room: 'C-105', topic: 'Indexing and query optimisation', present: 54, enrolled: 72, status: 'live' },
  { courseCode: 'CS405', offset: 0, start: '14:00', end: '15:30', room: 'A-310', topic: 'Model evaluation & cross-validation', present: 0, enrolled: 36, status: 'upcoming' },
  { courseCode: 'IT150', offset: 0, start: '15:00', end: '16:30', room: 'C-110', topic: 'REST API design workshop', present: 0, enrolled: 80, status: 'upcoming' },
  { courseCode: 'SE302', offset: 0, start: '11:00', end: '12:30', room: 'B-112', topic: 'Requirements elicitation', present: 42, enrolled: 48, status: 'completed' },
  { courseCode: 'CS220', offset: 1, start: '10:00', end: '11:30', room: 'A-118', topic: 'Routing protocols', present: 0, enrolled: 56, status: 'upcoming' },
  { courseCode: 'SEC330', offset: 1, start: '13:00', end: '14:30', room: 'D-202', topic: 'Threat modelling lab', present: 0, enrolled: 40, status: 'upcoming' },
  { courseCode: 'DS340', offset: 2, start: '09:00', end: '12:00', room: 'B-205', topic: 'Dashboard design critique', present: 0, enrolled: 32, status: 'upcoming' },
  { courseCode: 'CS480', offset: 2, start: '14:00', end: '17:00', room: 'A-402', topic: 'Neural network fundamentals', present: 0, enrolled: 28, status: 'upcoming' },
  { courseCode: 'SE410', offset: -1, start: '11:00', end: '14:00', room: 'B-118', topic: 'Cross-platform navigation patterns', present: 38, enrolled: 44, status: 'completed' },
  { courseCode: 'CS301', offset: -2, start: '09:00', end: '10:30', room: 'A-204', topic: 'Binary search trees', present: 61, enrolled: 64, status: 'completed' },
  { courseCode: 'IT210', offset: -3, start: '09:00', end: '10:30', room: 'C-105', topic: 'Relational algebra', present: 64, enrolled: 72, status: 'completed' },
]

export const sessions = sessionSeed.map((seed, index) => {
  const course = courses.find((c) => c.code === seed.courseCode)
  return {
    id: `SES-${String(1042 + index).padStart(4, '0')}`,
    courseId: course.id,
    courseCode: course.code,
    courseName: course.name,
    date: dayOffset(seed.offset),
    start: seed.start,
    end: seed.end,
    room: seed.room,
    teacher: course.teacher,
    topic: seed.topic,
    present: seed.present,
    enrolled: seed.enrolled,
    status: seed.status,
  }
})

/* ------------------------------------------------------------------ */
/*  Attendance records                                                 */
/* ------------------------------------------------------------------ */

let seedValue = 17
function rand() {
  seedValue = (seedValue * 9301 + 49297) % 233280
  return seedValue / 233280
}

const attendanceSeed = []
const courseLookup = Object.fromEntries(courses.map((c) => [c.code, c]))
const activeStudents = students.filter((s) => s.faceStatus !== 'not-registered')

for (let day = 0; day < 14; day += 1) {
  for (let entry = 0; entry < 5; entry += 1) {
    const student = activeStudents[Math.floor(rand() * activeStudents.length)]
    const code = student.courseCodes[Math.floor(rand() * student.courseCodes.length)]
    const course = courseLookup[code]
    if (!course) continue
    const source = rand() > 0.28 ? 'Face' : 'Manual'
    const late = rand() > 0.86
    const absent = day > 0 && rand() > 0.94
    attendanceSeed.push({
      id: `ATT-${String(5000 + attendanceSeed.length)}`,
      studentId: student.id,
      studentName: student.name,
      courseCode: course.code,
      courseName: course.name,
      major: student.major,
      year: student.year,
      date: dayOffset(-day),
      timeIn: absent ? '—' : late ? '09:17' : '08:56',
      source,
      status: absent ? 'Absent' : late ? 'Late' : 'Present',
      confidence: source === 'Face' ? Number((0.9 + rand() * 0.09).toFixed(2)) : null,
    })
  }
}

export const attendanceRecords = attendanceSeed.sort(
  (a, b) => b.date.localeCompare(a.date) || a.studentName.localeCompare(b.studentName),
)

/* Initial per-session roster status used by the attendance workspace */
export const initialSessionAttendance = sessions.reduce((acc, session) => {
  const roster = students.filter((s) => s.courseCodes.includes(session.courseCode))
  const map = {}
  roster.forEach((student, index) => {
    const isPresent = session.status === 'upcoming' ? false : (index + session.id.length) % 4 !== 0
    map[student.id] = {
      status: isPresent ? (index % 7 === 0 ? 'Late' : 'Present') : 'Absent',
      source: isPresent ? (index % 3 === 0 ? 'Manual' : 'Face') : null,
      timeIn: isPresent
        ? `${String(Number(session.start.split(':')[0])).padStart(2, '0')}:${index % 2 === 0 ? '04' : '12'}`
        : null,
      confidence: isPresent ? Number((0.92 + ((index * 7) % 7) / 100).toFixed(2)) : null,
    }
  })
  acc[session.id] = map
  return acc
}, {})

/* ------------------------------------------------------------------ */
/*  Charts & analytics                                                 */
/* ------------------------------------------------------------------ */

const trendValues = [88, 90, 86, 92, 89, 93, 91, 87, 94, 90, 92, 88, 93, 91]
const previousValues = [84, 86, 85, 87, 88, 86, 89, 85, 90, 87, 88, 86, 89, 88]

export const attendanceTrend = trendValues.map((value, index) => ({
  date: dayOffset(index - 13),
  label: new Date(`${dayOffset(index - 13)}T00:00:00`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  }),
  rate: value,
  previous: previousValues[index],
}))

export const attendanceDistribution = [
  { name: 'Present', value: 86, color: '#2563EB' },
  { name: 'Late', value: 6, color: '#F59E0B' },
  { name: 'Absent', value: 8, color: '#DC2626' },
]

export const courseRates = courses
  .map((c) => ({ code: c.code, name: c.name, rate: c.attendanceRate }))
  .sort((a, b) => b.rate - a.rate)

export const majorStats = [
  { major: 'Computer Science', rate: 91, students: 386 },
  { major: 'Software Engineering', rate: 88, students: 274 },
  { major: 'Information Technology', rate: 82, students: 231 },
  { major: 'Data Science', rate: 90, students: 198 },
  { major: 'Cyber Security', rate: 86, students: 159 },
]

export const weeklyData = [
  { label: 'Week 43', rate: 87, sessions: 118 },
  { label: 'Week 44', rate: 89, sessions: 124 },
  { label: 'Week 45', rate: 86, sessions: 121 },
  { label: 'Week 46', rate: 91, sessions: 126 },
  { label: 'Week 47', rate: 90, sessions: 119 },
  { label: 'Week 48', rate: 92, sessions: 123 },
]

export const monthlyData = [
  { label: 'Apr', rate: 84, sessions: 402 },
  { label: 'May', rate: 86, sessions: 418 },
  { label: 'Jun', rate: 83, sessions: 388 },
  { label: 'Jul', rate: 87, sessions: 410 },
  { label: 'Aug', rate: 89, sessions: 436 },
  { label: 'Sep', rate: 90, sessions: 451 },
  { label: 'Oct', rate: 88, sessions: 442 },
  { label: 'Nov', rate: 91, sessions: 428 },
]

export const studentAttendanceHistory = students.slice(0, 9).map((student, index) => ({
  id: student.id,
  name: student.name,
  major: student.major,
  year: student.year,
  attended: 28 + ((index * 3) % 12),
  total: 40,
  rate: 62 + ((index * 9) % 36),
}))

/* ------------------------------------------------------------------ */
/*  Activity, notifications, users                                     */
/* ------------------------------------------------------------------ */

export const recentActivity = [
  { id: 1, student: 'Aisha Rahman', action: 'checked in via face recognition', course: 'CS301', time: '2 min ago', type: 'success' },
  { id: 2, student: 'Daniel Okafor', action: 'was marked present manually', course: 'IT210', time: '8 min ago', type: 'info' },
  { id: 3, student: 'Sofia Martinez', action: 'completed face registration', course: '10 captures', time: '25 min ago', type: 'success' },
  { id: 4, student: 'Attendance Station 2', action: 'detected an unknown face', course: 'A-310', time: '41 min ago', type: 'warning' },
  { id: 5, student: 'Priya Sharma', action: 'was marked late by teacher', course: 'CS301', time: '1 hr ago', type: 'warning' },
  { id: 6, student: 'CS480', action: 'session was scheduled', course: 'A-402', time: '2 hrs ago', type: 'info' },
]

export const notifications = [
  {
    id: 1,
    title: 'Low attendance alert',
    message: '3 students in IT210 are below the 75% threshold.',
    time: '12 min ago',
    type: 'warning',
    unread: true,
  },
  {
    id: 2,
    title: 'Face registration completed',
    message: 'Sofia Martinez successfully registered 10 facial captures.',
    time: '25 min ago',
    type: 'success',
    unread: true,
  },
  {
    id: 3,
    title: 'Session starting soon',
    message: 'CS405 begins at 2:00 PM in room A-310.',
    time: '1 hr ago',
    type: 'info',
    unread: false,
  },
  {
    id: 4,
    title: 'Weekly report ready',
    message: 'Your attendance summary for week 48 is available.',
    time: '2 hrs ago',
    type: 'info',
    unread: false,
  },
]

export const users = [
  { id: 'USR-001', name: 'Dr. Sarah Mitchell', email: 'sarah.mitchell@smartattend.edu', role: 'Administrator', department: 'Computing', status: 'Active', lastActive: 'Just now', joined: dayOffset(-420), phone: '+1 (555) 010-2201' },
  { id: 'USR-002', name: 'Prof. James Anderson', email: 'james.anderson@smartattend.edu', role: 'Teacher', department: 'Computing', status: 'Active', lastActive: '18 min ago', joined: dayOffset(-380), phone: '+1 (555) 010-2202' },
  { id: 'USR-003', name: 'Dr. Priya Nair', email: 'priya.nair@smartattend.edu', role: 'Teacher', department: 'Mathematics & Data', status: 'Active', lastActive: '1 hr ago', joined: dayOffset(-310), phone: '+1 (555) 010-2203' },
  { id: 'USR-004', name: 'Mr. Daniel Kim', email: 'daniel.kim@smartattend.edu', role: 'Attendance Officer', department: 'Information Systems', status: 'Active', lastActive: '32 min ago', joined: dayOffset(-290), phone: '+1 (555) 010-2204' },
  { id: 'USR-005', name: 'Dr. Elena Petrova', email: 'elena.petrova@smartattend.edu', role: 'Teacher', department: 'Computing', status: 'Active', lastActive: 'Yesterday', joined: dayOffset(-260), phone: '+1 (555) 010-2205' },
  { id: 'USR-006', name: 'Dr. Michael Chen', email: 'michael.chen@smartattend.edu', role: 'Teacher', department: 'Computing', status: 'Inactive', lastActive: '6 days ago', joined: dayOffset(-240), phone: '+1 (555) 010-2206' },
  { id: 'USR-007', name: 'Amina Yusuf', email: 'amina.yusuf@smartattend.edu', role: 'Attendance Officer', department: 'Student Affairs', status: 'Active', lastActive: '2 hrs ago', joined: dayOffset(-160), phone: '+1 (555) 010-2207' },
  { id: 'USR-008', name: 'Robert Clarke', email: 'robert.clarke@smartattend.edu', role: 'Administrator', department: 'IT Services', status: 'Active', lastActive: '3 days ago', joined: dayOffset(-500), phone: '+1 (555) 010-2208' },
]

export const currentUser = {
  name: 'Dr. Sarah Mitchell',
  email: 'sarah.mitchell@smartattend.edu',
  role: 'Administrator',
  department: 'Faculty of Computing',
  phone: '+1 (555) 010-2201',
  joined: dayOffset(-420),
  initials: 'SM',
}

export const dashboardStats = {
  totalStudents: 1248,
  totalStudentsDelta: 4.2,
  totalCourses: 32,
  totalCoursesDelta: 2,
  todaysClasses: sessions.filter((s) => s.date === dayOffset(0)).length,
  todaysRate: 91.4,
  todaysRateDelta: 1.8,
  faceRegistered: 1074,
  faceRegisteredRate: 86,
}

export const quickActions = [
  { label: 'Take attendance', description: 'Start a live recognition session', to: '/attendance' },
  { label: 'Register a face', description: 'Enrol a student’s facial embeddings', to: '/face-registration' },
  { label: 'Add student', description: 'Create a new student record', to: '/students' },
  { label: 'Schedule session', description: 'Plan a class and assign a room', to: '/sessions' },
  { label: 'Generate report', description: 'Export attendance statistics', to: '/reports' },
]

export const rolePermissions = [
  { role: 'Administrator', users: 2, description: 'Full access to every module, users and system settings.' },
  { role: 'Teacher', users: 4, description: 'Manage assigned courses, sessions and attendance records.' },
  { role: 'Attendance Officer', users: 2, description: 'Run recognition stations and correct attendance records.' },
]
