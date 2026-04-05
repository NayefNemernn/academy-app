import { useState, useEffect } from 'react'
import { useOutletContext } from 'react-router-dom'
import api from '../../utils/api'
import toast from 'react-hot-toast'
import { MdAdd, MdDelete, MdSave, MdLock } from 'react-icons/md'

const EMPTY_SETTINGS = {
  name: '', logoUrl: '', monthlyCost: '', defaultSessionCost: '',
  address: '', phone: '', notes: '',
}

export default function AcademySettings() {
  const { sport, cfg }          = useOutletContext()
  const [settings, setSettings] = useState(EMPTY_SETTINGS)
  const [categories, setCats]   = useState([])
  const [newCat, setNewCat]     = useState('')
  const [saving, setSaving]     = useState(false)
  const [loading, setLoading]   = useState(true)

  // Change password
  const [pwForm, setPwForm]     = useState({ currentPassword: '', newPassword: '', confirm: '' })
  const [pwSaving, setPwSaving] = useState(false)

  useEffect(() => {
    Promise.all([
      api.get(`/academy/${sport}/settings`),
      api.get(`/academy/${sport}/categories`),
    ])
      .then(([s, c]) => { setSettings({ ...EMPTY_SETTINGS, ...s.data }); setCats(c.data || []) })
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false))
  }, [sport])

  const set = (k, v) => setSettings(s => ({ ...s, [k]: v }))

  const saveSettings = async () => {
    setSaving(true)
    try { await api.put(`/academy/${sport}/settings`, settings); toast.success('Settings saved') }
    catch { toast.error('Failed to save') }
    finally { setSaving(false) }
  }

  const addCategory = async () => {
    const name = newCat.trim(); if (!name) return
    try {
      const { data } = await api.post(`/academy/${sport}/categories`, { name })
      setCats(c => [...c, data]); setNewCat(''); toast.success('Category added')
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
  }

  const deleteCategory = async (id) => {
    if (!confirm('Delete this category?')) return
    try {
      await api.delete(`/academy/${sport}/categories/${id}`)
      setCats(c => c.filter(x => x._id !== id)); toast.success('Deleted')
    } catch { toast.error('Failed') }
  }

  const changePassword = async (e) => {
    e.preventDefault()
    if (!pwForm.currentPassword || !pwForm.newPassword) return toast.error('Fill in all fields')
    if (pwForm.newPassword.length < 6) return toast.error('New password must be at least 6 characters')
    if (pwForm.newPassword !== pwForm.confirm) return toast.error('Passwords do not match')
    setPwSaving(true)
    try {
      await api.post('/auth/change-password', {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      })
      toast.success('Password changed successfully')
      setPwForm({ currentPassword: '', newPassword: '', confirm: '' })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password')
    } finally { setPwSaving(false) }
  }

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-faint)' }}>Loading…</div>

  const Section = ({ title, children, icon }) => (
    <div className="card" style={{ padding: 20 }}>
      <div style={{
        fontFamily: "'Barlow Condensed',sans-serif", fontSize: 15, fontWeight: 800,
        textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-primary)',
        marginBottom: 16, paddingBottom: 12, borderBottom: '1px solid var(--border)',
        display: 'flex', alignItems: 'center', gap: 8,
      }}>
        {icon} {title}
      </div>
      {children}
    </div>
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 640 }} className="anim-fade-up">
      <div>
        <h2 className="page-title">Settings</h2>
        <p className="page-sub">{cfg.label}</p>
      </div>

      {/* ── Academy Info ── */}
      <Section title="Academy Info">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label className="label">Academy Name</label>
              <input className="input" value={settings.name || ''} onChange={e => set('name', e.target.value)} placeholder={cfg.label} />
            </div>
            <div>
              <label className="label">Phone</label>
              <input className="input" value={settings.phone || ''} onChange={e => set('phone', e.target.value)} placeholder="+961 xx xxx xxx" />
            </div>
          </div>
          <div>
            <label className="label">Address / Location</label>
            <input className="input" value={settings.address || ''} onChange={e => set('address', e.target.value)} placeholder="Street, city…" />
          </div>
          <div>
            <label className="label">Logo URL</label>
            <input className="input" value={settings.logoUrl || ''} onChange={e => set('logoUrl', e.target.value)} placeholder="https://…" />
            {settings.logoUrl && (
              <img src={settings.logoUrl} alt="Logo preview" style={{ height: 56, objectFit: 'contain', marginTop: 8, borderRadius: 8, border: '1px solid var(--border)' }} />
            )}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label className="label">Monthly Fee per Player ($)</label>
              <input type="number" className="input" value={settings.monthlyCost || ''} min="0"
                onChange={e => set('monthlyCost', e.target.value)} placeholder="0" />
            </div>
            <div>
              <label className="label">Default Session Cost ($)</label>
              <input type="number" className="input" value={settings.defaultSessionCost || ''} min="0"
                onChange={e => set('defaultSessionCost', e.target.value)} placeholder="0"
              />
              <p style={{ fontSize: 10, color: 'var(--text-faint)', marginTop: 4 }}>Auto-fills cost when creating reservations</p>
            </div>
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea className="input" rows={3} value={settings.notes || ''}
              onChange={e => set('notes', e.target.value)} placeholder="Schedule, extra info…" />
          </div>
          <button onClick={saveSettings} disabled={saving} className="btn"
            style={{ background: cfg.primary, color: '#fff', alignSelf: 'flex-start' }}>
            <MdSave size={15} /> {saving ? 'Saving…' : 'Save Settings'}
          </button>
        </div>
      </Section>

      {/* ── Player Categories ── */}
      <Section title="Player Categories">
        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 14, lineHeight: 1.5 }}>
          Categories appear in the player form (e.g. U-10, U-14, Senior).
        </p>
        <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
          <input className="input" placeholder="New category name…" value={newCat}
            onChange={e => setNewCat(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addCategory()} />
          <button onClick={addCategory} className="btn" style={{ background: cfg.primary, color: '#fff', flexShrink: 0 }}>
            <MdAdd size={15} /> Add
          </button>
        </div>
        {categories.length === 0 ? (
          <p style={{ fontSize: 12, color: 'var(--text-faint)', textAlign: 'center', padding: '14px 0' }}>No categories yet</p>
        ) : (
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 6 }}>
            {categories.map(c => (
              <li key={c._id} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '10px 14px', borderRadius: 10,
                background: 'var(--bg-surface-2)', border: '1px solid var(--border-subtle)',
              }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', fontFamily: "'Barlow',sans-serif" }}>{c.name}</span>
                <button onClick={() => deleteCategory(c._id)} className="act-btn del"><MdDelete size={14} /></button>
              </li>
            ))}
          </ul>
        )}
      </Section>

      {/* ── Change Password ── */}
      <Section title="Change Password" icon={<MdLock size={16} style={{ color: cfg.primary }} />}>
        <form onSubmit={changePassword} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label className="label">Current Password</label>
            <input type="password" className="input" value={pwForm.currentPassword}
              onChange={e => setPwForm(f => ({ ...f, currentPassword: e.target.value }))}
              placeholder="••••••••" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label className="label">New Password</label>
              <input type="password" className="input" value={pwForm.newPassword}
                onChange={e => setPwForm(f => ({ ...f, newPassword: e.target.value }))}
                placeholder="Min 6 characters" />
            </div>
            <div>
              <label className="label">Confirm New Password</label>
              <input type="password" className="input" value={pwForm.confirm}
                onChange={e => setPwForm(f => ({ ...f, confirm: e.target.value }))}
                placeholder="Repeat password" />
            </div>
          </div>
          <button type="submit" disabled={pwSaving} className="btn"
            style={{ background: '#374151', color: '#fff', alignSelf: 'flex-start' }}>
            <MdLock size={15} /> {pwSaving ? 'Updating…' : 'Update Password'}
          </button>
        </form>
      </Section>
    </div>
  )
}
