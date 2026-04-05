import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'

export default function SuspendedPage() {
  const { logout } = useAuth()
  const navigate   = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div style={{
      minHeight: '100vh', background: '#0b0e14',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 20,
    }}>
      <div style={{
        background: 'rgba(255,255,255,.04)',
        border: '1px solid rgba(255,255,255,.08)',
        borderRadius: 20, padding: '40px 32px',
        maxWidth: 380, width: '100%', textAlign: 'center',
      }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>🔒</div>
        <h1 style={{
          fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 900,
          fontSize: 22, color: '#fff', textTransform: 'uppercase',
          letterSpacing: '0.04em', marginBottom: 10,
        }}>Access Restricted</h1>
        <p style={{ fontFamily: "'Barlow',sans-serif", fontSize: 13, color: '#4b5563', lineHeight: 1.6, marginBottom: 24 }}>
          Your account cannot be accessed at this time. Please contact your administrator.
        </p>
        <button onClick={handleLogout} style={{
          fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 900,
          fontSize: 14, textTransform: 'uppercase', letterSpacing: '0.06em',
          padding: '12px 28px', borderRadius: 10,
          background: 'rgba(255,255,255,.08)', border: '1px solid rgba(255,255,255,.1)',
          color: '#9ca3af', cursor: 'pointer', transition: 'all 0.2s',
        }}
        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,.14)'; e.currentTarget.style.color = '#fff' }}
        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,.08)'; e.currentTarget.style.color = '#9ca3af' }}
        >
          Back to Login
        </button>
      </div>
    </div>
  )
}
