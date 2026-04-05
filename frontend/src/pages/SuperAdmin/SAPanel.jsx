import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { format, parseISO } from 'date-fns'
import saApi from '../../utils/saApi'
import toast from 'react-hot-toast'

const C = {
  bg: '#0d1117', surface: '#161b22', surface2: '#21262d',
  border: '#30363d', text: '#e6edf3', muted: '#8b949e',
  faint: '#484f58', green: '#3fb950', red: '#f85149',
  blue: '#58a6ff', amber: '#d29922', purple: '#bc8cff',
}
const mono = { fontFamily: 'monospace' }

function Badge({ active }) {
  return (
    <span style={{ padding: '2px 8px', borderRadius: 20, fontSize: 10, ...mono, background: active ? 'rgba(63,185,80,.15)' : 'rgba(248,81,73,.15)', color: active ? C.green : C.red }}>
      {active ? 'active' : 'suspended'}
    </span>
  )
}

function StatBox({ label, value, color }) {
  return (
    <div style={{ background: C.surface2, border: `1px solid ${C.border}`, borderRadius: 8, padding: '12px 14px' }}>
      <div style={{ ...mono, fontSize: 20, fontWeight: 700, color: color || C.text }}>{value}</div>
      <div style={{ ...mono, fontSize: 10, color: C.muted, marginTop: 3 }}>{label}</div>
    </div>
  )
}

