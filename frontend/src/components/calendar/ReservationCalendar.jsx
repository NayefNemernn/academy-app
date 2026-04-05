import { useState } from 'react'
import {
  format, startOfMonth, endOfMonth, startOfWeek, endOfWeek,
  addDays, addMonths, subMonths, isSameMonth, isToday, parseISO
} from 'date-fns'
import { MdChevronLeft, MdChevronRight } from 'react-icons/md'

export default function ReservationCalendar({ reservations = [], cfg, onDayClick }) {
  const [current, setCurrent] = useState(new Date())

  const monthStart = startOfMonth(current)
  const monthEnd   = endOfMonth(current)
  const gridStart  = startOfWeek(monthStart, { weekStartsOn: 1 })
  const gridEnd    = endOfWeek(monthEnd,     { weekStartsOn: 1 })

  const weeks = []
  let day = gridStart
  while (day <= gridEnd) {
    const week = []
    for (let i = 0; i < 7; i++) { week.push(day); day = addDays(day, 1) }
    weeks.push(week)
  }

  const byDate = {}
  reservations.forEach(r => {
    if (!r.date) return
    const key = format(parseISO(r.date), 'yyyy-MM-dd')
    if (!byDate[key]) byDate[key] = []
    byDate[key].push(r)
  })

  const DAY_LABELS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']

  return (
    <div className="card" style={{ overflow: 'hidden' }}>
      {/* Month nav */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '12px 16px', borderBottom: '1px solid var(--border)',
      }}>
        <button onClick={() => setCurrent(subMonths(current, 1))} style={{
          width: 28, height: 28, borderRadius: 8, border: '1px solid var(--border)',
          background: 'var(--bg-surface-2)', color: 'var(--text-muted)',
          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <MdChevronLeft size={18} />
        </button>
        <span style={{
          fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 800,
          fontSize: 15, textTransform: 'uppercase', letterSpacing: '0.04em',
          color: 'var(--text-primary)',
        }}>
          {format(current, 'MMMM yyyy')}
        </span>
        <button onClick={() => setCurrent(addMonths(current, 1))} style={{
          width: 28, height: 28, borderRadius: 8, border: '1px solid var(--border)',
          background: 'var(--bg-surface-2)', color: 'var(--text-muted)',
          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <MdChevronRight size={18} />
        </button>
      </div>

      {/* Day labels */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(7,1fr)',
        borderBottom: '1px solid var(--border)',
        background: 'var(--table-head-bg)',
      }}>
        {DAY_LABELS.map(d => (
          <div key={d} style={{
            textAlign: 'center',
            fontFamily: "'Barlow',sans-serif", fontSize: 10, fontWeight: 700,
            textTransform: 'uppercase', letterSpacing: '0.08em',
            color: 'var(--text-faint)', padding: '6px 0',
          }}>{d}</div>
        ))}
      </div>

      {/* Grid */}
      {weeks.map((week, wi) => (
        <div key={wi} style={{
          display: 'grid', gridTemplateColumns: 'repeat(7,1fr)',
          borderBottom: wi < weeks.length - 1 ? '1px solid var(--border-subtle)' : 'none',
        }}>
          {week.map((d, di) => {
            const key    = format(d, 'yyyy-MM-dd')
            const items  = byDate[key] || []
            const inMon  = isSameMonth(d, current)
            const today  = isToday(d)

            return (
              <div
                key={di}
                onClick={() => onDayClick && onDayClick(d, items)}
                style={{
                  minHeight: 72, padding: '4px 3px',
                  borderRight: di < 6 ? '1px solid var(--border-subtle)' : 'none',
                  cursor: 'pointer',
                  background: inMon ? 'transparent' : 'var(--bg-surface-2)',
                  transition: 'background 0.15s',
                }}
                onMouseEnter={e => { if (inMon) e.currentTarget.style.background = 'var(--table-row-hover)' }}
                onMouseLeave={e => { e.currentTarget.style.background = inMon ? 'transparent' : 'var(--bg-surface-2)' }}
              >
                {/* Day number */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 2 }}>
                  <span style={{
                    width: 20, height: 20, borderRadius: 5,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 700, fontSize: 11,
                    background: today ? cfg.primary : 'transparent',
                    color: today ? '#fff' : inMon ? 'var(--text-secondary)' : 'var(--text-faint)',
                  }}>{format(d, 'd')}</span>
                </div>

                {/* Events */}
                {items.slice(0, 3).map((r, i) => (
                  <div key={i} style={{
                    fontSize: 9, fontFamily: "'Barlow',sans-serif", fontWeight: 600,
                    padding: '1px 4px', borderRadius: 3, marginBottom: 1,
                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                    background: r.paid ? 'var(--paid-bg)' : 'var(--unpaid-bg)',
                    color: r.paid ? 'var(--paid-text)' : 'var(--unpaid-text)',
                  }} title={`${r.clientName} — ${r.startTime}`}>
                    {r.startTime} {r.clientName}
                  </div>
                ))}
                {items.length > 3 && (
                  <div style={{ fontSize: 9, color: 'var(--text-faint)', fontFamily: "'Barlow',sans-serif", padding: '0 3px', fontWeight: 600 }}>
                    +{items.length - 3} more
                  </div>
                )}
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}
