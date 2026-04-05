/**
 * printReceipt — opens a styled print window for a reservation or client receipt.
 * Works on desktop and mobile (triggers share sheet on iOS Safari).
 */

export function printReservationReceipt({ academyName, sport, clientName, phone, date, startTime, endTime, cost, paid, notes }) {
  const sportEmoji = sport === 'football' ? '⚽' : sport === 'basketball' ? '🏀' : '🏟️'
  const sportColor = sport === 'football' ? '#16a34a' : sport === 'basketball' ? '#ea580c' : '#2563eb'

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Receipt — ${clientName}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      background: #f9fafb;
      display: flex; align-items: flex-start; justify-content: center;
      min-height: 100vh; padding: 32px 16px;
    }
    .receipt {
      background: white;
      border-radius: 16px;
      width: 100%; max-width: 380px;
      box-shadow: 0 4px 24px rgba(0,0,0,0.10);
      overflow: hidden;
    }
    .header {
      background: ${sportColor};
      color: white;
      padding: 24px 20px 20px;
      text-align: center;
    }
    .header .emoji { font-size: 36px; display: block; margin-bottom: 8px; }
    .header h1 { font-size: 18px; font-weight: 700; letter-spacing: -0.3px; }
    .header p  { font-size: 12px; opacity: 0.85; margin-top: 4px; }
    .divider-zigzag {
      height: 16px;
      background: white;
      clip-path: polygon(
        0% 100%, 3.3% 0%, 6.6% 100%, 9.9% 0%, 13.2% 100%, 16.5% 0%,
        19.8% 100%, 23.1% 0%, 26.4% 100%, 29.7% 0%, 33% 100%, 36.3% 0%,
        39.6% 100%, 42.9% 0%, 46.2% 100%, 49.5% 0%, 52.8% 100%, 56.1% 0%,
        59.4% 100%, 62.7% 0%, 66% 100%, 69.3% 0%, 72.6% 100%, 75.9% 0%,
        79.2% 100%, 82.5% 0%, 85.8% 100%, 89.1% 0%, 92.4% 100%, 95.7% 0%,
        99% 100%, 100% 0%, 100% 100%
      );
    }
    .body { padding: 4px 20px 20px; }
    .row {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding: 10px 0;
      border-bottom: 1px dashed #e5e7eb;
      gap: 12px;
    }
    .row:last-child { border-bottom: none; }
    .row .key   { font-size: 12px; color: #6b7280; white-space: nowrap; }
    .row .value { font-size: 13px; font-weight: 600; color: #111827; text-align: right; }
    .status-paid   { color: #16a34a; background: #dcfce7; padding: 2px 10px; border-radius: 20px; font-size: 12px; font-weight: 600; }
    .status-unpaid { color: #dc2626; background: #fee2e2; padding: 2px 10px; border-radius: 20px; font-size: 12px; font-weight: 600; }
    .total-row {
      margin-top: 12px;
      background: #f9fafb;
      border-radius: 10px;
      padding: 12px 16px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .total-row .label { font-size: 13px; color: #374151; font-weight: 600; }
    .total-row .amount { font-size: 22px; font-weight: 800; color: ${sportColor}; }
    .footer {
      text-align: center;
      padding: 16px 20px;
      border-top: 1px dashed #e5e7eb;
      font-size: 11px;
      color: #9ca3af;
    }
    .footer strong { color: #6b7280; }
    @media print {
      body { background: white; padding: 0; }
      .receipt { box-shadow: none; border-radius: 0; max-width: 100%; }
      .no-print { display: none !important; }
    }
  </style>
</head>
<body>
  <div class="receipt">
    <div class="header">
      <span class="emoji">${sportEmoji}</span>
      <h1>${academyName || 'Sports Academy'}</h1>
      <p>Reservation Receipt</p>
    </div>
    <div class="divider-zigzag"></div>
    <div class="body">
      <div class="row">
        <span class="key">Client</span>
        <span class="value">${clientName || '—'}</span>
      </div>
      ${phone ? `<div class="row"><span class="key">Phone</span><span class="value">${phone}</span></div>` : ''}
      <div class="row">
        <span class="key">Date</span>
        <span class="value">${date || '—'}</span>
      </div>
      <div class="row">
        <span class="key">Time</span>
        <span class="value">${startTime || '—'}${endTime ? ` – ${endTime}` : ''}</span>
      </div>
      ${notes ? `<div class="row"><span class="key">Notes</span><span class="value">${notes}</span></div>` : ''}
      <div class="row">
        <span class="key">Payment</span>
        <span class="value">
          <span class="${paid ? 'status-paid' : 'status-unpaid'}">${paid ? 'Paid ✓' : 'Unpaid'}</span>
        </span>
      </div>
      <div class="total-row">
        <span class="label">Total</span>
        <span class="amount">$${cost || 0}</span>
      </div>
    </div>
    <div class="footer">
      <strong>${academyName || 'Sports Academy'}</strong><br/>
      ${new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
    </div>
  </div>
  <script>window.onload = () => window.print()</script>
</body>
</html>`

  const win = window.open('', '_blank', 'width=480,height=720')
  if (win) {
    win.document.write(html)
    win.document.close()
  }
}

export function printClientReceipt({ academyName, sport, clientName, phone, category, cost, paid, notes }) {
  const sportEmoji = sport === 'football' ? '⚽' : sport === 'basketball' ? '🏀' : '🏟️'
  const sportColor = sport === 'football' ? '#16a34a' : sport === 'basketball' ? '#ea580c' : '#2563eb'
  const month = new Date().toLocaleString('default', { month: 'long', year: 'numeric' })

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Receipt — ${clientName}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      background: #f9fafb;
      display: flex; align-items: flex-start; justify-content: center;
      min-height: 100vh; padding: 32px 16px;
    }
    .receipt {
      background: white; border-radius: 16px;
      width: 100%; max-width: 380px;
      box-shadow: 0 4px 24px rgba(0,0,0,0.10); overflow: hidden;
    }
    .header { background: ${sportColor}; color: white; padding: 24px 20px 20px; text-align: center; }
    .header .emoji { font-size: 36px; display: block; margin-bottom: 8px; }
    .header h1 { font-size: 18px; font-weight: 700; }
    .header p  { font-size: 12px; opacity: 0.85; margin-top: 4px; }
    .divider-zigzag {
      height: 16px; background: white;
      clip-path: polygon(0% 100%,3.3% 0%,6.6% 100%,9.9% 0%,13.2% 100%,16.5% 0%,19.8% 100%,23.1% 0%,26.4% 100%,29.7% 0%,33% 100%,36.3% 0%,39.6% 100%,42.9% 0%,46.2% 100%,49.5% 0%,52.8% 100%,56.1% 0%,59.4% 100%,62.7% 0%,66% 100%,69.3% 0%,72.6% 100%,75.9% 0%,79.2% 100%,82.5% 0%,85.8% 100%,89.1% 0%,92.4% 100%,95.7% 0%,99% 100%,100% 0%,100% 100%);
    }
    .body { padding: 4px 20px 20px; }
    .row { display: flex; justify-content: space-between; align-items: flex-start; padding: 10px 0; border-bottom: 1px dashed #e5e7eb; gap: 12px; }
    .row:last-child { border-bottom: none; }
    .row .key   { font-size: 12px; color: #6b7280; white-space: nowrap; }
    .row .value { font-size: 13px; font-weight: 600; color: #111827; text-align: right; }
    .status-paid   { color: #16a34a; background: #dcfce7; padding: 2px 10px; border-radius: 20px; font-size: 12px; font-weight: 600; }
    .status-unpaid { color: #dc2626; background: #fee2e2; padding: 2px 10px; border-radius: 20px; font-size: 12px; font-weight: 600; }
    .total-row { margin-top: 12px; background: #f9fafb; border-radius: 10px; padding: 12px 16px; display: flex; justify-content: space-between; align-items: center; }
    .total-row .label  { font-size: 13px; color: #374151; font-weight: 600; }
    .total-row .amount { font-size: 22px; font-weight: 800; color: ${sportColor}; }
    .footer { text-align: center; padding: 16px 20px; border-top: 1px dashed #e5e7eb; font-size: 11px; color: #9ca3af; }
    .footer strong { color: #6b7280; }
    @media print {
      body { background: white; padding: 0; }
      .receipt { box-shadow: none; border-radius: 0; max-width: 100%; }
    }
  </style>
</head>
<body>
  <div class="receipt">
    <div class="header">
      <span class="emoji">${sportEmoji}</span>
      <h1>${academyName || 'Sports Academy'}</h1>
      <p>Monthly Fee — ${month}</p>
    </div>
    <div class="divider-zigzag"></div>
    <div class="body">
      <div class="row"><span class="key">Player</span><span class="value">${clientName || '—'}</span></div>
      ${phone    ? `<div class="row"><span class="key">Phone</span><span class="value">${phone}</span></div>` : ''}
      ${category ? `<div class="row"><span class="key">Category</span><span class="value">${category}</span></div>` : ''}
      ${notes    ? `<div class="row"><span class="key">Notes</span><span class="value">${notes}</span></div>` : ''}
      <div class="row">
        <span class="key">Status</span>
        <span class="value"><span class="${paid ? 'status-paid' : 'status-unpaid'}">${paid ? 'Paid ✓' : 'Unpaid'}</span></span>
      </div>
      <div class="total-row">
        <span class="label">Monthly Fee</span>
        <span class="amount">$${cost || 0}</span>
      </div>
    </div>
    <div class="footer">
      <strong>${academyName || 'Sports Academy'}</strong><br/>
      ${new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
    </div>
  </div>
  <script>window.onload = () => window.print()</script>
</body>
</html>`

  const win = window.open('', '_blank', 'width=480,height=720')
  if (win) { win.document.write(html); win.document.close() }
}
