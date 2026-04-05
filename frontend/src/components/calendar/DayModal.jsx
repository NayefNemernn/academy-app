import { format } from 'date-fns'
import { MdClose, MdAdd, MdPrint, MdEdit } from 'react-icons/md'
import { sendWhatsApp, reservationReceiptMessage } from '../../utils/whatsapp'
import { printReservationReceipt } from '../../utils/printReceipt'

const WaIcon = () => (
  <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
    <path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.558 4.122 1.532 5.852L0 24l6.323-1.506A11.95 11.95 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.896 0-3.68-.507-5.22-1.394l-.374-.222-3.876.923.963-3.773-.244-.389A9.944 9.944 0 012 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/>
  </svg>
)

export default function DayModal({ date, reservations, cfg, sport, academyName, onClose, onAdd, onEdit }) {
  if (!date) return null
  const dateStr = format(date, 'dd MMM yyyy')

  const sendReceipt = (r) => sendWhatsApp(r.phone, reservationReceiptMessage({
    academyName: academyName || cfg.label, clientName: r.clientName,
    date: dateStr, startTime: r.startTime, endTime: r.endTime,
    cost: r.cost, paid: r.paid, sport,
  }))

  const handlePrint = (r) => printReservationReceipt({
    academyName: academyName || cfg.label, sport,
    clientName: r.clientName, phone: r.phone, date: dateStr,
    startTime: r.startTime, endTime: r.endTime, cost: r.cost, paid: r.paid, notes: r.notes,
  })

  return (
    <div className="modal-backdrop">
      <div className="modal-box" style={{ maxWidth: 360 }}>

        {/* Header */}
        <div className="modal-header">
          <div>
            <div className="modal-title">{format(date, 'EEEE')}</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: "'Barlow',sans-serif", marginTop: 1 }}>{dateStr}</div>
          </div>
          <button onClick={onClose} className="modal-close">✕</button>
        </div>

        {/* List */}
        <div style={{ padding: '10px 16px', maxHeight: 300, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
          {reservations.length === 0 ? (
            <p style={{ fontSize: 12, color: 'var(--text-faint)', textAlign: 'center', padding: '20px 0' }}>No reservations this day</p>
          ) : (
            reservations.map(r => (
              <div key={r._id} style={{
                border: '1px solid var(--border)', borderRadius: 10, overflow: 'hidden',
                background: 'var(--bg-surface)',
              }}>
                {/* Info */}
                <div
                  onClick={() => { onEdit(r); onClose() }}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '10px 12px', cursor: 'pointer',
                    transition: 'background 0.15s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--table-row-hover)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontFamily: "'Barlow',sans-serif", fontWeight: 700, fontSize: 13, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 5 }}>
                      <MdEdit size={11} style={{ color: 'var(--text-faint)', flexShrink: 0 }} />
                      {r.clientName}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2, fontFamily: "'Barlow',sans-serif" }}>
                      {r.startTime}{r.endTime ? ` – ${r.endTime}` : ''}{r.phone ? ` · ${r.phone}` : ''}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0, marginLeft: 10 }}>
                    <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 800, fontSize: 14, color: 'var(--text-primary)' }}>${r.cost || 0}</div>
                    <span style={{ fontSize: 10, fontWeight: 700, color: r.paid ? 'var(--paid-text)' : 'var(--unpaid-text)', fontFamily: "'Barlow',sans-serif" }}>
                      {r.paid ? 'Paid' : 'Unpaid'}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', borderTop: '1px solid var(--border-subtle)' }}>
                  <button onClick={() => handlePrint(r)} style={{
                    flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4,
                    padding: '7px', background: 'none', border: 'none', cursor: 'pointer',
                    fontFamily: "'Barlow',sans-serif", fontSize: 10, fontWeight: 700,
                    textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-faint)',
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(59,130,246,.08)'; e.currentTarget.style.color = '#3b82f6' }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = 'var(--text-faint)' }}
                  >
                    <MdPrint size={12} /> Print
                  </button>
                  {r.phone && (
                    <button onClick={() => sendReceipt(r)} style={{
                      flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4,
                      padding: '7px', background: 'none', border: 'none', cursor: 'pointer',
                      borderLeft: '1px solid var(--border-subtle)',
                      fontFamily: "'Barlow',sans-serif", fontSize: 10, fontWeight: 700,
                      textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-faint)',
                      transition: 'all 0.15s',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(22,163,74,.08)'; e.currentTarget.style.color = '#16a34a' }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = 'var(--text-faint)' }}
                    >
                      <WaIcon /> WhatsApp
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Add */}
        <div style={{ padding: '10px 16px 16px' }}>
          <button onClick={() => { onAdd(date); onClose() }} className="btn" style={{
            width: '100%', justifyContent: 'center', background: cfg.primary, color: '#fff',
          }}>
            <MdAdd size={15} /> Add for This Day
          </button>
        </div>
      </div>
    </div>
  )
}
