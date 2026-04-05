import { useState, useEffect } from 'react'
import { format, addDays, subDays, startOfWeek } from 'date-fns'
import { MdChevronLeft, MdChevronRight, MdToday } from 'react-icons/md'
import api from '../../utils/api'

const DAYS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
const HOURS = Array.from({ length: 17 }, (_, i) => i + 6) // 06:00 – 22:00

function timeToMinutes(t) {
  if (!t) return 0
  const [h, m] = t.split(':').map(Number)
  return h * 60 + (m || 0)
}

function minutesToPx(minutes, pxPerHour = 64) {
  return (minutes / 60) * pxPerHour
}

export default function WeeklySchedule({ sport, cfg, onEditReservation, onAddReservation }) {
  const [weekStart, setWeekStart] = useState(() => {
    const d = new Date()
    return startOfWeek(d, { weekStartsOn: 1 })
  })
  const [grouped, setGrouped] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    api.get(`/academy/${sport}/schedule?weekStart=${weekStart.toISOString()}`)
      .then(r => setGrouped(r.data.grouped || {}))
      .catch(() => setGrouped({}))
      .finally(() => setLoading(false))
  }, [sport, weekStart])

  const prevWeek = () => setWeekStart(d => subDays(d, 7))
  const nextWeek = () => setWeekStart(d => addDays(d, 7))
  const today    = () => setWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }))

  const PX_PER_HOUR = 64
  const GRID_START  = 6 * 60 // 06:00 in minutes

  return (
    <div className="card" style={{ overflow: 'hidden' }}>
      {/* Nav bar */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '12px 16px', borderBottom: '1px solid var(--border)',
      }}>
        <div style={{ display: 'flex', gap: 6 }}>
          <button onClick={prevWeek} style={{
            width: 28, height: 28, border: '1px solid var(--border)',
            background: 'var(--bg-surface-2)', borderRadius: 7, cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)',
          }}><MdChevronLeft size={18} /></button>
          <button onClick={nextWeek} style={{
            width: 28, height: 28, border: '1px solid var(--border)',
            background: 'var(--bg-surface-2)', borderRadius: 7, cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)',
          }}><MdChevronRight size={18} /></button>
          <button onClick={today} style={{
            height: 28, padding: '0 10px', border: '1px solid var(--border)',
            background: 'var(--bg-surface-2)', borderRadius: 7, cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: 4, color: 'var(--text-muted)',
            fontFamily: "'Barlow',sans-serif", fontSize: 11, fontWeight: 700,
            textTransform: 'uppercase', letterSpacing: '0.06em',
          }}>
            <MdToday size={14} /> Today
          </button>
        </div>
        <span style={{
          fontFamily: "'Barlow Condensed',sans-serif", fontSize: 14, fontWeight: 800,
          textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-primary)',
        }}>
          {format(weekStart, 'dd MMM')} – {format(addDays(weekStart, 6), 'dd MMM yyyy')}
        </span>
      </div>

      {loading ? (
        <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-faint)' }}>Loading…</div>
      ) : (
        <div style={{ display: 'flex', overflowX: 'auto' }}>
          {/* Time column */}
          <div style={{ width: 48, flexShrink: 0, borderRight: '1px solid var(--border)' }}>
            <div style={{ height: 40, borderBottom: '1px solid var(--border)' }} />
            {HOURS.map(h => (
              <div key={h} style={{
                height: PX_PER_HOUR, borderBottom: '1px solid var(--border-subtle)',
                display: 'flex', alignItems: 'flex-start', paddingTop: 4, paddingRight: 6,
                justifyContent: 'flex-end',
                fontFamily: "'Barlow',sans-serif", fontSize: 10, fontWeight: 600,
                color: 'var(--text-faint)',
              }}>
                {String(h).padStart(2,'0')}:00
              </div>
            ))}
          </div>

          {/* Day columns */}
          {DAYS.map((day, di) => {
            const dayDate = addDays(weekStart, di)
            const isToday = format(dayDate, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd')
            const dayRes  = grouped[day] || []

            return (
              <div key={day} style={{ flex: 1, minWidth: 100, borderRight: di < 6 ? '1px solid var(--border-subtle)' : 'none' }}>
                {/* Day header */}
                <div style={{
                  height: 40, borderBottom: '1px solid var(--border)',
                  display: 'flex', flexDirection: 'column', alignItems: 'center',
                  justifyContent: 'center', gap: 1,
                  background: isToday ? `${cfg.primary}15` : 'var(--table-head-bg)',
                }}>
                  <span style={{
                    fontFamily: "'Barlow',sans-serif", fontSize: 9, fontWeight: 700,
                    textTransform: 'uppercase', letterSpacing: '0.08em',
                    color: isToday ? cfg.primary : 'var(--text-faint)',
                  }}>{day}</span>
                  <span style={{
                    fontFamily: "'Barlow Condensed',sans-serif", fontSize: 13, fontWeight: 800,
                    color: isToday ? cfg.primary : 'var(--text-secondary)',
                  }}>{format(dayDate, 'd')}</span>
                </div>

                {/* Hour grid + events */}
                <div style={{ position: 'relative', height: HOURS.length * PX_PER_HOUR }}>
                  {/* Hour lines */}
                  {HOURS.map((h, i) => (
                    <div key={h} style={{
                      position: 'absolute', left: 0, right: 0,
                      top: i * PX_PER_HOUR,
                      height: PX_PER_HOUR,
                      borderBottom: '1px solid var(--border-subtle)',
                    }} />
                  ))}

                  {/* Click to add */}
                  <div
                    onClick={() => onAddReservation && onAddReservation(dayDate)}
                    style={{ position: 'absolute', inset: 0, cursor: 'pointer', zIndex: 0 }}
                  />

                  {/* Reservation blocks */}
                  {dayRes.map((r, i) => {
                    const startMin = timeToMinutes(r.startTime)
                    const endMin   = r.endTime ? timeToMinutes(r.endTime) : startMin + 60
                    const top      = minutesToPx(startMin - GRID_START, PX_PER_HOUR)
                    const height   = Math.max(minutesToPx(endMin - startMin, PX_PER_HOUR), 24)

                    return (
                      <div
                        key={r._id || i}
                        onClick={(e) => { e.stopPropagation(); onEditReservation && onEditReservation(r) }}
                        style={{
                          position: 'absolute', left: 2, right: 2,
                          top, height,
                          borderRadius: 6,
                          background: r.paid ? `${cfg.primary}22` : 'var(--unpaid-bg)',
                          borderLeft: `3px solid ${r.paid ? cfg.primary : 'var(--unpaid-text)'}`,
                          padding: '2px 5px',
                          cursor: 'pointer', zIndex: 1,
                          overflow: 'hidden',
                          transition: 'opacity 0.15s',
                        }}
                        onMouseEnter={e => e.currentTarget.style.opacity = '0.8'}
                        onMouseLeave={e => e.currentTarget.style.opacity = '1'}
                        title={`${r.clientName} — ${r.startTime}${r.endTime ? ` to ${r.endTime}` : ''}`}
                      >
                        <div style={{
                          fontFamily: "'Barlow',sans-serif", fontSize: 10, fontWeight: 700,
                          color: r.paid ? cfg.primary : 'var(--unpaid-text)',
                          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                          lineHeight: 1.3,
                        }}>
                          {r.startTime} {r.clientName}
                        </div>
                        {height > 32 && (
                          <div style={{ fontSize: 9, color: 'var(--text-muted)', marginTop: 1 }}>
                            ${r.cost || 0} · {r.paid ? 'paid' : 'unpaid'}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
