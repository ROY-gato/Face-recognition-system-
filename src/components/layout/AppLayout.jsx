import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import Topbar from './Topbar'

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setSidebarOpen(false)
  }, [location.pathname])

  return (
    <div className="min-h-screen bg-canvas">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-h-screen flex-col lg:pl-[264px]">
        <Topbar onMenu={() => setSidebarOpen(true)} />

        <main className="mx-auto w-full max-w-[1480px] flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
          <Outlet />
        </main>

        <footer className="mx-auto w-full max-w-[1480px] px-4 pb-6 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-2 border-t border-slate-200/80 pt-4 text-[11px] text-slate-400 sm:flex-row">
            <p>© 2026 SmartAttend · Face Recognition-Based Smart Attendance Management System</p>
            <p className="flex items-center gap-3">
              <span>University Thesis Prototype</span>
              <span className="h-1 w-1 rounded-full bg-slate-300" />
              <span>Frontend demo · Mock data</span>
            </p>
          </div>
        </footer>
      </div>
    </div>
  )
}
