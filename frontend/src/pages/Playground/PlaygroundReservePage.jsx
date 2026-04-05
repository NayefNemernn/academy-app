import { useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../../utils/api'
import { MdArrowBack, MdCalendarMonth, MdAccessTime, MdPerson, MdPhone } from 'react-icons/md'

const TIME_SLOTS = ['06:00','07:00','08:00','09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00','19:00','20:00','21:00','22:00']
const DURATIONS  = ['1 hour','1.5 hours','2 hours','3 hours']

export default function PlaygroundReservePage() {
  const [form, setForm] = useState({ name: '', phone: '', date: '', startTime: '', duration: '1 hour', notes: '' })
  const [loading, setLoading]   = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.phone || !form.date || !form.startTime) return toast.error('Please fill in all required fields')
    setLoading(true)
    try { await api.post('/playground/reserve', form); setSubmitted(true); toast.success('Reservation submitted!') }
    catch (err) { toast.error(err.response?.data?.message || 'Something went wrong') }
    finally { setLoading(false) }
  }

  if (submitted) return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-page)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div className="card" style={{ padding: 40, maxWidth: 340, width: '100%', textAlign: 'center' }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>✅</div>
        <h2 style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 20, fontWeight: 900, textTransform: 'uppercase', color: 'var(--text-primary)', marginBottom: 8 }}>Reservation Submitted!</h2>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 20 }}>We'll confirm your booking shortly.</p>
        <Link to="/" className="btn btn-primary" style={{ justifyContent: 'center', display: 'flex' }}>Back to Home</Link>
      </div>
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-page)' }}>
      {/* Header */}
      <div style={{ background: '#0b0e14', padding: '24px 20px 20px' }}>
        <div style={{ maxWidth: 560, margin: '0 auto' }}>
          <Link to="/" style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            fontFamily: "'Barlow',sans-serif", fontSize: 11, fontWeight: 700,
            textTransform: 'uppercase', letterSpacing: '0.08em',
            color: '#4b5563', marginBottom: 16, textDecoration: 'none',
          }}>
            <MdArrowBack size={14} /> Back
          </Link>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: '#1d4ed8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>🏟️</div>
            <div>
              <h1 style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 900, fontSize: 22, color: '#fff', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Reserve the Playground</h1>
              <p style={{ fontFamily: "'Barlow',sans-serif", fontSize: 11, color: '#4b5563', marginTop: 2 }}>Book a time slot for your event or training</p>
            </div>
          </div>
        </div>
      </div>

      {/* Form */}
      <div style={{ maxWidth: 560, margin: '0 auto', padding: '24px 20px' }}>
        <form onSubmit={handleSubmit} className="card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label className="label"><MdPerson size={11} style={{ display: 'inline', marginRight: 4 }} />Full Name *</label>
              <input className="input" placeholder="Your name" value={form.name} onChange={e => set('name', e.target.value)} />
            </div>
            <div>
              <label className="label"><MdPhone size={11} style={{ display: 'inline', marginRight: 4 }} />Phone *</label>
              <input className="input" placeholder="+961 xx xxx xxx" value={form.phone} onChange={e => set('phone', e.target.value)} />
            </div>
          </div>
          <div>
            <label className="label"><MdCalendarMonth size={11} style={{ display: 'inline', marginRight: 4 }} />Date *</label>
            <input type="date" className="input" value={form.date} onChange={e => set('date', e.target.value)} min={new Date().toISOString().split('T')[0]} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label className="label"><MdAccessTime size={11} style={{ display: 'inline', marginRight: 4 }} />Start Time *</label>
              <select className="input" value={form.startTime} onChange={e => set('startTime', e.target.value)}>
                <option value="">Select time</option>
                {TIME_SLOTS.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Duration</label>
              <select className="input" value={form.duration} onChange={e => set('duration', e.target.value)}>
                {DURATIONS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="label">Notes (optional)</label>
            <textarea className="input" rows={3} placeholder="Any special requirements…" value={form.notes} onChange={e => set('notes', e.target.value)} />
          </div>
          <button type="submit" disabled={loading} className="btn btn-playground" style={{ justifyContent: 'center', padding: '12px', fontSize: 13 }}>
            {loading ? 'Submitting…' : '🏟️ Confirm Reservation'}
          </button>
        </form>
      </div>
    </div>
  )
}
