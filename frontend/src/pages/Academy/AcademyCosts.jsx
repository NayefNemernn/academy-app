import { useState, useEffect } from 'react'
import { useOutletContext } from 'react-router-dom'
import { format, parseISO } from 'date-fns'
import api from '../../utils/api'
import toast from 'react-hot-toast'
import { MdAdd, MdDelete, MdEdit, MdSearch, MdTrendingDown } from 'react-icons/md'

const EMPTY = { title: '', amount: '', category: 'general', date: new Date().toISOString().split('T')[0], notes: '', recurring: false }

const CATEGORIES = [
  { value: 'rent',      label: 'Rent',       color: '#3b82f6' },
  { value: 'equipment', label: 'Equipment',  color: '#8b5cf6' },
  { value: 'salary',    label: 'Salary',     color: '#f97316' },
  { value: 'utilities', label: 'Utilities',  color: '#eab308' },
  { value: 'general',   label: 'General',    color: '#6b7280' },
]

const catColor = (cat) => CATEGORIES.find(c => c.value === cat)?.color || '#6b7280'
const catLabel = (cat) => CATEGORIES.find(c => c.value === cat)?.label || cat

export default function AcademyCosts() {
  const { sport, cfg }      = useOutletContext()
  const [costs, setCosts]   = useState([])
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterCat, setFilterCat] = useState('all')
  const [showModal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm]     = useState(EMPTY)
  const [saving, setSaving] = useState(false)

  const load = () => {
    setLoading(true)
    Promise.all([
      api.get(`/academy/${sport}/costs`),
      api.get(`/academy/${sport}/costs/summary`),
    ])
      .then(([c, s]) => { setCosts(c.data); setSummary(s.data) })
      .catch(() => toast.error('Failed to load costs'))
      .finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [sport])

  const openNew  = () => { setForm(EMPTY); setEditing(null); setModal(true) }
  const openEdit = (c) => {
    setForm({
      title: c.title, amount: c.amount, category: c.category,
      date: c.date?.split('T')[0] ?? '', notes: c.notes || '', recurring: c.recurring || false,
    })
    setEditing(c._id); setModal(true)
  }
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSave = async (e) => {
    e.preventDefault()
    if (!form.title || !form.amount) return toast.error('Title and amount required')
    setSaving(true)
    try {
      if (editing) { await api.put(`/academy/${sport}/costs/${editing}`, form); toast.success('Updated') }
      else         { await api.post(`/academy/${sport}/costs`, form); toast.success('Cost added') }
      setModal(false); load()
    } catch (err) { toast.error(err.response?.data?.message || 'Error') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this expense?')) return
    try { await api.delete(`/academy/${sport}/costs/${id}`); toast.success('Deleted'); load() }
    catch { toast.error('Failed') }
  }

  const filtered = costs.filter(c => {
    const s = c.title?.toLowerCase().includes(search.toLowerCase())
    const cat = filterCat === 'all' || c.category === filterCat
    return s && cat
  })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }} className="anim-fade-up">

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 className="page-title">Expenses</h2>
          <p className="page-sub">{cfg.label} — academy costs & overhead</p>
        </div>
        <button onClick={openNew} className="btn" style={{ background: cfg.primary, color: '#fff' }}>
          <MdAdd size={16} /> Add Expense
        </button>
      </div>

      {/* Summary strip */}
      {summary && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(120px,1fr))', gap: 10 }}>
          <div className="stat-card" style={{ borderLeft: '3px solid var(--unpaid-text)' }}>
            <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 22, fontWeight: 900, color: 'var(--unpaid-text)' }}>
              ${summary.grandTotal.toLocaleString()}
            </div>
            <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-faint)', marginTop: 2 }}>
              Total Expenses
            </div>
          </div>
          {summary.summary.map(({ _id, total }) => (
            <div key={_id} className="stat-card">
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: catColor(_id), marginBottom: 6 }} />
              <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 18, fontWeight: 800, color: 'var(--text-primary)' }}>
                ${total.toLocaleString()}
              </div>
              <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-faint)', marginTop: 1 }}>
                {catLabel(_id)}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <div className="search-wrap">
          <MdSearch className="search-icon" size={16} />
          <input className="input" placeholder="Search expenses…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="filter-group">
          <button onClick={() => setFilterCat('all')} className={`filter-pill ${filterCat === 'all' ? 'active' : ''}`}>All</button>
          {CATEGORIES.map(c => (
            <button key={c.value} onClick={() => setFilterCat(c.value)}
              className={`filter-pill ${filterCat === c.value ? 'active' : ''}`}>
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-faint)' }}>Loading…</div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: 48, textAlign: 'center' }}>
            <MdTrendingDown size={36} style={{ color: 'var(--border)', display: 'block', margin: '0 auto 10px' }} />
            <p style={{ color: 'var(--text-faint)', fontSize: 12 }}>No expenses recorded yet</p>
          </div>
        ) : (
          <div className="tbl-wrap">
            <table className="tbl">
              <thead>
                <tr>{['Title','Category','Amount','Date','Recurring','Notes',''].map(h => <th key={h}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {filtered.map(c => (
                  <tr key={c._id}>
                    <td className="name">{c.title}</td>
                    <td>
                      <span style={{
                        display: 'inline-flex', alignItems: 'center', gap: 5,
                        fontSize: 10, fontWeight: 700, textTransform: 'uppercase',
                        letterSpacing: '0.06em', padding: '2px 8px', borderRadius: 20,
                        background: `${catColor(c.category)}18`,
                        color: catColor(c.category),
                      }}>
                        {catLabel(c.category)}
                      </span>
                    </td>
                    <td style={{ fontWeight: 700, color: 'var(--unpaid-text)' }}>${c.amount?.toLocaleString()}</td>
                    <td className="muted">{c.date ? format(parseISO(c.date), 'dd MMM yyyy') : '—'}</td>
                    <td>
                      <span style={{
                        fontSize: 10, fontWeight: 700,
                        color: c.recurring ? 'var(--paid-text)' : 'var(--text-faint)',
                      }}>
                        {c.recurring ? 'Yes' : 'No'}
                      </span>
                    </td>
                    <td className="muted" style={{ maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.notes || '—'}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button onClick={() => openEdit(c)} className="act-btn edit"><MdEdit size={14} /></button>
                        <button onClick={() => handleDelete(c._id)} className="act-btn del"><MdDelete size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-backdrop">
          <div className="modal-box" style={{ maxWidth: 440 }}>
            <div className="modal-header">
              <span className="modal-title">{editing ? 'Edit Expense' : 'New Expense'}</span>
              <button onClick={() => setModal(false)} className="modal-close">✕</button>
            </div>
            <form onSubmit={handleSave} className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label className="label">Title *</label>
                <input className="input" value={form.title} onChange={e => set('title', e.target.value)} placeholder="e.g. Monthly rent" />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="label">Amount ($) *</label>
                  <input type="number" className="input" value={form.amount} onChange={e => set('amount', e.target.value)} placeholder="0" min="0" />
                </div>
                <div>
                  <label className="label">Category</label>
                  <select className="input" value={form.category} onChange={e => set('category', e.target.value)}>
                    {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="label">Date</label>
                <input type="date" className="input" value={form.date} onChange={e => set('date', e.target.value)} />
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <input type="checkbox" checked={form.recurring} onChange={e => set('recurring', e.target.checked)}
                  style={{ width: 15, height: 15, accentColor: cfg.primary }} />
                <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', fontFamily: "'Barlow',sans-serif" }}>
                  Recurring monthly expense
                </span>
              </label>
              <div>
                <label className="label">Notes</label>
                <textarea className="input" rows={2} value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Optional details…" />
              </div>
              <div style={{ display: 'flex', gap: 10, paddingTop: 4 }}>
                <button type="button" onClick={() => setModal(false)} className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>Cancel</button>
                <button type="submit" disabled={saving} className="btn" style={{ flex: 1, justifyContent: 'center', background: cfg.primary, color: '#fff' }}>
                  {saving ? 'Saving…' : editing ? 'Update' : 'Add Expense'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
