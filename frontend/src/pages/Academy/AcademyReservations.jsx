import { useState, useEffect } from 'react'
import { useOutletContext } from 'react-router-dom'
import { format, parseISO } from 'date-fns'
import api from '../../utils/api'
import toast from 'react-hot-toast'
import ReservationCalendar from '../../components/calendar/ReservationCalendar'
import DayModal from '../../components/calendar/DayModal'
import WeeklySchedule from '../../components/calendar/WeeklySchedule'
import {
  MdAdd, MdDelete, MdEdit, MdSearch,
  MdCalendarMonth, MdViewList, MdViewWeek, MdPerson,
} from 'react-icons/md'

const EMPTY = {
  clientName: '', phone: '', date: '', startTime: '', endTime: '',
  cost: '', paid: false, notes: '', recurring: false, recurringDays: [],
}
const DAYS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']

export default function AcademyReservations() {
  const { sport, cfg }          = useOutletContext()
  const [reservations, setRes]  = useState([])
  const [contacts, setContacts] = useState([])
  const [settings, setSettings] = useState({})
  const [loading, setLoading]   = useState(true)
  const [view, setView]         = useState('calendar')
  const [search, setSearch]     = useState('')
  const [showModal, setModal]   = useState(false)
  const [editing, setEditing]   = useState(null)
  const [form, setForm]         = useState(EMPTY)
  const [saving, setSaving]     = useState(false)
  const [dayModal, setDayModal] = useState(null)
  const [showContactPicker, setContactPicker] = useState(false)

  const load = () => {
    setLoading(true)
    Promise.all([
      api.get(`/academy/${sport}/reservations`),
      api.get(`/academy/${sport}/contacts`),
      api.get(`/academy/${sport}/settings`),
    ])
      .then(([r, c, s]) => { setRes(r.data); setContacts(c.data); setSettings(s.data || {}) })
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [sport])

  const openNew = (prefillDate) => {
    const defaultCost = settings?.defaultSessionCost || ''
    setForm({ ...EMPTY, date: prefillDate ? format(prefillDate, 'yyyy-MM-dd') : '', cost: defaultCost })
    setEditing(null); setModal(true)
  }

  const openEdit = (r) => {
    setForm({
      clientName: r.clientName, phone: r.phone || '',
      date: r.date?.split('T')[0] ?? '', startTime: r.startTime || '',
      endTime: r.endTime || '', cost: r.cost ?? '', paid: r.paid || false,
      notes: r.notes || '', recurring: r.recurring || false,
      recurringDays: r.recurringDays || [],
    })
    setEditing(r._id); setModal(true)
  }

  const pickContact = (c) => {
    setForm(f => ({ ...f, clientName: c.name, phone: c.phone || '' }))
    setContactPicker(false)
  }

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const toggleDay = (d) => setForm(f => ({
    ...f,
    recurringDays: f.recurringDays.includes(d)
      ? f.recurringDays.filter(x => x !== d)
      : [...f.recurringDays, d],
  }))

  const handleSave = async (e) => {
    e.preventDefault()
    if (!form.clientName || !form.date || !form.startTime)
      return toast.error('Name, date and start time required')
    setSaving(true)
    try {
      if (editing) { await api.put(`/academy/${sport}/reservations/${editing}`, form); toast.success('Updated') }
      else         { await api.post(`/academy/${sport}/reservations`, form); toast.success('Added') }
      setModal(false); load()
    } catch (err) { toast.error(err.response?.data?.message || 'Error') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this reservation?')) return
    try { await api.delete(`/academy/${sport}/reservations/${id}`); toast.success('Deleted'); load() }
    catch { toast.error('Failed') }
  }

  const filtered = reservations.filter(r =>
    r.clientName?.toLowerCase().includes(search.toLowerCase()) || r.phone?.includes(search)
  )

  const VIEWS = [
    { id: 'calendar', label: 'Calendar', Icon: MdCalendarMonth },
    { id: 'schedule', label: 'Schedule',  Icon: MdViewWeek     },
    { id: 'list',     label: 'List',      Icon: MdViewList     },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }} className="anim-fade-up">

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 className="page-title">Reservations</h2>
          <p className="page-sub">{cfg.label}</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <div className="filter-group">
            {VIEWS.map(({ id, label, Icon }) => (
              <button key={id} onClick={() => setView(id)}
                className={`filter-pill ${view === id ? 'active' : ''}`}
                style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <Icon size={12} /> {label}
              </button>
            ))}
          </div>
          <button onClick={() => openNew()} className="btn" style={{ background: cfg.primary, color: '#fff' }}>
            <MdAdd size={16} /> New
          </button>
        </div>
      </div>

      {/* Calendar view */}
      {view === 'calendar' && (
        <>
          {loading
            ? <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-faint)' }}>Loading…</div>
            : <ReservationCalendar reservations={reservations} cfg={cfg}
                onDayClick={(date, items) => setDayModal({ date, items })} />
          }
          {dayModal && (
            <DayModal date={dayModal.date} reservations={dayModal.items}
              cfg={cfg} sport={sport} academyName={settings.name}
              onClose={() => setDayModal(null)}
              onAdd={openNew} onEdit={openEdit} />
          )}
        </>
      )}

      {/* Schedule / timetable view */}
      {view === 'schedule' && (
        <WeeklySchedule
          sport={sport} cfg={cfg}
          onEditReservation={openEdit}
          onAddReservation={openNew}
        />
      )}

      {/* List view */}
      {view === 'list' && (
        <>
          <div className="search-wrap">
            <MdSearch className="search-icon" size={16} />
            <input className="input" placeholder="Search by name or phone…"
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="card" style={{ overflow: 'hidden' }}>
            {loading ? (
              <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-faint)' }}>Loading…</div>
            ) : filtered.length === 0 ? (
              <div style={{ padding: 48, textAlign: 'center' }}>
                <MdCalendarMonth size={40} style={{ color: 'var(--border)', display: 'block', margin: '0 auto 10px' }} />
                <p style={{ color: 'var(--text-faint)', fontSize: 12 }}>No reservations yet</p>
              </div>
            ) : (
              <div className="tbl-wrap">
                <table className="tbl">
                  <thead>
                    <tr>{['Client','Phone','Date','Time','Cost','Status',''].map(h => <th key={h}>{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {filtered.map(r => (
                      <tr key={r._id}>
                        <td className="name">{r.clientName}</td>
                        <td className="muted">{r.phone || '—'}</td>
                        <td>{r.date ? format(parseISO(r.date), 'dd MMM yyyy') : '—'}</td>
                        <td>{r.startTime}{r.endTime ? ` – ${r.endTime}` : ''}</td>
                        <td style={{ fontWeight: 700 }}>${r.cost || 0}</td>
                        <td><span className={`badge ${r.paid ? 'badge-paid' : 'badge-unpaid'}`}>{r.paid ? 'Paid' : 'Unpaid'}</span></td>
                        <td>
                          <div style={{ display: 'flex', gap: 4 }}>
                            <button onClick={() => openEdit(r)} className="act-btn edit"><MdEdit size={14} /></button>
                            <button onClick={() => handleDelete(r._id)} className="act-btn del"><MdDelete size={14} /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {/* Reservation form modal */}
      {showModal && (
        <div className="modal-backdrop">
          <div className="modal-box" style={{ maxWidth: 500 }}>
            <div className="modal-header">
              <span className="modal-title">{editing ? 'Edit Reservation' : 'New Reservation'}</span>
              <button onClick={() => setModal(false)} className="modal-close">✕</button>
            </div>
            <form onSubmit={handleSave} className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

              {/* Client name + contact picker */}
              <div>
                <label className="label">Client Name *</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input className="input" value={form.clientName}
                    onChange={e => set('clientName', e.target.value)} placeholder="Full name"
                    style={{ flex: 1 }} />
                  {contacts.length > 0 && (
                    <button type="button" onClick={() => setContactPicker(true)}
                      className="act-btn" style={{ flexShrink: 0, width: 'auto', padding: '0 10px', gap: 4, whiteSpace: 'nowrap' }}>
                      <MdPerson size={14} /> Pick
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="label">Phone</label>
                <input className="input" value={form.phone}
                  onChange={e => set('phone', e.target.value)} placeholder="+961…" />
              </div>

              <div>
                <label className="label">Date *</label>
                <input type="date" className="input" value={form.date}
                  onChange={e => set('date', e.target.value)} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="label">Start Time *</label>
                  <input type="time" className="input" value={form.startTime}
                    onChange={e => set('startTime', e.target.value)} />
                </div>
                <div>
                  <label className="label">End Time</label>
                  <input type="time" className="input" value={form.endTime}
                    onChange={e => set('endTime', e.target.value)} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="label">Cost ($)</label>
                  <input type="number" className="input" value={form.cost}
                    onChange={e => set('cost', e.target.value)} placeholder="0" min="0" />
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-end', paddingBottom: 2 }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 7, cursor: 'pointer' }}>
                    <input type="checkbox" checked={form.paid} onChange={e => set('paid', e.target.checked)}
                      style={{ width: 15, height: 15, accentColor: '#16a34a' }} />
                    <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', fontFamily: "'Barlow',sans-serif" }}>Paid</span>
                  </label>
                </div>
              </div>

              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: 7, cursor: 'pointer', marginBottom: 8 }}>
                  <input type="checkbox" checked={form.recurring} onChange={e => set('recurring', e.target.checked)}
                    style={{ width: 15, height: 15, accentColor: '#3b82f6' }} />
                  <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', fontFamily: "'Barlow',sans-serif", textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    Recurring every week
                  </span>
                </label>
                {form.recurring && (
                  <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', paddingLeft: 22 }}>
                    {DAYS.map(d => (
                      <button type="button" key={d} onClick={() => toggleDay(d)} style={{
                        padding: '4px 10px', borderRadius: 7,
                        border: `1px solid ${form.recurringDays.includes(d) ? cfg.primary : 'var(--border)'}`,
                        background: form.recurringDays.includes(d) ? cfg.primary : 'var(--bg-surface)',
                        color: form.recurringDays.includes(d) ? '#fff' : 'var(--text-muted)',
                        fontFamily: "'Barlow',sans-serif", fontSize: 11, fontWeight: 700,
                        cursor: 'pointer', transition: 'all 0.15s',
                      }}>{d}</button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="label">Notes</label>
                <textarea className="input" rows={2} value={form.notes}
                  onChange={e => set('notes', e.target.value)} placeholder="Optional…" />
              </div>

              <div style={{ display: 'flex', gap: 10, paddingTop: 4 }}>
                <button type="button" onClick={() => setModal(false)} className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>Cancel</button>
                <button type="submit" disabled={saving} className="btn" style={{ flex: 1, justifyContent: 'center', background: cfg.primary, color: '#fff' }}>
                  {saving ? 'Saving…' : editing ? 'Update' : 'Add'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Contact picker modal */}
      {showContactPicker && (
        <div className="modal-backdrop" style={{ zIndex: 60 }}>
          <div className="modal-box" style={{ maxWidth: 380 }}>
            <div className="modal-header">
              <span className="modal-title">Pick Contact</span>
              <button onClick={() => setContactPicker(false)} className="modal-close">✕</button>
            </div>
            <div style={{ maxHeight: 320, overflowY: 'auto' }}>
              {contacts.map(c => (
                <button key={c._id} onClick={() => pickContact(c)} style={{
                  width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '12px 20px', background: 'none', border: 'none', borderBottom: '1px solid var(--border-subtle)',
                  cursor: 'pointer', textAlign: 'left', transition: 'background 0.15s',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--table-row-hover)'}
                onMouseLeave={e => e.currentTarget.style.background = 'none'}
                >
                  <div>
                    <div style={{ fontFamily: "'Barlow',sans-serif", fontWeight: 700, fontSize: 13, color: 'var(--text-primary)' }}>{c.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 1 }}>{c.phone || 'No phone'}</div>
                  </div>
                  <MdPerson size={16} style={{ color: 'var(--text-faint)' }} />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
