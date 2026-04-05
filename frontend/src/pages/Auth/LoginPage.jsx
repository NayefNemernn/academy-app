import { useState } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { useAuth }  from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import toast from 'react-hot-toast'
import { MdLightMode, MdDarkMode } from 'react-icons/md'

export default function LoginPage() {
  const { login }    = useAuth()
  const { isDark, toggle } = useTheme()
  const navigate     = useNavigate()
  const location     = useLocation()
  const redirectTo   = location.state?.redirectTo || '/football'
  const [form, setForm]       = useState({ username: '', password: '' })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.username || !form.password) return toast.error('Fill in all fields')
    setLoading(true)
    try { await login(form.username, form.password); navigate(redirectTo, { replace: true }) }
    catch (err) { toast.error(err.response?.data?.message || 'Invalid credentials') }
    finally { setLoading(false) }
  }

  return (
    <div style={{
      minHeight: '100vh', background: '#0b0e14',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 20, position: 'relative', overflow: 'hidden',
    }}>
      {/* Grid bg */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: 'linear-gradient(rgba(255,255,255,.025) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.025) 1px,transparent 1px)',
        backgroundSize: '32px 32px', pointerEvents: 'none',
      }} />
      {/* Glow */}
      <div style={{
        position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
        width: 400, height: 400, borderRadius: '50%',
        background: 'radial-gradient(circle,rgba(22,163,74,.12) 0%,transparent 70%)',
        pointerEvents: 'none',
      }} />

      {/* Theme toggle — top right */}
      <button onClick={toggle} className="theme-toggle" style={{ position: 'absolute', top: 20, right: 20, zIndex: 10 }}>
        {isDark ? <MdLightMode size={17} /> : <MdDarkMode size={17} />}
      </button>

      <div style={{ position: 'relative', zIndex: 10, width: '100%', maxWidth: 360 }}>
        <Link to="/" style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          fontFamily: "'Barlow',sans-serif", fontSize: 11, fontWeight: 700,
          textTransform: 'uppercase', letterSpacing: '0.08em',
          color: '#4b5563', marginBottom: 28, textDecoration: 'none',
        }}>← Back to Home</Link>

        <div style={{
          background: 'rgba(255,255,255,.04)', border: '1px solid rgba(255,255,255,.08)',
          borderRadius: 20, padding: '32px 28px',
          animation: 'fadeUp 0.6s ease both',
        }}>
          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <div style={{
              width: 52, height: 52, borderRadius: 14, background: '#16a34a',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 24, margin: '0 auto 14px',
            }}>🏆</div>
            <h1 style={{
              fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 900,
              fontSize: 22, color: '#fff', textTransform: 'uppercase', letterSpacing: '0.04em',
            }}>Admin Login</h1>
            <p style={{ fontFamily: "'Barlow',sans-serif", fontSize: 12, color: '#4b5563', marginTop: 4 }}>
              Sports Academy Management
            </p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[
              { key: 'username', label: 'Username', type: 'text', placeholder: 'admin' },
              { key: 'password', label: 'Password', type: 'password', placeholder: '••••••••' },
            ].map(({ key, label, type, placeholder }) => (
              <div key={key}>
                <label style={{
                  display: 'block', fontFamily: "'Barlow',sans-serif", fontSize: 10,
                  fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em',
                  color: '#4b5563', marginBottom: 6,
                }}>{label}</label>
                <input
                  type={type} placeholder={placeholder}
                  value={form[key]}
                  onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                  style={{
                    width: '100%', padding: '11px 14px',
                    background: 'rgba(255,255,255,.06)',
                    border: '1px solid rgba(255,255,255,.1)',
                    borderRadius: 10, color: '#fff', fontSize: 13,
                    fontFamily: "'Barlow',sans-serif", outline: 'none',
                    transition: 'border-color 0.2s',
                  }}
                  onFocus={e => e.target.style.borderColor = 'rgba(22,163,74,.6)'}
                  onBlur={e  => e.target.style.borderColor = 'rgba(255,255,255,.1)'}
                />
              </div>
            ))}
            <button type="submit" disabled={loading} style={{
              width: '100%', padding: '13px',
              background: loading ? 'rgba(22,163,74,.5)' : '#16a34a',
              border: 'none', borderRadius: 10, color: '#fff',
              fontFamily: "'Barlow Condensed',sans-serif",
              fontSize: 14, fontWeight: 900, textTransform: 'uppercase',
              letterSpacing: '0.08em', cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'background 0.2s', marginTop: 4,
            }}>
              {loading ? 'Signing in…' : 'Sign In →'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
