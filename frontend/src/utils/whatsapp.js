/**
 * WhatsApp receipt helpers
 * Opens a WhatsApp chat with a pre-filled message.
 * Works on mobile (opens app) and desktop (opens web.whatsapp.com).
 */

/**
 * Format a phone number to international format for WhatsApp.
 * Strips spaces, dashes, parentheses. Adds +961 if no country code.
 */
function formatPhone(phone) {
  if (!phone) return null
  let p = phone.replace(/[\s\-().+]/g, '')
  // If starts with 0, assume Lebanese — replace with 961
  if (p.startsWith('0')) p = '961' + p.slice(1)
  // If no country code (8 digits or less), assume Lebanon
  if (p.length <= 8) p = '961' + p
  return p
}

/**
 * Open WhatsApp with a message.
 */
export function sendWhatsApp(phone, message) {
  const p = formatPhone(phone)
  if (!p) { alert('No phone number available'); return }
  const encoded = encodeURIComponent(message)
  window.open(`https://wa.me/${p}?text=${encoded}`, '_blank')
}

/**
 * Build a reservation receipt message.
 */
export function reservationReceiptMessage({ academyName, clientName, date, startTime, endTime, cost, paid, sport }) {
  const sportEmoji = sport === 'football' ? '⚽' : '🏀'
  const lines = [
    `${sportEmoji} *${academyName || 'Sports Academy'}*`,
    ``,
    `Hello ${clientName || 'there'}! 👋`,
    `Here are your reservation details:`,
    ``,
    `📅 Date: ${date || '—'}`,
    `⏰ Time: ${startTime || '—'}${endTime ? ` – ${endTime}` : ''}`,
    `💰 Cost: $${cost || 0}`,
    `✅ Payment: ${paid ? 'Paid' : 'Pending'}`,
    ``,
    `Thank you for booking with us! 🏆`,
  ]
  return lines.join('\n')
}

/**
 * Build a payment reminder message.
 */
export function paymentReminderMessage({ academyName, clientName, cost, sport }) {
  const sportEmoji = sport === 'football' ? '⚽' : '🏀'
  return [
    `${sportEmoji} *${academyName || 'Sports Academy'}*`,
    ``,
    `Hello ${clientName || 'there'}! 👋`,
    `This is a friendly reminder that your monthly fee of *$${cost || 0}* is due.`,
    ``,
    `Please contact us to arrange payment. Thank you! 🙏`,
  ].join('\n')
}
