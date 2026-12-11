import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { useAppStore } from './store/useAppStore'
import { useAuthStore } from './store/useAuthStore'
import { Sidebar } from './components/Sidebar'
import LandingPage   from './pages/LandingPage'
import LoginPage     from './pages/LoginPage'
import DashboardPage  from './pages/DashboardPage'
import ProjectsPage   from './pages/ProjectsPage'
import UploadPage     from './pages/UploadPage'
import ChatPage       from './pages/ChatPage'
import LiteraturePage from './pages/LiteraturePage'
import GapsPage       from './pages/GapsPage'
import ReportsPage    from './pages/ReportsPage'
import SettingsPage   from './pages/SettingsPage'

export default function App() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const initFromApi = useAppStore((s) => s.initFromApi)

  // Logged-out view: landing page first; `authMode` opens the sign-in/up screen.
  const [authMode, setAuthMode] = useState(null)  // null | 'login' | 'register'

  // Once logged in, load live data from the backend (falls back to mock).
  useEffect(() => { if (isAuthenticated) initFromApi() }, [isAuthenticated, initFromApi])

  // Not logged in → landing page, or the auth screen once the visitor clicks in.
  if (!isAuthenticated) {
    return authMode
      ? <LoginPage initialMode={authMode} onBack={() => setAuthMode(null)} />
      : <LandingPage onGetStarted={(mode) => setAuthMode(mode)} />
  }

  return (
    <BrowserRouter>
      <div className="flex h-screen overflow-hidden bg-[#f6f7f9]">
        <Sidebar />
        <main className="flex-1 overflow-y-auto min-w-0">
          <Routes>
            <Route path="/"           element={<DashboardPage />} />
            <Route path="/projects"   element={<ProjectsPage />} />
            <Route path="/upload"     element={<UploadPage />} />
            <Route path="/chat"       element={<ChatPage />} />
            <Route path="/literature" element={<LiteraturePage />} />
            <Route path="/gaps"       element={<GapsPage />} />
            <Route path="/reports"    element={<ReportsPage />} />
            <Route path="/settings"   element={<SettingsPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}
