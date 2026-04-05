import { useOutletContext, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { format, parseISO } from 'date-fns'
import api from '../../utils/api'
import {
  MdPeople, MdCheckCircle, MdCancel, MdCalendarMonth,
  MdTrendingUp, MdTrendingDown, MdArrowForward,
} from 'react-icons/md'

export default function AcademyDashboard() {
  const { sport, cfg } = useOutletContext()
  const navigate       = useNavigate()
  const [stats, setStats]           = useState(null)
  const [recentRes, setRecentRes]   = useState([])
  const [unpaidClients, setUnpaid]  = useState([])
  const [loading, setLoading]       = useState(true)

  useEffect(() => {
    setLoading(true)
    Promise.all([
      api.get(`/academy/${sport}/stats`),
      api.get(`/academy/${sport}/reservations`),
      api.get(`/academy/${sport}/clients`),
    ])
      .then(([s, r, c]) => {
        setStats(s.data)
        setRecentRes(r.data.slice(0, 5))
        setUnpaid(c.data.filter(cl => !cl.paid).slice(0, 5))
      })
      .catch(() => setStats({ totalPlayers: 0, paid: 0, unpaid: 0, thisMonth: 0, totalRevenue: 0, totalCosts: 0 }))
      .finally(() => setLoading(false))
  }, [sport])

  const netProfit = (stats?.totalRevenue || 0) - (stats?.totalCosts || 0)

  const STAT_CARDS = stats ? [
    { label: 'Total Players',   value: stats.totalPlayers,  accent: '#6b7280', color: 'var(--text-primary)', Icon: MdPeople        },
    { label: 'Paid',            value: stats.paid,           accent: '#16a34a', color: 'var(--paid-text)',   Icon: MdCheckCircle   },
    { label: 'Unpaid',          value: stats.unpaid,         accent: '#ef4444', color: 'var(--unpaid-text)', Icon: MdCancel        },
    { label: 'Sessions / Month',value: stats.thisMonth,      accent: '#3b82f6', color: '#3b82f6',            Icon: MdCalendarMonth },
    { label: 'Total Revenue',   value: `$${stats.totalRevenue || 0}`, accent: '#16a34a', color: 'var(--paid-text)', Icon: MdTrendingUp  },
    { label: 'Total Costs',     value: `$${stats.totalCosts || 0}`,   accent: '#ef4444', color: 'var(--unpaid-text)', Icon: MdTrendingDown },
  ] : []

  const go = (path) => navigate(`${cfg.path}/${path}`)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }} className="anim-fade-up">

      {/* Heading */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <div>
          <h2 className="page-title">{cfg.emoji} {cfg.label}</h2>
          <p className="page-sub">Overview — this month</p>
        </div>
        {/* Net profit badge */}
        {stats && (
          <div style={{
            padding: '6px 16px', borderRadius: 999,
            background: netProfit >= 0 ? 'var(--paid-bg)' : 'var(--unpaid-bg)',
            color: netProfit >= 0 ? 'var(--paid-text)' : 'var(--unpaid-text)',
            fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 900, fontSize: 14,
          }}>
            Net {netProfit >= 0 ? '+' : ''}${netProfit.toLocaleString()}
          </div>
        )}
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(130px,1fr))', gap: 10 }}>
        {STAT_CARDS.map(({ label, value, accent, color, Icon }) => (
          <div key={label} className="stat-card" style={{ borderLeft: `3px solid ${accent}` }}>
            <div style={{ width: 28, height: 28, borderRadius: 7, background: `${accent}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 8, color: accent }}>
              <Icon size={16} />
            </div>
            <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 24, fontWeight: 900, color, lineHeight: 1 }}>{value ?? '—'}</div>
            <div style={{ fontFamily: "'Barlow',sans-serif", fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-faint)', marginTop: 3 }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Quick nav buttons */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))', gap: 8 }}>
        {[
          { label: 'Reservations', path: 'reservations', color: cfg.primary },
          { label: 'Players',      path: 'clients',      color: '#6b7280'   },
          { label: 'Reports',      path: 'reports',      color: '#3b82f6'   },
          { label: 'Expenses',     path: 'costs',        color: '#ef4444'   },
        ].map(({ label, path, color }) => (
          <button key={label} onClick={() => go(path)} style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '12px 14px', borderRadius: 10,
            background: 'var(--bg-surface)', border: '1px solid var(--border)',
            cursor: 'pointer', transition: 'all 0.15s',
          }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = color; e.currentTarget.style.background = `${color}08` }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--bg-surface)' }}
          >
            <span style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 800, fontSize: 13, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-primary)' }}>{label}</span>
            <MdArrowForward size={16} style={{ color }} />
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        {/* Recent reservations */}
        <div className="card" style={{ padding: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 13, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-primary)' }}>
              Recent Reservations
            </div>
            <button onClick={() => go('reservations')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: cfg.primary, fontSize: 11, fontFamily: "'Barlow',sans-serif", fontWeight: 700 }}>
              View all →
            </button>
          </div>
          {loading ? (
            <div style={{ color: 'var(--text-faint)', fontSize: 12 }}>Loading…</div>
          ) : recentRes.length === 0 ? (
            <div style={{ color: 'var(--text-faint)', fontSize: 12, textAlign: 'center', padding: '12px 0' }}>No reservations yet</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {recentRes.map(r => (
                <div key={r._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '7px 10px', borderRadius: 8, background: 'var(--bg-surface-2)', border: '1px solid var(--border-subtle)' }}>
                  <div>
                    <div style={{ fontFamily: "'Barlow',sans-serif", fontSize: 12, fontWeight: 700, color: 'var(--text-primary)' }}>{r.clientName}</div>
                    <div style={{ fontSize: 10, color: 'var(--text-faint)' }}>{r.date ? format(parseISO(r.date), 'dd MMM') : '—'} · {r.startTime}</div>
                  </div>
                  <span className={`badge ${r.paid ? 'badge-paid' : 'badge-unpaid'}`}>{r.paid ? 'Paid' : 'Unpaid'}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Unpaid players */}
        <div className="card" style={{ padding: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 13, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-primary)' }}>
              Unpaid Players
            </div>
            <button onClick={() => go('clients')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: cfg.primary, fontSize: 11, fontFamily: "'Barlow',sans-serif", fontWeight: 700 }}>
              View all →
            </button>
          </div>
          {loading ? (
            <div style={{ color: 'var(--text-faint)', fontSize: 12 }}>Loading…</div>
          ) : unpaidClients.length === 0 ? (
            <div style={{ color: 'var(--paid-text)', fontSize: 12, textAlign: 'center', padding: '12px 0' }}>✓ All players paid!</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {unpaidClients.map(c => (
                <div key={c._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '7px 10px', borderRadius: 8, background: 'var(--bg-surface-2)', border: '1px solid var(--border-subtle)' }}>
                  <div>
                    <div style={{ fontFamily: "'Barlow',sans-serif", fontSize: 12, fontWeight: 700, color: 'var(--text-primary)' }}>{c.name}</div>
                    <div style={{ fontSize: 10, color: 'var(--text-faint)' }}>{c.category || 'No category'}</div>
                  </div>
                  <span style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 800, fontSize: 13, color: 'var(--unpaid-text)' }}>${c.cost || 0}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
