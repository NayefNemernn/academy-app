import { useState, useEffect } from 'react'
import { format, parseISO } from 'date-fns'
import api from '../../utils/api'
import toast from 'react-hot-toast'
import { MdDelete, MdSearch } from 'react-icons/md'

const STATUS_STYLES = {
  pending:   { background: 'rgba(234,179,8,.12)',  color: '#b45309' },
  confirmed: { background: 'var(--paid-bg)',        color: 'var(--paid-text)'   },
  cancelled: { background: 'var(--unpaid-bg)',      color: 'var(--unpaid-text)' },
}

export default function PlaygroundAdmin() {
  const [reservations, setRes] = useState([])
  const [loading, setLoading]  = useState(true)
  const [search, setSearch]    = useState('')

  const load = () => {
    setLoading(true)
    api.get('/playground/reservations')
      .then(r => setRes(r.data))
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  const updateStatus = async (id, status) => {
    try { await api.patch(`/playground/reservations/${id}`, { status }); toast.success(`Marked as ${status}`); load() }
    catch { toast.error('Failed') }
  }
  const togglePaid = async (r) => {
    try { await api.patch(`/playground/reservations/${r._id}`, { paid: !r.paid }); load() }
    catch { toast.error('Failed') }
  }
  const handleDelete = async (id) => {
    if (!confirm('Delete?')) return
    try { await api.delete(`/playground/reservations/${id}`); toast.success('Deleted'); load() }
    catch { toast.error('Failed') }
  }

  const filtered = reservations.filter(r =>
    r.name?.toLowerCase().includes(search.toLowerCase()) || r.phone?.includes(search)
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }} className="anim-fade-up">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 className="page-title">🏟️ Playground</h2>
          <p className="page-sub">Public booking requests</p>
        </div>
        <div className="stat-strip" style={{ fontSize: 12 }}>
          {[
            { label: 'Pending',   val: reservations.filter(r => r.status === 'pending').length,   color: '#b45309' },
            { label: 'Confirmed', val: reservations.filter(r => r.status === 'confirmed').length, color: 'var(--paid-text)' },
          ].map(({ label, val, color }) => (
            <div key={label} className="stat-strip-item">
              <div className="stat-strip-num" style={{ color }}>{val}</div>
              <div className="stat-strip-label">{label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="search-wrap">
        <MdSearch className="search-icon" size={16} />
        <input className="input" placeholder="Search by name or phone…" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-faint)' }}>Loading…</div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: 48, textAlign: 'center' }}>
            <p style={{ fontSize: 28, marginBottom: 8 }}>🏟️</p>
            <p style={{ color: 'var(--text-faint)', fontSize: 12 }}>No playground reservations yet</p>
          </div>
        ) : (
          <div className="tbl-wrap">
            <table className="tbl">
              <thead><tr>{['Name','Phone','Date','Time','Duration','Status','Paid',''].map(h => <th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {filtered.map(r => (
                  <tr key={r._id}>
                    <td className="name">{r.name}</td>
                    <td className="muted">{r.phone || '—'}</td>
                    <td>{r.date ? format(parseISO(r.date), 'dd MMM yyyy') : '—'}</td>
                    <td>{r.startTime}</td>
                    <td className="muted">{r.duration || '—'}</td>
                    <td>
                      <select
                        value={r.status}
                        onChange={e => updateStatus(r._id, e.target.value)}
                        style={{
                          ...STATUS_STYLES[r.status],
                          fontFamily: "'Barlow',sans-serif", fontSize: 10, fontWeight: 700,
                          textTransform: 'uppercase', letterSpacing: '0.06em',
                          padding: '3px 8px', borderRadius: 20, border: 'none', cursor: 'pointer',
                        }}
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td>
                      <button onClick={() => togglePaid(r)}
                        className={`badge ${r.paid ? 'badge-paid' : 'badge-unpaid'}`} style={{ cursor: 'pointer' }}>
                        {r.paid ? 'Paid' : 'Unpaid'}
                      </button>
                    </td>
                    <td>
                      <button onClick={() => handleDelete(r._id)} className="act-btn del"><MdDelete size={14} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
