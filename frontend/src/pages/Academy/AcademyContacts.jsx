import { useState, useEffect } from 'react'
import { useOutletContext } from 'react-router-dom'
import api from '../../utils/api'
import toast from 'react-hot-toast'
import { MdAdd, MdDelete, MdEdit, MdSearch, MdPersonAdd } from 'react-icons/md'

const EMPTY = { name: '', phone: '', email: '', notes: '' }

export default function AcademyContacts() {
  const { sport, cfg }          = useOutletContext()
  const [contacts, setContacts] = useState([])
  const [loading, setLoading]   = useState(true)
  const [search, setSearch]     = useState('')
  const [showModal, setModal]   = useState(false)
  const [editing, setEditing]   = useState(null)
  const [form, setForm]         = useState(EMPTY)
  const [saving, setSaving]     = useState(false)

  const load = () => {
    setLoading(true)
    api.get(`/academy/${sport}/contacts`)
      .then(r => setContacts(r.data))
      .catch(() => toast.error('Failed to load contacts'))
      .finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [sport])

  const openNew  = () => { setForm(EMPTY); setEditing(null); setModal(true) }
  const openEdit = (c) => {
    setForm({ name: c.name, phone: c.phone || '', email: c.email || '', notes: c.notes || '' })
    setEditing(c._id); setModal(true)
  }
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSave = async (e) => {
    e.preventDefault()
    if (!form.name) return toast.error('Name is required')
    setSaving(true)
    try {
      if (editing) { await api.put(`/academy/${sport}/contacts/${editing}`, form); toast.success('Updated') }
      else         { await api.post(`/academy/${sport}/contacts`, form); toast.success('Contact added') }
      setModal(false); load()
    } catch (err) { toast.error(err.response?.data?.message || 'Error') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this contact?')) return
    try { await api.delete(`/academy/${sport}/contacts/${id}`); toast.success('Deleted'); load() }
    catch { toast.error('Failed') }
  }

  const filtered = contacts.filter(c =>
    c.name?.toLowerCase().includes(search.toLowerCase()) || c.phone?.includes(search)
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }} className="anim-fade-up">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 className="page-title">Contacts</h2>
          <p className="page-sub">{cfg.label} — saved contacts for quick booking</p>
        </div>
        <button onClick={openNew} className="btn" style={{ background: cfg.primary, color: '#fff' }}>
          <MdPersonAdd size={16} /> Add Contact
        </button>
      </div>

      <div className="search-wrap">
        <MdSearch className="search-icon" size={16} />
        <input className="input" placeholder="Search contacts…" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-faint)' }}>Loading…</div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: 48, textAlign: 'center' }}>
            <MdPersonAdd size={36} style={{ color: 'var(--border)', display: 'block', margin: '0 auto 10px' }} />
            <p style={{ color: 'var(--text-faint)', fontSize: 12 }}>No contacts yet. Add contacts to quickly fill reservations.</p>
          </div>
        ) : (
          <div className="tbl-wrap">
            <table className="tbl">
              <thead><tr>{['Name','Phone','Email','Notes',''].map(h => <th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {filtered.map(c => (
                  <tr key={c._id}>
                    <td className="name">{c.name}</td>
                    <td>{c.phone || '—'}</td>
                    <td className="muted">{c.email || '—'}</td>
                    <td className="muted" style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.notes || '—'}</td>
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

      {showModal && (
        <div className="modal-backdrop">
          <div className="modal-box" style={{ maxWidth: 400 }}>
            <div className="modal-header">
              <span className="modal-title">{editing ? 'Edit Contact' : 'New Contact'}</span>
              <button onClick={() => setModal(false)} className="modal-close">✕</button>
            </div>
            <form onSubmit={handleSave} className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div><label className="label">Full Name *</label><input className="input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="Name" /></div>
              <div><label className="label">Phone</label><input className="input" value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+961…" /></div>
              <div><label className="label">Email</label><input type="email" className="input" value={form.email} onChange={e => set('email', e.target.value)} placeholder="email@…" /></div>
              <div><label className="label">Notes</label><textarea className="input" rows={2} value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Any notes…" /></div>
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
    </div>
  )
}
