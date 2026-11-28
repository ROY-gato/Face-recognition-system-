# SmartAttend

**Face Recognition-Based Smart Attendance Management System**

SmartAttend is a university attendance management platform developed as an undergraduate Software Engineering thesis project. The repository currently contains the complete **frontend prototype**, built with realistic demonstration data, plus the scaffold for the planned backend and face-recognition services.

> **Current stage:** Frontend interface and navigation structure. Face recognition, camera capture persistence and backend APIs are intentionally mocked.

---

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, Vite, JavaScript |
| Styling | Tailwind CSS |
| Icons | Lucide React |
| Charts | Recharts |
| Routing | React Router DOM |
| Backend (scaffold) | Node.js / Express (planned) |
| AI service (scaffold) | Python / Face recognition pipeline (planned) |
| Database (scaffold) | Relational schema (planned) |

---

## Features

- **Dashboard** — KPI cards, attendance trends, distribution, course performance, recent activity, upcoming sessions and quick actions.
- **Student management** — searchable and filterable directory with full CRUD, profile details and face-enrolment status.
- **Course management** — course catalogue cards, teaching assignment, capacity and attendance metrics, create/edit/delete.
- **Class sessions** — schedule, edit and remove sessions; status filters; direct links into the attendance workspace.
- **Face registration** — guided 10-capture flow with simulated camera, angle sequence, quality feedback and embedding-only storage messaging.
- **Attendance** — live recognition workspace with course/session selectors, recognition feedback states, roster confirmation and manual override.
- **Attendance history** — filterable audit log by student, course, major, year, date range and source, with CSV export.
- **Reports & statistics** — daily/weekly/monthly views, per-course and per-major analysis, student history and exports.
- **User management** — administrators, teachers and attendance officers with role summaries and account CRUD.
- **Settings** — profile, security, interface preferences, notification rules and recognition configuration.

The UI includes loading skeletons, empty states, validation errors, confirmation dialogs, toast notifications and responsive layouts.

---

## Getting started

```bash
# Install dependencies
npm install

# Start the Vite development server
npm run dev

# Build for production
npm run build

# Preview the production build
npm run preview
```

The app runs at `http://localhost:5173`.

### Demo credentials

No authentication is required in the prototype. The interface is presented as **Dr. Sarah Mitchell**, an Administrator. All data is mock data held in React state and resets on reload.

---

## Project structure

```text
smartattend/
├── public/                     # Static assets (favicon)
├── src/
│   ├── components/
│   │   ├── attendance/         # Recognition result + manual attendance
│   │   ├── camera/             # Reusable camera preview shell
│   │   ├── charts/             # Recharts wrappers and tooltip
│   │   ├── courses/            # Course form + detail modals
│   │   ├── face/               # Capture plan + quality feedback
│   │   ├── layout/             # Sidebar, topbar, app shell
│   │   ├── sessions/           # Session form modal
│   │   ├── students/           # Student form + detail modals
│   │   ├── ui/                 # Design-system components
│   │   └── users/              # User form modal
│   ├── context/                # App data store + toast system
│   ├── data/                   # Mock data and constants
│   ├── pages/                  # One component per route
│   ├── utils/                  # Formatting, CSV, helper functions
│   ├── App.jsx                 # Route configuration
│   ├── index.css               # Tailwind layers + design tokens
│   └── main.jsx                # Application entry point
├── server/                     # Backend scaffold (empty placeholders)
├── database/                   # Schema and seed placeholders
├── ai-service/                 # Python recognition service scaffold
├── docs/                       # Architecture, API and thesis docs
├── tests/                      # Test suites scaffold
├── index.html
├── tailwind.config.js
└── vite.config.js
```

The `server/`, `database/`, `ai-service/`, `docs/` and `tests/` directories are placeholders for the next phases of the thesis and are intentionally left empty.

---

## Design system

| Token | Value |
| --- | --- |
| Primary blue | `#2563EB` |
| Dark navy | `#14213D` |
| Light blue | `#EFF6FF` |
| Background | `#F8FAFC` |
| Cards | `#FFFFFF` |
| Primary text | `#1E293B` |
| Secondary text | `#64748B` |
| Success | `#16A34A` |
| Error | `#DC2626` |
| Warning | `#F59E0B` |

Typography uses Inter with consistent 12–14px UI text and 22–27px page and metric headings. Cards use 12px radii, 1px slate borders and a subtle shadow.

---

## Roadmap

1. **Frontend prototype** — complete (current).
2. REST API and authentication with role-based access control.
3. Relational database schema, migrations and seed data.
4. Face enrolment service: detection, alignment, embedding extraction and encrypted storage.
5. Real-time recognition station with liveness checks, duplicate prevention and attendance confirmation.
6. Reporting exports (CSV/PDF) and academic audit trails.
7. Automated tests, accessibility review and deployment.

---

## Privacy note

The interface is designed around embedding-only face enrolment. Raw photographs are not stored; the prototype simulates 10 captures and displays the intended privacy messaging. No webcam feed is transmitted or saved.

---

© 2026 SmartAttend · Thesis prototype
