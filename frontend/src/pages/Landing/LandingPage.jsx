import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

/* ── count-up hook ── */
function useCountUp(target, duration = 1200, delay = 0) {
  const [val, setVal] = useState(0)
  useEffect(() => {
    const timeout = setTimeout(() => {
      const step = target / (duration / 16)
      let cur = 0
      const timer = setInterval(() => {
        cur += step
        if (cur >= target) { setVal(target); clearInterval(timer); return }
        setVal(Math.floor(cur))
      }, 16)
      return () => clearInterval(timer)
    }, delay)
    return () => clearTimeout(timeout)
  }, [target, duration, delay])
  return val
}

/* ── Pitch SVG lines ── */
function PitchLines() {
  return (
    <div style={{
      position: 'absolute', inset: 0, opacity: 0.055, pointerEvents: 'none',
    }}>
      <svg width="100%" height="100%" viewBox="0 0 680 520" preserveAspectRatio="xMidYMid slice">
        <circle cx="340" cy="260" r="90" fill="none" stroke="white" strokeWidth="1.5"/>
        <circle cx="340" cy="260" r="4" fill="white"/>
        <line x1="0" y1="260" x2="680" y2="260" stroke="white" strokeWidth="1.5"/>
        <rect x="16" y="16" width="648" height="488" fill="none" stroke="white" strokeWidth="1.5"/>
        <rect x="16" y="152" width="128" height="216" fill="none" stroke="white" strokeWidth="1.5"/>
        <rect x="536" y="152" width="128" height="216" fill="none" stroke="white" strokeWidth="1.5"/>
        <rect x="16" y="202" width="56" height="116" fill="none" stroke="white" strokeWidth="1.5"/>
        <rect x="608" y="202" width="56" height="116" fill="none" stroke="white" strokeWidth="1.5"/>
        <path d="M144 195 Q188 260 144 325" fill="none" stroke="white" strokeWidth="1.5"/>
        <path d="M536 195 Q492 260 536 325" fill="none" stroke="white" strokeWidth="1.5"/>
      </svg>
    </div>
  )
}

/* ── Jersey number floating up ── */
function JerseyNum({ num, left, size, duration, delay }) {
  return (
    <div style={{
      position: 'absolute', bottom: 0, left,
      fontFamily: "'Barlow Condensed', sans-serif",
      fontWeight: 900, fontSize: size,
      color: 'rgba(22,163,74,0.07)',
      pointerEvents: 'none',
      animation: `jerseyFloat ${duration}s linear infinite`,
      animationDelay: `${delay}s`,
    }}>
      {num}
    </div>
  )
}

/* ── Particle dot ── */
function Particle({ left, size, color, duration, delay }) {
  return (
    <div style={{
      position: 'absolute', bottom: 0, left,
      width: size, height: size, borderRadius: '50%', background: color,
      animation: `particleUp ${duration}s linear infinite`,
      animationDelay: `${delay}s`,
      pointerEvents: 'none',
    }} />
  )
}

/* ── Feature scroll reveal ── */
function FeatureCard({ icon, title, desc, delay }) {
  const ref = useRef(null)
  const [vis, setVis] = useState(false)
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVis(true) }, { threshold: 0.1 })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])
  return (
    <div ref={ref} style={{
      background: '#fff', borderRadius: 16, padding: '20px',
      border: '0.5px solid #e5e7eb',
      opacity: vis ? 1 : 0,
      transform: vis ? 'translateY(0)' : 'translateY(28px)',
      transition: `opacity 0.6s ease ${delay}ms, transform 0.6s ease ${delay}ms`,
    }}>
      <div style={{
        width: 36, height: 36, borderRadius: 10, background: '#052e16',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 18, marginBottom: 10,
      }}>{icon}</div>
      <h3 style={{
        fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 800,
        fontSize: 14, textTransform: 'uppercase', letterSpacing: '0.06em',
        color: '#0b0e14', marginBottom: 4,
      }}>{title}</h3>
      <p style={{ fontSize: 12, color: '#6b7280', lineHeight: 1.5 }}>{desc}</p>
    </div>
  )
}

