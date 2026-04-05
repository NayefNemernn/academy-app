const router       = require('express').Router()
const jwt          = require('jsonwebtoken')
const bcrypt       = require('bcryptjs')
const AdminAccount = require('../models/AdminAccount')
const auth         = require('../middleware/auth')

const sign = (payload) =>
  jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '30d' })

// ── Regular admin login ───────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body
    if (!username || !password)
      return res.status(400).json({ message: 'Username and password required' })

    // Try DB-based admin first
    const account = await AdminAccount.findOne({ username })
    if (account) {
      const valid = await bcrypt.compare(password, account.password)
      if (!valid || account.suspended)
        return res.status(401).json({ message: 'Invalid credentials' })

      // Log activity
      account.lastLogin  = new Date()
      account.loginCount = (account.loginCount || 0) + 1
      account.activity.push({ action: 'login', detail: 'Admin logged in', ip: req.ip })
      if (account.activity.length > 200) account.activity.shift()
      await account.save()

      const token = sign({ username, role: 'admin', accountId: account._id.toString() })
      return res.json({ token, admin: { username, role: 'admin', displayName: account.displayName } })
    }

    // Fallback: env-based admin
    const validUser = username === process.env.ADMIN_USERNAME
    const validPass = password === process.env.ADMIN_PASSWORD
    if (!validUser || !validPass)
      return res.status(401).json({ message: 'Invalid credentials' })

    const token = sign({ username, role: 'admin' })
    res.json({ token, admin: { username, role: 'admin', displayName: 'Admin' } })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// ── SuperAdmin login (hidden, no trace on frontend) ───────────
router.post('/sa-auth', async (req, res) => {
  try {
    const { username, password, fingerprint } = req.body
    // Extra check: require a specific fingerprint header to prevent accidental discovery
    if (req.headers['x-request-type'] !== 'internal')
      return res.status(404).json({ message: 'Not found' })

    const validUser = username === process.env.SUPERADMIN_USERNAME
    const validPass = password === process.env.SUPERADMIN_PASSWORD
    if (!validUser || !validPass)
      return res.status(401).json({ message: 'Invalid credentials' })

    const token = sign({ username, role: 'superadmin' })
    res.json({ token, admin: { username, role: 'superadmin' } })
  } catch {
    res.status(500).json({ message: 'Server error' })
  }
})

// ── Change admin password (admin self-service) ────────────────
router.post('/change-password', auth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body
    if (!currentPassword || !newPassword || newPassword.length < 6)
      return res.status(400).json({ message: 'Invalid request' })

    const { accountId } = req.admin
    if (!accountId) return res.status(400).json({ message: 'Cannot change env-based password here' })

    const account = await AdminAccount.findById(accountId)
    if (!account) return res.status(404).json({ message: 'Account not found' })

    const valid = await bcrypt.compare(currentPassword, account.password)
    if (!valid) return res.status(401).json({ message: 'Current password incorrect' })

    account.password = await bcrypt.hash(newPassword, 12)
    account.activity.push({ action: 'password_change', detail: 'Password changed', ip: req.ip })
    await account.save()

    res.json({ message: 'Password updated' })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router
