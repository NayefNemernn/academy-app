import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster }       from 'react-hot-toast'
import { AuthProvider }  from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'

// Public
import LandingPage           from './pages/Landing/LandingPage'
import PlaygroundReservePage from './pages/Playground/PlaygroundReservePage'
import LoginPage             from './pages/Auth/LoginPage'
import SuspendedPage         from './pages/Auth/SuspendedPage'

// SuperAdmin — hidden, zero links from frontend
import SALoginPage from './pages/SuperAdmin/SALoginPage'
import SAPanel     from './pages/SuperAdmin/SAPanel'

// Academy admin
import AcademyLayout       from './components/layout/AcademyLayout'
import AcademyDashboard    from './pages/Academy/AcademyDashboard'
import AcademyReservations from './pages/Academy/AcademyReservations'
import AcademyClients      from './pages/Academy/AcademyClients'
import AcademyContacts     from './pages/Academy/AcademyContacts'
import AcademyReports      from './pages/Academy/AcademyReports'
import AcademyCosts        from './pages/Academy/AcademyCosts'
import AcademySettings     from './pages/Academy/AcademySettings'
import PlaygroundAdmin     from './pages/Playground/PlaygroundAdmin'

import ProtectedRoute from './components/common/ProtectedRoute'

const academyRoutes = (sport) => (
  <Route path={`/${sport}`} element={
    <ProtectedRoute><AcademyLayout sport={sport} /></ProtectedRoute>
  }>
    <Route index                element={<AcademyDashboard />}    />
    <Route path="reservations"  element={<AcademyReservations />} />
    <Route path="clients"       element={<AcademyClients />}      />
    <Route path="contacts"      element={<AcademyContacts />}     />
    <Route path="reports"       element={<AcademyReports />}      />
    <Route path="costs"         element={<AcademyCosts />}        />
    <Route path="playground"    element={<PlaygroundAdmin />}     />
    <Route path="settings"      element={<AcademySettings />}     />
  </Route>
)

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: 'var(--bg-surface)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border)',
              fontFamily: "'Barlow', sans-serif",
              fontSize: 13, fontWeight: 600,
            },
          }}
        />
        <Routes>
          {/* Public */}
          <Route path="/"          element={<LandingPage />}           />
          <Route path="/reserve"   element={<PlaygroundReservePage />} />
          <Route path="/login"     element={<LoginPage />}             />
          <Route path="/suspended" element={<SuspendedPage />}        />

          {/* SuperAdmin — no links anywhere on the site */}
          <Route path="/sa-login"  element={<SALoginPage />} />
          <Route path="/sa-panel"  element={<SAPanel />}     />

          {/* Academy dashboards */}
          {academyRoutes('football')}
          {academyRoutes('basketball')}

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </ThemeProvider>
  )
}
