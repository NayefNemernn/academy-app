import { useState, useEffect, useRef } from 'react'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { useAuth }  from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import { getSportConfig } from '../../utils/sportConfig'
import {
  MdDashboard, MdCalendarMonth, MdPeople, MdContacts,
  MdBarChart, MdSettings, MdLogout, MdArrowBack,
  MdMenu, MdClose, MdLightMode, MdDarkMode, MdTrendingDown,
} from 'react-icons/md'

const NAV = [
  { to: '',             label: 'Dashboard',    Icon: MdDashboard    },
  { to: 'reservations', label: 'Reservations', Icon: MdCalendarMonth },
  { to: 'clients',      label: 'Players',      Icon: MdPeople        },
  { to: 'contacts',     label: 'Contacts',     Icon: MdContacts      },
  { to: 'reports',      label: 'Reports',      Icon: MdBarChart      },
  { to: 'costs',        label: 'Expenses',     Icon: MdTrendingDown  },
  { to: 'playground',   label: 'Playground',   Icon: () => <span style={{ fontSize: 14, lineHeight: 1 }}>🏟️</span> },
  { to: 'settings',     label: 'Settings',     Icon: MdSettings      },
]

function SidebarContent({ cfg, sport, onClose }) {
  const { logout }         = useAuth()
  const navigate           = useNavigate()
  const { isDark, toggle } = useTheme()
  const location           = useLocation()

  const isActive = (to) => {
    const full = to === '' ? cfg.path : `${cfg.path}/${to}`
    return to === '' ? location.pathname === full : location.pathname.startsWith(full)
  }

  const go = (path) => {
    navigate(path)
    if (onClose) onClose()
  }

  const navBtn = (active, onClick, children) => (
    <button onClick={onClick} style={{
      width: '100%', display: 'flex', alignItems: 'center', gap: 9,
      padding: '7px 10px', borderRadius: 8, marginBottom: 2,
      fontFamily: "'Barlow',sans-serif", fontSize: 11, fontWeight: 700,
      textTransform: 'uppercase', letterSpacing: '0.06em',
      cursor: 'pointer', border: 'none', textAlign: 'left',
      background: active ? cfg.primary : 'transparent',
      color: active ? '#fff' : '#4b5563',
      transition: 'all 0.15s',
    }}
    onMouseEnter={e => { if (!active) { e.currentTarget.style.background = 'rgba(255,255,255,.06)'; e.currentTarget.style.color = '#9ca3af' } }}
    onMouseLeave={e => { if (!active) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#4b5563' } }}
    >
      {children}
    </button>
  )

  return (
    <div style={{ width: '100%', height: '100%', background: '#0b0e14', display: 'flex', flexDirection: 'column' }}>

      {/* Brand */}
      <div style={{ padding: '14px 12px', borderBottom: '1px solid rgba(255,255,255,.07)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          <div style={{ width: 34, height: 34, borderRadius: 9, background: cfg.primary, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 17, flexShrink: 0 }}>
            {cfg.emoji}
          </div>
          <div>
            <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 900, fontSize: 12, color: '#fff', textTransform: 'uppercase', letterSpacing: '0.04em', lineHeight: 1.2 }}>
              {sport}<br/>Academy
            </div>
            <div style={{ fontFamily: "'Barlow',sans-serif", fontSize: 9, color: '#374151', marginTop: 1 }}>Admin Panel</div>
          </div>
        </div>
        {onClose && (
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#4b5563', padding: 4 }}>
            <MdClose size={17} />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '8px', overflowY: 'auto' }}>
        {NAV.map(({ to, label, Icon }) =>
          navBtn(isActive(to), () => go(to === '' ? cfg.path : `${cfg.path}/${to}`),
            <><Icon size={14} style={{ opacity: isActive(to) ? 1 : 0.6, flexShrink: 0 }} />{label}</>
          )
        )}
      </nav>

      {/* Footer */}
      <div style={{ padding: '8px', borderTop: '1px solid rgba(255,255,255,.07)' }}>
        {navBtn(false, toggle,
          <>{isDark ? <MdLightMode size={14} style={{ opacity: 0.6 }} /> : <MdDarkMode size={14} style={{ opacity: 0.6 }} />}
          {isDark ? 'Light Mode' : 'Dark Mode'}</>
        )}
        {navBtn(false, () => { navigate('/'); if (onClose) onClose() },
          <><MdArrowBack size={14} style={{ opacity: 0.6 }} />Back to Home</>
        )}
        <button onClick={() => { logout(); navigate('/login') }} style={{
          width: '100%', display: 'flex', alignItems: 'center', gap: 9,
          padding: '7px 10px', borderRadius: 8,
          fontFamily: "'Barlow',sans-serif", fontSize: 11, fontWeight: 700,
          textTransform: 'uppercase', letterSpacing: '0.06em',
          cursor: 'pointer', border: 'none', background: 'transparent', color: '#ef4444', transition: 'all 0.15s',
        }}
        onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,.1)'}
        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
        >
          <MdLogout size={14} style={{ opacity: 0.7 }} /> Logout
        </button>
      </div>
    </div>
  )
}

export default function AcademyLayout({ sport }) {
  const cfg                     = getSportConfig(sport)
  const { isDark, toggle }      = useTheme()
  const [drawerOpen, setDrawer] = useState(false)
  const location                = useLocation()
  const overlayRef              = useRef(null)

  useEffect(() => { setDrawer(false) }, [location.pathname])
  useEffect(() => {
    if (!drawerOpen) return
    const h = (e) => { if (overlayRef.current && e.target === overlayRef.current) setDrawer(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [drawerOpen])
  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [drawerOpen])

  const currentPage = NAV.find(n => {
    const full = n.to === '' ? cfg.path : `${cfg.path}/${n.to}`
    return n.to === '' ? location.pathname === full : location.pathname.startsWith(full)
  })

  return (
    <div style={{ display: 'flex', height: '100vh', background: 'var(--bg-page)', overflow: 'hidden' }}>

      {/* Desktop sidebar */}
      <div className="hidden md:flex" style={{ width: 192, flexShrink: 0, height: '100vh' }}>
        <SidebarContent cfg={cfg} sport={sport} />
      </div>

      {/* Mobile overlay */}
      {drawerOpen && (
        <div ref={overlayRef} className="md:hidden" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.55)', zIndex: 40 }} />
      )}

      {/* Mobile drawer */}
      <div className="md:hidden" style={{
        position: 'fixed', top: 0, left: 0, height: '100%', width: 210, zIndex: 50,
        transform: drawerOpen ? 'translateX(0)' : 'translateX(-100%)',
        transition: 'transform 0.28s cubic-bezier(0.4,0,0.2,1)',
        boxShadow: '8px 0 32px rgba(0,0,0,.4)',
      }}>
        <SidebarContent cfg={cfg} sport={sport} onClose={() => setDrawer(false)} />
      </div>

      {/* Main */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
        <header style={{
          background: '#0b0e14', borderBottom: '1px solid rgba(255,255,255,.07)',
          padding: '0 16px', height: 50,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0, zIndex: 30,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button className="md:hidden" onClick={() => setDrawer(true)} style={{
              background: 'rgba(255,255,255,.08)', border: 'none', borderRadius: 8,
              padding: 5, cursor: 'pointer', color: '#9ca3af', display: 'flex', alignItems: 'center',
            }}>
              <MdMenu size={20} />
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 26, height: 26, borderRadius: 7, background: cfg.primary, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13 }}>
                {cfg.emoji}
              </div>
              <div>
                <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 900, fontSize: 12, color: '#fff', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  {cfg.label}
                </div>
                {currentPage && (
                  <div style={{ fontFamily: "'Barlow',sans-serif", fontSize: 9, color: '#374151', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 700 }}>
                    {currentPage.label}
                  </div>
                )}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button onClick={toggle} className="theme-toggle" title={isDark ? 'Light mode' : 'Dark mode'}>
              {isDark ? <MdLightMode size={16} /> : <MdDarkMode size={16} />}
            </button>
            <div style={{
              fontFamily: "'Barlow',sans-serif", fontSize: 9, fontWeight: 700,
              letterSpacing: '0.12em', textTransform: 'uppercase',
              background: 'rgba(22,163,74,.2)', color: '#4ade80', padding: '3px 10px', borderRadius: 20,
            }}>Admin</div>
          </div>
        </header>

        <div style={{ flex: 1, overflowY: 'auto' }}>
          <div style={{ padding: 18 }}>
            <Outlet context={{ sport, cfg }} />
          </div>
        </div>
      </div>
    </div>
  )
}