const FEATURES = [
  { icon: '📅', title: 'Calendar',     desc: 'Visual monthly calendar. Book sessions, set recurring weekly slots.' },
  { icon: '👥', title: 'Players',      desc: 'Manage players. Track paid & unpaid. Send WhatsApp reminders.' },
  { icon: '📊', title: 'Reports',      desc: 'Revenue by day, month, year. Export full reports to PDF.' },
  { icon: '🏟️', title: 'Playground',   desc: 'Public playground booking form — anyone can reserve online.' },
]

export default function LandingPage() {
  const navigate   = useNavigate()
  const { isAuth } = useAuth()

  const players  = useCountUp(48,  1200, 1200)
  const sessions = useCountUp(312, 1400, 1300)
  const monthly  = useCountUp(31,  900,  1400)

  const goAcademy = (sport) => {
    if (isAuth) navigate(`/${sport}`)
    else navigate('/login', { state: { redirectTo: `/${sport}` } })
  }

  const BTN_STYLE = {
    base: {
      borderRadius: 14, overflow: 'hidden', cursor: 'pointer',
      transition: 'transform 0.2s',
    },
  }

  return (
    <div style={{ minHeight: '100vh', background: '#fff' }}>

      {/* ══ HERO ══════════════════════════════════════════════ */}
      <section style={{
        background: '#0b0e14', position: 'relative', overflow: 'hidden',
        paddingBottom: 0,
      }}>

        {/* Grid */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'linear-gradient(rgba(255,255,255,.025) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.025) 1px,transparent 1px)',
          backgroundSize: '32px 32px', pointerEvents: 'none',
        }} />

        {/* Spotlight sweep */}
        <div style={{
          position: 'absolute', top: -100, left: '50%',
          transform: 'translateX(-50%)',
          width: 600, height: 600, borderRadius: '50%',
          background: 'conic-gradient(from 0deg,transparent 0deg,rgba(22,163,74,.05) 20deg,transparent 40deg)',
          animation: 'spotSweep 10s linear infinite',
          pointerEvents: 'none',
        }} />

        {/* Glow orb */}
        <div style={{
          position: 'absolute', top: '10%', left: '50%',
          transform: 'translateX(-50%)',
          width: 360, height: 360, borderRadius: '50%',
          background: 'radial-gradient(circle,rgba(22,163,74,.18) 0%,transparent 70%)',
          animation: 'pulse-glow 3.5s ease-in-out infinite',
          pointerEvents: 'none',
        }} />

        {/* Pitch */}
        <PitchLines />

        {/* Corner flags */}
        {[
          { top: 14, left: 14 },
          { top: 14, right: 14, transform: 'scaleX(-1)' },
        ].map((s, i) => (
          <div key={i} style={{
            position: 'absolute', fontSize: 18, ...s,
            animation: 'flagWave 2s ease-in-out infinite',
            transformOrigin: 'bottom center',
            animationDelay: `${i * 0.5}s`,
          }}>🚩</div>
        ))}

        {/* Jersey numbers */}
        <JerseyNum num="7"  left="5%"  size="88px" duration={9}  delay={0} />
        <JerseyNum num="10" left="18%" size="64px" duration={12} delay={2} />
        <JerseyNum num="9"  left="75%" size="96px" duration={8}  delay={1} />
        <JerseyNum num="11" left="62%" size="54px" duration={14} delay={4} />
        <JerseyNum num="1"  left="44%" size="72px" duration={11} delay={3} />

        {/* Particles */}
        {[
          { left:'10%', size:'8px',  color:'#16a34a', duration:4,   delay:0   },
          { left:'26%', size:'5px',  color:'#4ade80', duration:5.5, delay:1   },
          { left:'52%', size:'7px',  color:'#16a34a', duration:4.5, delay:2   },
          { left:'70%', size:'4px',  color:'#86efac', duration:6,   delay:0.5 },
          { left:'86%', size:'6px',  color:'#16a34a', duration:3.8, delay:1.5 },
          { left:'38%', size:'5px',  color:'#4ade80', duration:5,   delay:3   },
        ].map((p, i) => <Particle key={i} {...p} />)}

        {/* Rolling ball */}
        <div style={{
          position: 'absolute', bottom: 16, fontSize: 22,
          animation: 'rollAcross 6s linear infinite',
          filter: 'drop-shadow(0 4px 10px rgba(0,0,0,.5))',
          pointerEvents: 'none',
        }}>⚽</div>

        {/* ── Main content ── */}
        <div style={{
          position: 'relative', zIndex: 10,
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          padding: '40px 24px 32px', textAlign: 'center',
        }}>

          {/* Logo */}
          <div style={{
            width: 60, height: 60, borderRadius: 18,
            background: 'rgba(22,163,74,.15)',
            border: '1.5px solid rgba(22,163,74,.4)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            marginBottom: 14,
            animation: 'logoIn 0.8s cubic-bezier(0.34,1.56,0.64,1) both',
            animationDelay: '0.2s', opacity: 0,
          }}>
            <div style={{
              width: 38, height: 38, borderRadius: 12, background: '#16a34a',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20,
            }}>🏆</div>
          </div>

          <div style={{
            fontFamily: "'Barlow Condensed',sans-serif", fontSize: 11, fontWeight: 700,
            letterSpacing: '0.25em', color: '#16a34a', textTransform: 'uppercase',
            animation: 'fadeUp 0.6s ease both', animationDelay: '0.5s', opacity: 0,
          }}>Est. 2024 · Lebanon</div>

          <div style={{
            fontFamily: "'Barlow Condensed',sans-serif",
            fontSize: 'clamp(44px, 10vw, 64px)', fontWeight: 900,
            lineHeight: 0.9, letterSpacing: '-1px', color: '#fff',
            margin: '8px 0 6px',
            animation: 'fadeUp 0.7s ease both', animationDelay: '0.65s', opacity: 0,
          }}>
            SPORTS<br />
            <em style={{ color: '#16a34a', fontStyle: 'italic' }}>ACADEMY</em>
          </div>

          <div style={{
            fontSize: 13, color: '#4b5563', lineHeight: 1.6, maxWidth: 300,
            animation: 'fadeUp 0.6s ease both', animationDelay: '0.8s', opacity: 0,
          }}>
            Professional training for football &amp; basketball.<br />
            Book sessions online. Track your players.
          </div>

          {/* Stats */}
          <div style={{
            display: 'flex', gap: 0, margin: '20px 0',
            background: 'rgba(255,255,255,.04)',
            border: '0.5px solid rgba(255,255,255,.08)',
            borderRadius: 12, overflow: 'hidden',
            animation: 'fadeUp 0.6s ease both', animationDelay: '0.95s', opacity: 0,
          }}>
            {[
              { val: players,  label: 'Players'    },
              { val: sessions, label: 'Sessions'   },
              { val: monthly,  label: 'This Month' },
            ].map(({ val, label }, i) => (
              <div key={i} style={{
                padding: '10px 20px', textAlign: 'center',
                borderRight: i < 2 ? '0.5px solid rgba(255,255,255,.06)' : 'none',
              }}>
                <div style={{
                  fontFamily: "'Barlow Condensed',sans-serif",
                  fontSize: 24, fontWeight: 900, color: '#fff',
                }}>{val}</div>
                <div style={{
                  fontSize: 9, fontWeight: 700, color: '#4b5563',
                  textTransform: 'uppercase', letterSpacing: '0.08em', marginTop: 2,
                  fontFamily: "'Barlow',sans-serif",
                }}>{label}</div>
              </div>
            ))}
          </div>

          {/* 3 Buttons */}
          <div style={{
            display: 'grid', gridTemplateColumns: '1fr 1fr 1fr',
            gap: 8, width: '100%', maxWidth: 380,
            animation: 'fadeUp 0.6s ease both', animationDelay: '1.1s', opacity: 0,
          }}>
            {[
              {
                sport: 'playground', emoji: '🏟️', label: 'Reserve', sub: 'Playground',
                bg: '#0f172a', border: 'rgba(59,130,246,.3)',
                labelColor: '#93c5fd', subColor: '#3b82f6',
                onClick: () => navigate('/reserve'),
              },
              {
                sport: 'football', emoji: '⚽', label: 'Football', sub: 'Academy',
                bg: '#052e16', border: 'rgba(22,163,74,.4)',
                labelColor: '#86efac', subColor: '#4ade80',
                onClick: () => goAcademy('football'),
                lock: true,
              },
              {
                sport: 'basketball', emoji: '🏀', label: 'Basketball', sub: 'Academy',
                bg: '#431407', border: 'rgba(234,88,12,.4)',
                labelColor: '#fdba74', subColor: '#f97316',
                onClick: () => goAcademy('basketball'),
                lock: true,
              },
            ].map(({ emoji, label, sub, bg, border, labelColor, subColor, onClick, lock }) => (
              <button
                key={label}
                onClick={onClick}
                style={{
                  borderRadius: 14, overflow: 'hidden', cursor: 'pointer',
                  background: bg, border: `1px solid ${border}`,
                  padding: '16px 8px 13px',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5,
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  position: 'relative',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.transform = 'translateY(-4px) scale(1.03)'
                  e.currentTarget.style.boxShadow = `0 12px 32px ${border}`
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.transform = 'translateY(0) scale(1)'
                  e.currentTarget.style.boxShadow = 'none'
                }}
              >
                {lock && (
                  <div style={{ position: 'absolute', top: 6, right: 6, fontSize: 9, color: labelColor, opacity: 0.6 }}>🔒</div>
                )}
                <div style={{ fontSize: 26, filter: 'drop-shadow(0 2px 6px rgba(0,0,0,.5))', transition: 'transform 0.3s' }}>
                  {emoji}
                </div>
                <div style={{
                  fontFamily: "'Barlow Condensed',sans-serif",
                  fontSize: 13, fontWeight: 900, letterSpacing: '0.06em',
                  textTransform: 'uppercase', color: labelColor,
                }}>{label}</div>
                <div style={{ fontSize: 9, fontWeight: 600, color: subColor }}>{sub}</div>
              </button>
            ))}
          </div>

          {/* Feature icons strip */}
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(4,1fr)',
            width: '100%', borderTop: '0.5px solid rgba(255,255,255,.06)',
            marginTop: 24,
            animation: 'fadeUp 0.6s ease both', animationDelay: '1.25s', opacity: 0,
          }}>
            {[
              { icon: '📅', label: 'Reservations' },
              { icon: '👥', label: 'Players'      },
              { icon: '📊', label: 'Reports'      },
              { icon: '📱', label: 'WhatsApp'     },
            ].map(({ icon, label }, i) => (
              <div key={i} style={{
                padding: '12px 4px', textAlign: 'center',
                borderRight: i < 3 ? '0.5px solid rgba(255,255,255,.06)' : 'none',
              }}>
                <div style={{ fontSize: 16, marginBottom: 4 }}>{icon}</div>
                <div style={{
                  fontFamily: "'Barlow Condensed',sans-serif",
                  fontSize: 10, fontWeight: 700, color: '#4b5563',
                  textTransform: 'uppercase', letterSpacing: '0.08em',
                }}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ FEATURES SECTION ══════════════════════════════════ */}
      <section style={{ maxWidth: 720, margin: '0 auto', padding: '56px 20px' }}>
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{
            fontFamily: "'Barlow Condensed',sans-serif",
            fontSize: 11, fontWeight: 700, letterSpacing: '0.2em',
            color: '#16a34a', textTransform: 'uppercase', marginBottom: 8,
          }}>Platform Features</div>
          <h2 style={{
            fontFamily: "'Barlow Condensed',sans-serif",
            fontSize: 36, fontWeight: 900, color: '#0b0e14',
            textTransform: 'uppercase', letterSpacing: '0.02em',
          }}>Everything you need</h2>
          <p style={{ fontSize: 14, color: '#6b7280', marginTop: 6 }}>
            One platform for both academies and the playground.
          </p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px,1fr))', gap: 12 }}>
          {FEATURES.map((f, i) => (
            <FeatureCard key={f.title} {...f} delay={i * 100} />
          ))}
        </div>
      </section>

      {/* ══ FOOTER ═══════════════════════════════════════════ */}
      <footer style={{
        borderTop: '0.5px solid #e5e7eb', padding: '20px',
        textAlign: 'center', fontSize: 11,
        color: '#9ca3af', fontFamily: "'Barlow',sans-serif",
      }}>
        © {new Date().getFullYear()} Sports Academy · All rights reserved
      </footer>
    </div>
  )
}
