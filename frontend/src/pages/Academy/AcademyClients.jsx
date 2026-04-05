import { useState, useEffect } from 'react'
import { useOutletContext } from 'react-router-dom'
import api from '../../utils/api'
import toast from 'react-hot-toast'
import { sendWhatsApp, paymentReminderMessage } from '../../utils/whatsapp'
import { printClientReceipt } from '../../utils/printReceipt'
import {
  MdAdd, MdDelete, MdEdit, MdSearch, MdPeople,
  MdPrint, MdRefresh, MdCheckCircle, MdDownload,
} from 'react-icons/md'

const EMPTY = { name: '', phone: '', email: '', paid: false, cost: '', notes: '', category: '' }

const WaIcon = () => (
  <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
    <path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.558 4.122 1.532 5.852L0 24l6.323-1.506A11.95 11.95 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.896 0-3.68-.507-5.22-1.394l-.374-.222-3.876.923.963-3.773-.244-.389A9.944 9.944 0 012 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/>
  </svg>
)

function exportCSV(clients, sport) {
  const rows = [
    ['Name', 'Phone', 'Email', 'Category', 'Monthly Fee', 'Paid', 'Notes'],
    ...clients.map(c => [
      c.name, c.phone || '', c.email || '', c.category || '',
      c.cost || 0, c.paid ? 'Yes' : 'No', c.notes || '',
    ]),
  ]
  const csv   = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n')
  const blob  = new Blob([csv], { type: 'text/csv' })
  const url   = URL.createObjectURL(blob)
  const a     = document.createElement('a')
  a.href      = url
  a.download  = `${sport}-players-${new Date().toISOString().split('T')[0]}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

export default function AcademyClients() {
  const { sport, cfg }          = useOutletContext()
  const [clients, setClients]   = useState([])
  const [categories, setCats]   = useState([])
  const [settings, setSettings] = useState({})
  const [loading, setLoading]   = useState(true)
  const [search, setSearch]     = useState('')
  const [filterPaid, setFilter] = useState('all')
  const [showModal, setModal]   = useState(false)
  const [showReset, setReset]   = useState(false)
  const [showMarkAll, setMarkAll] = useState(false)
  const [editing, setEditing]   = useState(null)
  const [form, setForm]         = useState(EMPTY)
  const [saving, setSaving]     = useState(false)
  const [resetting, setResetting] = useState(false)
  const [markingAll, setMarkingAll] = useState(false)

  const load = () => {
    setLoading(true)
    Promise.all([
      api.get(`/academy/${sport}/clients`),
      api.get(`/academy/${sport}/categories`),
      api.get(`/academy/${sport}/settings`),
    ])
      .then(([c, cat, s]) => { setClients(c.data); setCats(cat.data); setSettings(s.data || {}) })
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [sport])

  const openNew  = () => { setForm(EMPTY); setEditing(null); setModal(true) }
  const openEdit = (c) => {
    setForm({ name: c.name, phone: c.phone || '', email: c.email || '', paid: c.paid, cost: c.cost || '', notes: c.notes || '', category: c.category || '' })
    setEditing(c._id); setModal(true)
  }
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSave = async (e) => {
    e.preventDefault()
    if (!form.name) return toast.error('Name is required')
    setSaving(true)
    try {
      if (editing) { await api.put(`/academy/${sport}/clients/${editing}`, form); toast.success('Updated') }
      else         { await api.post(`/academy/${sport}/clients`, form); toast.success('Added') }
      setModal(false); load()
    } catch (err) { toast.error(err.response?.data?.message || 'Error') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this player?')) return
    try { await api.delete(`/academy/${sport}/clients/${id}`); toast.success('Deleted'); load() }
    catch { toast.error('Failed') }
  }

  const togglePaid = async (client) => {
    try { await api.patch(`/academy/${sport}/clients/${client._id}/toggle-paid`); load() }
    catch { toast.error('Failed') }
  }

  const handleResetAll = async () => {
    setResetting(true)
    try { await api.post(`/academy/${sport}/clients/reset-payments`); toast.success('All reset to unpaid'); setReset(false); load() }
    catch { toast.error('Failed') }
    finally { setResetting(false) }
  }

  const handleMarkAllPaid = async () => {
    setMarkingAll(true)
    try { await api.post(`/academy/${sport}/clients/mark-all-paid`); toast.success('All marked as paid'); setMarkAll(false); load() }
    catch { toast.error('Failed') }
    finally { setMarkingAll(false) }
  }

  const sendReminder = (c) => sendWhatsApp(c.phone, paymentReminderMessage({
    academyName: settings.name || cfg.label, clientName: c.name,
    cost: c.cost || settings.monthlyCost || 0, sport,
  }))

  const sendBulkReminders = () => {
    const unpaid = clients.filter(c => !c.paid && c.phone)
    if (unpaid.length === 0) return toast.error('No unpaid players with phone numbers')
    if (!confirm(`Send WhatsApp reminder to ${unpaid.length} unpaid players?`)) return
    unpaid.forEach((c, i) => setTimeout(() => sendReminder(c), i * 300))
    toast.success(`Sending ${unpaid.length} reminders…`)
  }

  const handlePrint = (c) => printClientReceipt({
    academyName: settings.name || cfg.label, sport, clientName: c.name,
    phone: c.phone, category: c.category,
    cost: c.cost || settings.monthlyCost || 0, paid: c.paid, notes: c.notes,
  })

  const filtered = clients.filter(c => {
    const s = c.name?.toLowerCase().includes(search.toLowerCase()) || c.phone?.includes(search)
    const p = filterPaid === 'all' || (filterPaid === 'paid' ? c.paid : !c.paid)
    return s && p
  })

  const totalPaid   = clients.filter(c => c.paid).length
  const totalUnpaid = clients.filter(c => !c.paid).length
  const unpaidWithPhone = clients.filter(c => !c.paid && c.phone).length

  const ConfirmModal = ({ title, message, onConfirm, onCancel, confirmLabel, confirmColor, loading: busy }) => (
    <div className="modal-backdrop">
      <div className="modal-box" style={{ maxWidth: 360, textAlign: 'center', padding: 28 }}>
        <h3 className="modal-title" style={{ marginBottom: 10 }}>{title}</h3>
        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 22, lineHeight: 1.6 }} dangerouslySetInnerHTML={{ __html: message }} />
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={onCancel} className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>Cancel</button>
          <button onClick={onConfirm} disabled={busy} className="btn" style={{ flex: 1, justifyContent: 'center', background: confirmColor, color: '#fff' }}>
            {busy ? 'Working…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }} className="anim-fade-up">

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 className="page-title">Players</h2>
          <p className="page-sub">{cfg.label}</p>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button onClick={() => exportCSV(clients, sport)} className="btn btn-secondary" style={{ fontSize: 11 }}>
            <MdDownload size={14} /> CSV
          </button>
          {unpaidWithPhone > 0 && (
            <button onClick={sendBulkReminders} className="btn btn-secondary" style={{ fontSize: 11, color: '#16a34a', borderColor: '#16a34a' }}>
              <WaIcon /> Remind All ({unpaidWithPhone})
            </button>
          )}
          <button onClick={() => setMarkAll(true)} className="btn btn-secondary" style={{ fontSize: 11 }}>
            <MdCheckCircle size={14} /> Mark All Paid
          </button>
          <button onClick={() => setReset(true)} className="btn btn-secondary" style={{ fontSize: 11 }}>
            <MdRefresh size={14} /> Reset Month
          </button>
          <button onClick={openNew} className="btn" style={{ background: cfg.primary, color: '#fff' }}>
            <MdAdd size={16} /> Add Player
          </button>
        </div>
      </div>

      {/* Summary */}
      <div className="stat-strip">
        {[
          { num: clients.length,  label: 'Total',  color: 'var(--text-primary)'  },
          { num: totalPaid,        label: 'Paid',   color: 'var(--paid-text)'    },
          { num: totalUnpaid,      label: 'Unpaid', color: 'var(--unpaid-text)'  },
        ].map(({ num, label, color }) => (
          <div key={label} className="stat-strip-item">
            <div className="stat-strip-num" style={{ color }}>{num}</div>
            <div className="stat-strip-label">{label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <div className="search-wrap">
          <MdSearch className="search-icon" size={16} />
          <input className="input" placeholder="Search players…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="filter-group">
          {['all','paid','unpaid'].map(f => (
            <button key={f} onClick={() => setFilter(f)} className={`filter-pill ${filterPaid === f ? 'active' : ''}`}>{f}</button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-faint)' }}>Loading…</div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: 48, textAlign: 'center' }}>
            <MdPeople size={40} style={{ color: 'var(--border)', display: 'block', margin: '0 auto 10px' }} />
            <p style={{ color: 'var(--text-faint)', fontSize: 12 }}>No players found</p>
          </div>
        ) : (
          <div className="tbl-wrap">
            <table className="tbl">
              <thead>
                <tr>{['Player','Phone','Category','Fee','Status','Actions'].map(h => <th key={h}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {filtered.map(c => (
                  <tr key={c._id}>
                    <td className="name">{c.name}</td>
                    <td className="muted">{c.phone || '—'}</td>
                    <td className="muted">{c.category || '—'}</td>
                    <td style={{ fontWeight: 700 }}>${c.cost || 0}</td>
                    <td>
                      <button onClick={() => togglePaid(c)}
                        className={`badge ${c.paid ? 'badge-paid' : 'badge-unpaid'}`}
                        style={{ cursor: 'pointer' }}>
                        {c.paid ? 'Paid' : 'Unpaid'}
                      </button>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button onClick={() => openEdit(c)}    className="act-btn edit"  title="Edit"><MdEdit size={14} /></button>
                        <button onClick={() => handlePrint(c)} className="act-btn print" title="Print receipt"><MdPrint size={14} /></button>
                        {!c.paid && c.phone && (
                          <button onClick={() => sendReminder(c)} className="act-btn wa" title="WhatsApp reminder"><WaIcon /></button>
                        )}
                        <button onClick={() => handleDelete(c._id)} className="act-btn del" title="Delete"><MdDelete size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modals */}
      {showReset && (
        <ConfirmModal
          title="Reset Monthly Payments?"
          message={`This marks all <strong>${clients.length} players</strong> as <span style="color:var(--unpaid-text)">Unpaid</span> for the new month.`}
          onConfirm={handleResetAll} onCancel={() => setReset(false)}
          confirmLabel="Yes, Reset All" confirmColor="#ea580c" loading={resetting}
        />
      )}

      {showMarkAll && (
        <ConfirmModal
          title="Mark All as Paid?"
          message={`This marks all <strong>${clients.length} players</strong> as <span style="color:var(--paid-text)">Paid</span>.`}
          onConfirm={handleMarkAllPaid} onCancel={() => setMarkAll(false)}
          confirmLabel="Yes, Mark All Paid" confirmColor="#16a34a" loading={markingAll}
        />
      )}

      {/* Add/Edit modal */}
      {showModal && (
        <div className="modal-backdrop">
          <div className="modal-box" style={{ maxWidth: 440 }}>
            <div className="modal-header">
              <span className="modal-title">{editing ? 'Edit Player' : 'New Player'}</span>
              <button onClick={() => setModal(false)} className="modal-close">✕</button>
            </div>
            <form onSubmit={handleSave} className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div><label className="label">Full Name *</label><input className="input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="Name" /></div>
                <div><label className="label">Phone</label><input className="input" value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+961…" /></div>
              </div>
              <div><label className="label">Email</label><input type="email" className="input" value={form.email} onChange={e => set('email', e.target.value)} placeholder="email@…" /></div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="label">Category</label>
                  <select className="input" value={form.category} onChange={e => set('category', e.target.value)}>
                    <option value="">No category</option>
                    {categories.map(c => <option key={c._id} value={c.name}>{c.name}</option>)}
                  </select>
                </div>
                <div><label className="label">Monthly Fee ($)</label><input type="number" className="input" value={form.cost} onChange={e => set('cost', e.target.value)} placeholder="0" min="0" /></div>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <input type="checkbox" checked={form.paid} onChange={e => set('paid', e.target.checked)} style={{ width: 15, height: 15, accentColor: '#16a34a' }} />
                <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', fontFamily: "'Barlow',sans-serif" }}>Paid this month</span>
              </label>
              <div><label className="label">Notes</label><textarea className="input" rows={2} value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Optional…" /></div>
              <div style={{ display: 'flex', gap: 10, paddingTop: 4 }}>
                <button type="button" onClick={() => setModal(false)} className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>Cancel</button>
                <button type="submit" disabled={saving} className="btn" style={{ flex: 1, justifyContent: 'center', background: cfg.primary, color: '#fff' }}>
                  {saving ? 'Saving…' : editing ? 'Update' : 'Add Player'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