function TableWrap({ headers, rows, emptyMsg = 'no data' }) {
  return rows.length === 0 ? (
    <div style={{ padding: '20px', fontSize: 12, color: C.faint, ...mono }}>{emptyMsg}</div>
  ) : (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', ...mono, fontSize: 11 }}>
        <thead>
          <tr style={{ background: C.surface2 }}>
            {headers.map(h => (
              <th key={h} style={{ padding: '8px 12px', textAlign: 'left', color: C.faint, borderBottom: `1px solid ${C.border}`, whiteSpace: 'nowrap' }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} style={{ borderBottom: `1px solid ${C.border}` }}
              onMouseEnter={e => e.currentTarget.style.background = C.surface2}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              {row.map((cell, j) => (
                <td key={j} style={{ padding: '8px 12px', color: C.text, verticalAlign: 'middle' }}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function SAPanel() {
  const navigate = useNavigate()
  const [tab, setTab]             = useState('overview')
  const [overview, setOverview]   = useState(null)
  const [accounts, setAccounts]   = useState([])
  const [revenue, setRevenue]     = useState([])
  const [newAccForm, setNewAcc]   = useState({ username: '', password: '', displayName: '' })
  const [actLog, setActLog]       = useState(null)
  const [suspendModal, setSuspend] = useState(null)
  const [resetPw, setResetPw]     = useState({ id: null, name: '', password: '' })
  const [loading, setLoading]     = useState(true)

  // Data views
  const [dataTab, setDataTab]     = useState('football')
  const [dataRes, setDataRes]     = useState([])
  const [dataClients, setDataClients] = useState([])
  const [dataPlayground, setDataPlayground] = useState([])
  const [dataSearch, setDataSearch] = useState('')
  const [dataLoading, setDataLoading] = useState(false)

  const logout = () => { localStorage.removeItem('sa_token'); navigate('/sa-login', { replace: true }) }

  const loadAll = async () => {
    setLoading(true)
    try {
      const [ov, acc, rev] = await Promise.all([
        saApi.get('/sa-panel/overview'),
        saApi.get('/sa-panel/accounts'),
        saApi.get('/sa-panel/revenue'),
      ])
      setOverview(ov.data); setAccounts(acc.data); setRevenue(rev.data)
    } catch { logout() }
    finally { setLoading(false) }
  }

  const loadData = async () => {
    setDataLoading(true)
    try {
      const [res, cli, pg] = await Promise.all([
        saApi.get(`/sa-panel/data/${dataTab}/reservations`),
        saApi.get(`/sa-panel/data/${dataTab}/clients`),
        saApi.get('/sa-panel/data/playground'),
      ])
      setDataRes(res.data); setDataClients(cli.data); setDataPlayground(pg.data)
    } catch {}
    finally { setDataLoading(false) }
  }

  useEffect(() => {
    if (!localStorage.getItem('sa_token')) { navigate('/sa-login', { replace: true }); return }
    loadAll()
  }, [])

  useEffect(() => {
    if (tab === 'data') loadData()
  }, [tab, dataTab])

  const handleSuspend = async () => {
    if (!suspendModal) return
    await saApi.patch(`/sa-panel/accounts/${suspendModal.id}/suspend`, { suspended: !suspendModal.suspended, reason: suspendModal.reason || '' })
    setSuspend(null); loadAll()
  }

  const handleResetPw = async () => {
    if (!resetPw.id || !resetPw.password) return
    try { await saApi.patch(`/sa-panel/accounts/${resetPw.id}/reset-password`, { newPassword: resetPw.password }); toast.success('Password reset successfully'); setResetPw({ id: null, name: '', password: '' }) }
    catch { alert('Failed') }
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!newAccForm.username || !newAccForm.password) return
    try { await saApi.post('/sa-panel/accounts', newAccForm); setNewAcc({ username: '', password: '', displayName: '' }); loadAll(); setTab('accounts') }
    catch (err) { alert(err.response?.data?.message || 'Error') }
  }

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete account "${name}"?`)) return
    await saApi.delete(`/sa-panel/accounts/${id}`); loadAll()
  }

  const loadActivity = async (id) => {
    const { data } = await saApi.get(`/sa-panel/accounts/${id}/activity`)
    setActLog(data); setTab('activity')
  }

  const TABS = ['overview', 'accounts', 'revenue', 'data', 'new-account']
  const TAB_LABELS = { overview: 'overview', accounts: 'accounts', revenue: 'revenue', data: 'data', 'new-account': 'new account', activity: 'activity' }

  const fmtDate = (d) => { try { return format(parseISO(d), 'dd MMM yyyy') } catch { return '—' } }

  const filteredRes = dataRes.filter(r => !dataSearch || r.clientName?.toLowerCase().includes(dataSearch.toLowerCase()) || r.phone?.includes(dataSearch))
  const filteredCli = dataClients.filter(c => !dataSearch || c.name?.toLowerCase().includes(dataSearch.toLowerCase()) || c.phone?.includes(dataSearch))
  const filteredPg  = dataPlayground.filter(r => !dataSearch || r.name?.toLowerCase().includes(dataSearch.toLowerCase()) || r.phone?.includes(dataSearch))

  if (loading) return (
    <div style={{ minHeight: '100vh', background: C.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <span style={{ ...mono, color: C.muted, fontSize: 12 }}>loading...</span>
    </div>
  )

  const inputStyle = {
    width: '100%', padding: '8px 12px',
    background: C.surface2, border: `1px solid ${C.border}`,
    borderRadius: 7, color: C.text, fontSize: 12, ...mono, outline: 'none',
  }

  const btn = (label, onClick, color = C.border, bg = 'transparent', textColor = C.muted) => (
    <button onClick={onClick} style={{ ...mono, fontSize: 10, padding: '4px 10px', borderRadius: 6, cursor: 'pointer', border: `1px solid ${color}`, background: bg, color: textColor }}>
      {label}
    </button>
  )

  return (
    <div style={{ minHeight: '100vh', background: C.bg, color: C.text, ...mono }}>

      {/* Topbar */}
      <div style={{ background: C.surface, borderBottom: `1px solid ${C.border}`, padding: '10px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <div style={{ fontSize: 12, color: C.muted }}>
          <span style={{ color: C.green }}>●</span> &nbsp;control panel
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          {[...TABS, ...(actLog ? ['activity'] : [])].map(t => (
            <button key={t} onClick={() => setTab(t)} style={{
              background: 'none', border: 'none', cursor: 'pointer', fontSize: 11,
              color: tab === t ? C.blue : C.faint,
              borderBottom: tab === t ? `1px solid ${C.blue}` : '1px solid transparent',
              paddingBottom: 2, ...mono,
            }}>{TAB_LABELS[t]}</button>
          ))}
          <button onClick={logout} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 11, color: C.red, ...mono }}>logout</button>
        </div>
      </div>

      <div style={{ maxWidth: 960, margin: '0 auto', padding: '24px 20px' }}>

        {/* ── OVERVIEW ── */}
        {tab === 'overview' && overview && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={{ fontSize: 12, color: C.muted }}>// system overview</div>

            {['football', 'basketball'].map(sport => (
              <div key={sport} style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, padding: 16 }}>
                <div style={{ fontSize: 12, color: sport === 'football' ? C.green : C.amber, marginBottom: 12 }}>
                  {sport === 'football' ? '⚽' : '🏀'} {sport}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(120px,1fr))', gap: 8 }}>
                  <StatBox label="clients"      value={overview[sport].clients} />
                  <StatBox label="reservations" value={overview[sport].reservations} />
                  <StatBox label="this month"   value={overview[sport].monthReservations} />
                  <StatBox label="revenue"      value={`$${overview[sport].revenue}`} color={C.green} />
                </div>
              </div>
            ))}

            <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, padding: 16 }}>
              <div style={{ fontSize: 12, color: C.blue, marginBottom: 12 }}>🏟️ playground</div>
              <StatBox label="total bookings" value={overview.playground.reservations} />
            </div>

            <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, padding: 16 }}>
              <div style={{ fontSize: 12, color: C.muted, marginBottom: 12 }}>admin accounts ({overview.adminAccounts.length})</div>
              {overview.adminAccounts.map(acc => (
                <div key={acc._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0', borderBottom: `1px solid ${C.border}` }}>
                  <div>
                    <span style={{ fontSize: 13 }}>{acc.username}</span>
                    <span style={{ fontSize: 11, color: C.muted, marginLeft: 8 }}>{acc.displayName}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Badge active={!acc.suspended} />
                    <span style={{ fontSize: 10, color: C.faint }}>logins: {acc.loginCount || 0}</span>
                    <span style={{ fontSize: 10, color: C.faint }}>last: {acc.lastLogin ? fmtDate(acc.lastLogin) : 'never'}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── ACCOUNTS ── */}
        {tab === 'accounts' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ fontSize: 12, color: C.muted }}>// admin accounts</div>
            {accounts.length === 0 && <div style={{ fontSize: 12, color: C.faint }}>no db accounts — using env credentials.</div>}
            {accounts.map(acc => (
              <div key={acc._id} style={{ background: C.surface, border: `1px solid ${acc.suspended ? C.red : C.border}`, borderRadius: 10, padding: '14px 16px' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                  <div>
                    <div style={{ fontSize: 14 }}>{acc.username} <span style={{ fontSize: 11, color: C.muted, marginLeft: 6 }}>{acc.displayName}</span></div>
                    <div style={{ fontSize: 11, color: C.faint, marginTop: 4 }}>
                      logins: {acc.loginCount || 0} · last: {acc.lastLogin ? fmtDate(acc.lastLogin) : 'never'}
                      {acc.createdAt && <> · created: {fmtDate(acc.createdAt)}</>}
                    </div>
                    {acc.suspended && acc.suspendReason && <div style={{ fontSize: 11, color: C.red, marginTop: 4 }}>reason: {acc.suspendReason}</div>}
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                    <Badge active={!acc.suspended} />
                    {btn(acc.suspended ? 'restore' : 'suspend', () => setSuspend({ id: acc._id, name: acc.username, suspended: acc.suspended, reason: '' }), acc.suspended ? C.green : C.amber, 'transparent', acc.suspended ? C.green : C.amber)}
                    {btn('reset pw', () => setResetPw({ id: acc._id, name: acc.username, password: '' }), C.blue, 'transparent', C.blue)}
                    {btn('activity', () => loadActivity(acc._id), C.faint, 'transparent', C.muted)}
                    {btn('delete', () => handleDelete(acc._id, acc.username), C.red, 'transparent', C.red)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── REVENUE ── */}
        {tab === 'revenue' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ fontSize: 12, color: C.muted }}>// revenue & financials</div>
            {revenue.map(r => (
              <div key={r.sport} style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, padding: 16 }}>
                <div style={{ fontSize: 12, color: r.sport === 'football' ? C.green : C.amber, marginBottom: 12 }}>
                  {r.sport === 'football' ? '⚽' : '🏀'} {r.sport}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(130px,1fr))', gap: 8 }}>
                  <StatBox label="total revenue"  value={`$${r.totalRevenue}`}  color={C.green}  />
                  <StatBox label="this month"      value={`$${r.monthRevenue}`}  color={C.blue}   />
                  <StatBox label="this year"       value={`$${r.yearRevenue}`}   color={C.blue}   />
                  <StatBox label="total costs"     value={`$${r.totalCosts}`}    color={C.red}    />
                  <StatBox label="net profit"      value={`$${r.netProfit}`}     color={r.netProfit >= 0 ? C.green : C.red} />
                </div>
              </div>
            ))}
            {/* Combined total */}
            {revenue.length === 2 && (
              <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, padding: 16 }}>
                <div style={{ fontSize: 12, color: C.muted, marginBottom: 12 }}>combined</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(130px,1fr))', gap: 8 }}>
                  <StatBox label="total revenue" value={`$${revenue.reduce((a, r) => a + r.totalRevenue, 0)}`} color={C.green} />
                  <StatBox label="total costs"   value={`$${revenue.reduce((a, r) => a + r.totalCosts, 0)}`}   color={C.red}   />
                  <StatBox label="net profit"    value={`$${revenue.reduce((a, r) => a + r.netProfit, 0)}`}    color={revenue.reduce((a, r) => a + r.netProfit, 0) >= 0 ? C.green : C.red} />
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── DATA ── */}
        {tab === 'data' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
              <div style={{ fontSize: 12, color: C.muted }}>// raw data viewer</div>
              <input value={dataSearch} onChange={e => setDataSearch(e.target.value)}
                placeholder="search…" style={{ ...inputStyle, width: 200 }} />
            </div>

            {/* Sport tabs */}
            <div style={{ display: 'flex', gap: 4 }}>
              {['football','basketball'].map(s => (
                <button key={s} onClick={() => setDataTab(s)} style={{
                  ...mono, fontSize: 11, padding: '5px 12px', borderRadius: 6, cursor: 'pointer',
                  border: `1px solid ${dataTab === s ? (s === 'football' ? C.green : C.amber) : C.border}`,
                  background: dataTab === s ? (s === 'football' ? 'rgba(63,185,80,.1)' : 'rgba(210,153,34,.1)') : 'transparent',
                  color: dataTab === s ? (s === 'football' ? C.green : C.amber) : C.muted,
                }}>{s === 'football' ? '⚽' : '🏀'} {s}</button>
              ))}
            </div>

            {dataLoading ? (
              <div style={{ fontSize: 12, color: C.faint }}>loading...</div>
            ) : (
              <>
                {/* Reservations */}
                <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, overflow: 'hidden' }}>
                  <div style={{ padding: '10px 14px', borderBottom: `1px solid ${C.border}`, fontSize: 11, color: C.muted }}>
                    reservations ({filteredRes.length})
                  </div>
                  <TableWrap
                    headers={['client','phone','date','time','cost','paid','notes']}
                    emptyMsg="no reservations"
                    rows={filteredRes.map(r => [
                      r.clientName,
                      r.phone || '—',
                      fmtDate(r.date),
                      `${r.startTime}${r.endTime ? ` – ${r.endTime}` : ''}`,
                      `$${r.cost || 0}`,
                      <span style={{ color: r.paid ? C.green : C.red }}>{r.paid ? 'yes' : 'no'}</span>,
                      <span style={{ color: C.faint }}>{r.notes || '—'}</span>,
                    ])}
                  />
                </div>

                {/* Clients */}
                <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, overflow: 'hidden' }}>
                  <div style={{ padding: '10px 14px', borderBottom: `1px solid ${C.border}`, fontSize: 11, color: C.muted }}>
                    players ({filteredCli.length})
                  </div>
                  <TableWrap
                    headers={['name','phone','email','category','fee','paid']}
                    emptyMsg="no players"
                    rows={filteredCli.map(c => [
                      c.name,
                      c.phone || '—',
                      c.email || '—',
                      c.category || '—',
                      `$${c.cost || 0}`,
                      <span style={{ color: c.paid ? C.green : C.red }}>{c.paid ? 'yes' : 'no'}</span>,
                    ])}
                  />
                </div>

                {/* Playground */}
                <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, overflow: 'hidden' }}>
                  <div style={{ padding: '10px 14px', borderBottom: `1px solid ${C.border}`, fontSize: 11, color: C.muted }}>
                    playground bookings ({filteredPg.length})
                  </div>
                  <TableWrap
                    headers={['name','phone','date','time','duration','status','paid']}
                    emptyMsg="no playground bookings"
                    rows={filteredPg.map(r => [
                      r.name,
                      r.phone || '—',
                      fmtDate(r.date),
                      r.startTime,
                      r.duration || '—',
                      <span style={{ color: r.status === 'confirmed' ? C.green : r.status === 'cancelled' ? C.red : C.amber }}>{r.status}</span>,
                      <span style={{ color: r.paid ? C.green : C.red }}>{r.paid ? 'yes' : 'no'}</span>,
                    ])}
                  />
                </div>
              </>
            )}
          </div>
        )}

        {/* ── NEW ACCOUNT ── */}
        {tab === 'new-account' && (
          <div style={{ maxWidth: 380, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ fontSize: 12, color: C.muted }}>// create admin account</div>
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[{ k: 'username', label: 'username', type: 'text' }, { k: 'password', label: 'password', type: 'password' }, { k: 'displayName', label: 'display name', type: 'text' }].map(({ k, label, type }) => (
                <div key={k}>
                  <div style={{ fontSize: 10, color: C.faint, marginBottom: 4 }}>{label}</div>
                  <input type={type} value={newAccForm[k]} onChange={e => setNewAcc(f => ({ ...f, [k]: e.target.value }))} style={inputStyle}
                    onFocus={e => e.target.style.borderColor = C.blue}
                    onBlur={e  => e.target.style.borderColor = C.border}
                  />
                </div>
              ))}
              <button type="submit" style={{ padding: 9, background: '#238636', border: 'none', borderRadius: 7, color: '#fff', fontSize: 12, cursor: 'pointer', ...mono, marginTop: 4 }}>
                create account
              </button>
            </form>
          </div>
        )}

        {/* ── ACTIVITY ── */}
        {tab === 'activity' && actLog && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ fontSize: 12, color: C.muted }}>// activity — {actLog.username}</div>
              {btn('← back', () => setTab('accounts'), C.border, 'transparent', C.muted)}
            </div>
            <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, overflow: 'hidden' }}>
              {actLog.activity.length === 0 && <div style={{ padding: 20, fontSize: 12, color: C.faint }}>no activity</div>}
              {[...actLog.activity].reverse().map((a, i) => (
                <div key={i} style={{ padding: '9px 14px', borderBottom: `1px solid ${C.border}`, display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 11 }}>
                  <div>
                    <span style={{ color: a.action.includes('login') ? C.green : a.action.includes('suspend') ? C.red : C.blue }}>{a.action}</span>
                    {a.detail && <span style={{ color: C.muted, marginLeft: 10 }}>{a.detail}</span>}
                    {a.ip && <span style={{ color: C.faint, marginLeft: 10 }}>{a.ip}</span>}
                  </div>
                  <span style={{ color: C.faint, whiteSpace: 'nowrap', flexShrink: 0 }}>{new Date(a.timestamp).toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── Suspend modal ── */}
      {suspendModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
          <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: 24, width: 340, ...mono }}>
            <div style={{ fontSize: 13, marginBottom: 14 }}>
              {suspendModal.suspended ? 'restore' : 'suspend'}: <span style={{ color: C.blue }}>{suspendModal.name}</span>
            </div>
            {!suspendModal.suspended && (
              <>
                <div style={{ fontSize: 10, color: C.faint, marginBottom: 5 }}>reason (optional)</div>
                <input value={suspendModal.reason || ''} onChange={e => setSuspend(s => ({ ...s, reason: e.target.value }))}
                  placeholder="e.g. payment issue" style={{ ...inputStyle, marginBottom: 14 }} />
              </>
            )}
            <div style={{ display: 'flex', gap: 10 }}>
              {btn('cancel', () => setSuspend(null), C.border, 'transparent', C.muted)}
              <button onClick={handleSuspend} style={{ flex: 1, padding: 8, background: suspendModal.suspended ? '#238636' : '#da3633', border: 'none', borderRadius: 7, color: '#fff', cursor: 'pointer', fontSize: 12, ...mono }}>
                {suspendModal.suspended ? 'restore' : 'suspend'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Reset password modal ── */}
      {resetPw.id && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
          <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: 24, width: 320, ...mono }}>
            <div style={{ fontSize: 13, marginBottom: 14 }}>reset password: <span style={{ color: C.blue }}>{resetPw.name}</span></div>
            <input type="password" placeholder="new password (min 6)" value={resetPw.password}
              onChange={e => setResetPw(r => ({ ...r, password: e.target.value }))}
              style={{ ...inputStyle, marginBottom: 14 }} />
            <div style={{ display: 'flex', gap: 10 }}>
              {btn('cancel', () => setResetPw({ id: null, name: '', password: '' }), C.border, 'transparent', C.muted)}
              <button onClick={handleResetPw} style={{ flex: 1, padding: 8, background: '#238636', border: 'none', borderRadius: 7, color: '#fff', cursor: 'pointer', fontSize: 12, ...mono }}>reset</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
