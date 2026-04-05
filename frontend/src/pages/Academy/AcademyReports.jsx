import { useState, useEffect } from 'react'
import { useOutletContext } from 'react-router-dom'
import api from '../../utils/api'
import toast from 'react-hot-toast'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { MdDownload, MdBarChart, MdTrendingUp, MdCalendarMonth } from 'react-icons/md'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

export default function AcademyReports() {
  const { sport, cfg }      = useOutletContext()
  const [period, setPeriod] = useState('month')
  const [data, setData]     = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    api.get(`/academy/${sport}/reports?period=${period}`)
      .then(r => setData(r.data))
      .catch(() => toast.error('Failed to load reports'))
      .finally(() => setLoading(false))
  }, [sport, period])

  const exportCSV = () => {
    if (!data) return
    const rows = [
      ['Period', 'Sessions', 'Revenue ($)'],
      ...(data.chartData || []).map(d => [d.label, d.reservations, d.revenue]),
    ]
    const summary = [
      [], ['Metric', 'Value'],
      ['Total Sessions', data.totalReservations ?? 0],
      ['Total Revenue ($)', data.totalRevenue ?? 0],
      ['Paid Players', data.paidPlayers ?? 0],
      ['Unpaid Players', data.unpaidPlayers ?? 0],
      ['Net Profit ($)', data.revenueBreakdown?.netProfit ?? 0],
      ['Most Active Day', data.mostActiveDay ?? '—'],
    ]
    const all   = [...rows, ...summary]
    const csv   = all.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n')
    const blob  = new Blob([csv], { type: 'text/csv' })
    const url   = URL.createObjectURL(blob)
    const a     = document.createElement('a')
    a.href      = url
    a.download  = `${sport}-report-${period}-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('CSV exported!')
  }

  const exportPDF = () => {
    if (!data) return
    const doc = new jsPDF()

    // Header
    doc.setFillColor(11, 14, 20)
    doc.rect(0, 0, 220, 40, 'F')
    doc.setTextColor(255, 255, 255)
    doc.setFontSize(20)
    doc.setFont('helvetica', 'bold')
    doc.text(sport.toUpperCase() + ' ACADEMY — REPORT', 14, 18)
    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    doc.text(`Period: ${period.toUpperCase()}  |  Generated: ${new Date().toLocaleDateString()}`, 14, 30)

    doc.setTextColor(0, 0, 0)
    let y = 50

    // Summary table
    autoTable(doc, {
      startY: y,
      head: [['Metric', 'Value']],
      body: [
        ['Total Sessions',   data.totalReservations ?? 0],
        ['Total Revenue',    `$${data.totalRevenue ?? 0}`],
        ['Paid Players',     data.paidPlayers ?? 0],
        ['Unpaid Players',   data.unpaidPlayers ?? 0],
        ['Total Costs',      `$${data.revenueBreakdown?.costs ?? 0}`],
        ['Net Profit',       `$${data.revenueBreakdown?.netProfit ?? 0}`],
        ['Most Active Day',  data.mostActiveDay ?? '—'],
      ],
      theme: 'striped',
      headStyles: { fillColor: [22, 163, 74] },
    })
    y = doc.lastAutoTable.finalY + 10

    // Busiest days
    if (data.busiestRanking?.length) {
      autoTable(doc, {
        startY: y,
        head: [['Day', 'Total Sessions']],
        body: data.busiestRanking.map(d => [d.day, d.count]),
        theme: 'striped',
        headStyles: { fillColor: [11, 14, 20] },
      })
      y = doc.lastAutoTable.finalY + 10
    }

    // Chart data
    if (data.chartData?.length) {
      autoTable(doc, {
        startY: y,
        head: [['Period', 'Sessions', 'Revenue ($)']],
        body: data.chartData.map(d => [d.label, d.reservations, d.revenue]),
        theme: 'striped',
        headStyles: { fillColor: [37, 99, 235] },
      })
    }

    doc.save(`${sport}-report-${period}-${new Date().toISOString().split('T')[0]}.pdf`)
    toast.success('PDF exported!')
  }

  const isDark   = document.documentElement.getAttribute('data-theme') === 'dark'
  const axisColor = isDark ? '#484f58' : '#9ca3af'
  const gridColor = isDark ? '#21262d' : '#f3f4f6'

  const STAT_CARDS = data ? [
    { label: 'Total Sessions',  value: data.totalReservations ?? 0, color: '#3b82f6',            accent: '#3b82f6' },
    { label: 'Total Revenue',   value: `$${data.totalRevenue ?? 0}`, color: 'var(--paid-text)',   accent: '#16a34a' },
    { label: 'Paid Players',    value: data.paidPlayers ?? 0,        color: 'var(--paid-text)',   accent: '#16a34a' },
    { label: 'Unpaid Players',  value: data.unpaidPlayers ?? 0,      color: 'var(--unpaid-text)', accent: '#ef4444' },
    { label: 'Most Active Day', value: data.mostActiveDay ?? '—',    color: 'var(--text-primary)',accent: cfg.primary },
  ] : []

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }} className="anim-fade-up">

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 className="page-title">Reports</h2>
          <p className="page-sub">{cfg.label}</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <div className="filter-group">
            {['day','month','year'].map(p => (
              <button key={p} onClick={() => setPeriod(p)}
                className={`filter-pill ${period === p ? 'active' : ''}`}>{p}</button>
            ))}
          </div>
          <button onClick={exportCSV} className="btn btn-secondary" style={{ fontSize: 11 }}>
            <MdDownload size={14} /> CSV
          </button>
          <button onClick={exportPDF} className="btn btn-secondary" style={{ fontSize: 11 }}>
            <MdDownload size={14} /> PDF
          </button>
        </div>
      </div>

      {loading ? (
        <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-faint)' }}>Loading…</div>
      ) : (
        <>
          {/* Stat cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(120px,1fr))', gap: 10 }}>
            {STAT_CARDS.map(({ label, value, color, accent }) => (
              <div key={label} className="stat-card" style={{ borderLeft: `3px solid ${accent}` }}>
                <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 22, fontWeight: 900, color }}>{value}</div>
                <div style={{ fontFamily: "'Barlow',sans-serif", fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-faint)', marginTop: 2 }}>{label}</div>
              </div>
            ))}
          </div>

          {/* Revenue + Costs breakdown */}
          {data?.revenueBreakdown && (
            <div className="card" style={{ padding: 18 }}>
              <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 14, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-primary)', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
                <MdTrendingUp size={16} style={{ color: cfg.primary }} /> Financial Summary
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(110px,1fr))', gap: 10 }}>
                {[
                  { label: 'Collected',  val: data.revenueBreakdown.collected ?? 0, color: 'var(--paid-text)'   },
                  { label: 'Pending',    val: data.revenueBreakdown.pending ?? 0,   color: 'var(--unpaid-text)' },
                  { label: 'Expected',   val: data.revenueBreakdown.total ?? 0,     color: 'var(--text-primary)'},
                  { label: 'Costs',      val: data.revenueBreakdown.costs ?? 0,     color: '#ef4444'            },
                  { label: 'Net Profit', val: data.revenueBreakdown.netProfit ?? 0, color: (data.revenueBreakdown.netProfit ?? 0) >= 0 ? 'var(--paid-text)' : 'var(--unpaid-text)' },
                ].map(({ label, val, color }) => (
                  <div key={label} style={{ background: 'var(--bg-surface-2)', borderRadius: 10, padding: '12px', border: '1px solid var(--border-subtle)', textAlign: 'center' }}>
                    <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 20, fontWeight: 900, color }}>${val.toLocaleString()}</div>
                    <div style={{ fontFamily: "'Barlow',sans-serif", fontSize: 10, fontWeight: 700, color: 'var(--text-faint)', textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: 3 }}>{label}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Sessions chart */}
          {data?.chartData?.length > 0 && (
            <div className="card" style={{ padding: 18 }}>
              <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 14, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-primary)', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
                <MdBarChart size={16} style={{ color: cfg.primary }} /> Sessions & Revenue — by {period}
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={data.chartData} margin={{ top: 4, right: 8, left: -16, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis dataKey="label" tick={{ fontSize: 10, fill: axisColor, fontFamily: "'Barlow',sans-serif" }} />
                  <YAxis tick={{ fontSize: 10, fill: axisColor, fontFamily: "'Barlow',sans-serif" }} />
                  <Tooltip contentStyle={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 12, fontFamily: "'Barlow',sans-serif", color: 'var(--text-primary)' }} />
                  <Bar dataKey="reservations" fill={cfg.primary}      radius={[5,5,0,0]} name="Sessions" />
                  <Bar dataKey="revenue"      fill={`${cfg.primary}40`} radius={[5,5,0,0]} name="Revenue ($)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Busiest days ranking */}
          {data?.busiestRanking?.length > 0 && (
            <div className="card" style={{ padding: 18 }}>
              <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 14, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-primary)', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
                <MdCalendarMonth size={16} style={{ color: cfg.primary }} /> Busiest Days
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {data.busiestRanking.map(({ day, count }, i) => {
                  const max = data.busiestRanking[0]?.count || 1
                  const pct = Math.round((count / max) * 100)
                  return (
                    <div key={day} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{ width: 36, fontFamily: "'Barlow Condensed',sans-serif", fontSize: 13, fontWeight: 800, color: i === 0 ? cfg.primary : 'var(--text-muted)' }}>{day}</div>
                      <div style={{ flex: 1, height: 8, background: 'var(--bg-surface-3)', borderRadius: 999, overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${pct}%`, background: i === 0 ? cfg.primary : `${cfg.primary}60`, borderRadius: 999, transition: 'width 0.6s ease' }} />
                      </div>
                      <div style={{ width: 32, textAlign: 'right', fontFamily: "'Barlow',sans-serif", fontSize: 11, fontWeight: 700, color: 'var(--text-muted)' }}>{count}</div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
