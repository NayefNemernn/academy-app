const router       = require('express').Router()
const bcrypt       = require('bcryptjs')
const auth         = require('../middleware/auth')
const { superAdminOnly } = require('../middleware/auth')
const AdminAccount = require('../models/AdminAccount')
const Reservation  = require('../models/Reservation')
const Client       = require('../models/Client')
const AcademyCost  = require('../models/AcademyCost')
const PlaygroundRes = require('../models/PlaygroundReservation')

// All superadmin routes require both auth + superAdminOnly
router.use(auth, superAdminOnly)

// ── Overview stats ────────────────────────────────────────────
router.get('/overview', async (req, res) => {
  try {
    const [
      footballClients, basketballClients,
      footballRes,     basketballRes,
      footballPaid,    basketballPaid,
      playgroundRes,   adminAccounts,
    ] = await Promise.all([
      Client.countDocuments({ sport: 'football' }),
      Client.countDocuments({ sport: 'basketball' }),
      Reservation.countDocuments({ sport: 'football' }),
      Reservation.countDocuments({ sport: 'basketball' }),
      Client.aggregate([{ $match: { sport: 'football',    paid: true } }, { $group: { _id: null, total: { $sum: '$cost' } } }]),
      Client.aggregate([{ $match: { sport: 'basketball',  paid: true } }, { $group: { _id: null, total: { $sum: '$cost' } } }]),
      PlaygroundRes.countDocuments(),
      AdminAccount.find().select('-password').lean(),
    ])

    const now       = new Date()
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)

    const [fMonthRes, bMonthRes] = await Promise.all([
      Reservation.countDocuments({ sport: 'football',   date: { $gte: monthStart } }),
      Reservation.countDocuments({ sport: 'basketball', date: { $gte: monthStart } }),
    ])

    res.json({
      football: {
        clients:      footballClients,
        reservations: footballRes,
        monthReservations: fMonthRes,
        revenue:      footballPaid[0]?.total || 0,
      },
      basketball: {
        clients:      basketballClients,
        reservations: basketballRes,
        monthReservations: bMonthRes,
        revenue:      basketballPaid[0]?.total || 0,
      },
      playground: { reservations: playgroundRes },
      adminAccounts,
    })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// ── Admin accounts ────────────────────────────────────────────
router.get('/accounts', async (req, res) => {
  try {
    const accounts = await AdminAccount.find().select('-password').lean()
    res.json(accounts)
  } catch (err) { res.status(500).json({ message: err.message }) }
})

router.post('/accounts', async (req, res) => {
  try {
    const { username, password, displayName } = req.body
    if (!username || !password) return res.status(400).json({ message: 'Username and password required' })
    const existing = await AdminAccount.findOne({ username })
    if (existing) return res.status(400).json({ message: 'Username already exists' })
    const hashed  = await bcrypt.hash(password, 12)
    const account = await AdminAccount.create({ username, password: hashed, displayName: displayName || username })
    const { password: _, ...safe } = account.toObject()
    res.status(201).json(safe)
  } catch (err) { res.status(400).json({ message: err.message }) }
})

// Suspend / unsuspend
router.patch('/accounts/:id/suspend', async (req, res) => {
  try {
    const { suspended, reason } = req.body
    const account = await AdminAccount.findById(req.params.id)
    if (!account) return res.status(404).json({ message: 'Not found' })
    account.suspended     = !!suspended
    account.suspendReason = suspended ? (reason || '') : ''
    account.activity.push({
      action: suspended ? 'suspended' : 'unsuspended',
      detail: `SuperAdmin ${suspended ? 'suspended' : 'restored'} account. ${reason || ''}`,
    })
    await account.save()
    const { password: _, ...safe } = account.toObject()
    res.json(safe)
  } catch (err) { res.status(500).json({ message: err.message }) }
})

// Reset password
router.patch('/accounts/:id/reset-password', async (req, res) => {
  try {
    const { newPassword } = req.body
    if (!newPassword || newPassword.length < 6) return res.status(400).json({ message: 'Min 6 characters' })
    const account = await AdminAccount.findById(req.params.id)
    if (!account) return res.status(404).json({ message: 'Not found' })
    account.password = await bcrypt.hash(newPassword, 12)
    account.activity.push({ action: 'password_reset', detail: 'SuperAdmin reset password' })
    await account.save()
    res.json({ message: 'Password reset' })
  } catch (err) { res.status(500).json({ message: err.message }) }
})

router.delete('/accounts/:id', async (req, res) => {
  try {
    await AdminAccount.findByIdAndDelete(req.params.id)
    res.json({ message: 'Deleted' })
  } catch (err) { res.status(500).json({ message: err.message }) }
})

// Activity log for an account
router.get('/accounts/:id/activity', async (req, res) => {
  try {
    const account = await AdminAccount.findById(req.params.id).select('username displayName activity').lean()
    if (!account) return res.status(404).json({ message: 'Not found' })
    res.json(account)
  } catch (err) { res.status(500).json({ message: err.message }) }
})

// ── Full data access (any sport) ──────────────────────────────
router.get('/data/:sport/reservations', async (req, res) => {
  try {
    const data = await Reservation.find({ sport: req.params.sport }).sort({ date: -1 }).lean()
    res.json(data)
  } catch (err) { res.status(500).json({ message: err.message }) }
})

router.get('/data/:sport/clients', async (req, res) => {
  try {
    const data = await Client.find({ sport: req.params.sport }).sort({ name: 1 }).lean()
    res.json(data)
  } catch (err) { res.status(500).json({ message: err.message }) }
})

router.get('/data/playground', async (req, res) => {
  try {
    const data = await PlaygroundRes.find().sort({ date: -1 }).lean()
    res.json(data)
  } catch (err) { res.status(500).json({ message: err.message }) }
})

// Revenue summary across both academies
router.get('/revenue', async (req, res) => {
  try {
    const now        = new Date()
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
    const yearStart  = new Date(now.getFullYear(), 0, 1)

    const summary = await Promise.all(['football','basketball'].map(async sport => {
      const [total, month, year, costs] = await Promise.all([
        Client.aggregate([{ $match: { sport, paid: true } }, { $group: { _id: null, t: { $sum: '$cost' } } }]),
        Reservation.aggregate([{ $match: { sport, paid: true, date: { $gte: monthStart } } }, { $group: { _id: null, t: { $sum: '$cost' } } }]),
        Reservation.aggregate([{ $match: { sport, paid: true, date: { $gte: yearStart } } }, { $group: { _id: null, t: { $sum: '$cost' } } }]),
        AcademyCost.aggregate([{ $match: { sport } }, { $group: { _id: null, t: { $sum: '$amount' } } }]),
      ])
      return {
        sport,
        totalRevenue:  total[0]?.t || 0,
        monthRevenue:  month[0]?.t || 0,
        yearRevenue:   year[0]?.t  || 0,
        totalCosts:    costs[0]?.t || 0,
        netProfit:     (total[0]?.t || 0) - (costs[0]?.t || 0),
      }
    }))

    res.json(summary)
  } catch (err) { res.status(500).json({ message: err.message }) }
})

module.exports = router
