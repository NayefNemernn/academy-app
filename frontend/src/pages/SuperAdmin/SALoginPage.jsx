import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import saApi from '../../utils/saApi'

export default function SALoginPage() {
  const navigate = useNavigate()
  const [form, setForm]     = useState({ username: '', password: '' })
  const [error, setError]   = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { data } = await saApi.post('/sa-auth', form)
      localStorage.setItem('sa_token', data.token)
      navigate('/sa-panel', { replace: true })
    } catch {
      setError('Invalid credentials')
    } finally { setLoading(false) }
  }

  return (
    <div style={{
      minHeight: '100vh', background: '#0d1117',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <form onSubmit={handleSubmit} style={{
        width: 320, background: '#161b22',
        border: '1px solid #30363d', borderRadius: 12,
        padding: '28px 24px', display: 'flex', flexDirection: 'column', gap: 14,
      }}>
        <div style={{ fontSize: 12, color: '#484f58', marginBottom: 4, fontFamily: 'monospace' }}>
          System Access
        </div>

        {['username','password'].map(k => (
          <input key={k}
            type={k === 'password' ? 'password' : 'text'}
            placeholder={k}
            value={form[k]}
            onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))}
            style={{
              padding: '9px 12px', background: '#0d1117',
              border: '1px solid #30363d', borderRadius: 7,
              color: '#e6edf3', fontSize: 13, fontFamily: 'monospace', outline: 'none',
            }}
            onFocus={e => e.target.style.borderColor = '#388bfd'}
            onBlur={e  => e.target.style.borderColor = '#30363d'}
          />
        ))}

        {error && <div style={{ fontSize: 11, color: '#f85149', fontFamily: 'monospace' }}>{error}</div>}

        <button type="submit" disabled={loading} style={{
          padding: '9px', background: loading ? '#21262d' : '#238636',
          border: 'none', borderRadius: 7, color: '#fff',
          fontSize: 12, fontFamily: 'monospace', cursor: loading ? 'not-allowed' : 'pointer',
          transition: 'background 0.15s',
        }}>
          {loading ? '...' : 'authenticate'}
        </button>
      </form>
    </div>
  )
}
