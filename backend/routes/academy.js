const router      = require('express').Router()
const auth        = require('../middleware/auth')
const Reservation = require('../models/Reservation')
const Client      = require('../models/Client')
const Category    = require('../models/Category')
const Settings    = require('../models/AcademySettings')
const AcademyCost = require('../models/AcademyCost')

const VALID = ['football','basketball']
router.param('sport', (req, res, next, sport) => {
  if (!VALID.includes(sport)) return res.status(400).json({ message: 'Invalid sport' })
  next()
})

// ── STATS ─────────────────────────────────────────────────────
router.get('/:sport/stats', auth, async (req, res) => {
  try {
    const { sport } = req.params
    const now        = new Date()
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
    const monthEnd   = new Date(now.getFullYear(), now.getMonth() + 1, 0)

    const [totalPlayers, paid, thisMonth, totalRevenue, costSummary] = await Promise.all([
      Client.countDocuments({ sport }),
      Client.countDocuments({ sport, paid: true }),
      Reservation.countDocuments({ sport, date: { $gte: monthStart, $lte: monthEnd } }),
      Client.aggregate([{ $match: { sport, paid: true } }, { $group: { _id: null, t: { $sum: '$cost' } } }]),
      AcademyCost.aggregate([{ $match: { sport } }, { $group: { _id: null, t: { $sum: '$amount' } } }]),
    ])

    res.json({
      totalPlayers,
      paid,
      unpaid:       totalPlayers - paid,
      thisMonth,
      totalRevenue: totalRevenue[0]?.t || 0,
      totalCosts:   costSummary[0]?.t  || 0,
    })
  } catch (err) { res.status(500).json({ message: err.message }) }
})

// ── RESERVATIONS ──────────────────────────────────────────────
router.get('/:sport/reservations', auth, async (req, res) => {
  try {
    const { month, year } = req.query
    const filter = { sport: req.params.sport }
    if (month && year) {
      filter.date = {
        $gte: new Date(+year, +month - 1, 1),
        $lt:  new Date(+year, +month, 1),
      }
    }
    const data = await Reservation.find(filter).sort({ date: 1, startTime: 1 })
    res.json(data)
  } catch (err) { res.status(500).json({ message: err.message }) }
})

router.post('/:sport/reservations', auth, async (req, res) => {
  try {
    // Auto-fill cost from settings if not provided
    let body = { ...req.body, sport: req.params.sport }
    if (!body.cost || body.cost === '' || body.cost === 0) {
      const settings = await Settings.findOne({ sport: req.params.sport })
      if (settings?.defaultSessionCost) body.cost = settings.defaultSessionCost
    }
    const r = await Reservation.create(body)
    res.status(201).json(r)
  } catch (err) { res.status(400).json({ message: err.message }) }
})

router.put('/:sport/reservations/:id', auth, async (req, res) => {
  try {
    const r = await Reservation.findByIdAndUpdate(req.params.id, req.body, { new: true })
    if (!r) return res.status(404).json({ message: 'Not found' })
    res.json(r)
  } catch (err) { res.status(400).json({ message: err.message }) }
})

router.delete('/:sport/reservations/:id', auth, async (req, res) => {
  try {
    await Reservation.findByIdAndDelete(req.params.id)
    res.json({ message: 'Deleted' })
  } catch (err) { res.status(500).json({ message: err.message }) }
})

// ── SCHEDULE VIEW (weekly timetable) ─────────────────────────
router.get('/:sport/schedule', auth, async (req, res) => {
  try {
    const { weekStart } = req.query // ISO date string for Monday of week
    const start = weekStart ? new Date(weekStart) : (() => {
      const d = new Date(); const day = d.getDay()
      d.setDate(d.getDate() - (day === 0 ? 6 : day - 1))
      d.setHours(0,0,0,0); return d
    })()
    const end = new Date(start); end.setDate(end.getDate() + 7)

    const reservations = await Reservation.find({
      sport: req.params.sport,
      date: { $gte: start, $lt: end },
    }).sort({ date: 1, startTime: 1 })

    // Group by day of week
    const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
    const grouped = {}
    days.forEach(d => { grouped[d] = [] })

    reservations.forEach(r => {
      const d = new Date(r.date)
      const dow = d.getDay() // 0=Sun, 1=Mon...
      const key = days[dow === 0 ? 6 : dow - 1]
      grouped[key].push(r)
    })

    res.json({ weekStart: start, grouped })
  } catch (err) { res.status(500).json({ message: err.message }) }
})

// ── CLIENTS ────────────────────────────────────────────────────
router.get('/:sport/clients', auth, async (req, res) => {
  try {
    const clients = await Client.find({ sport: req.params.sport }).sort({ name: 1 })
    res.json(clients)
  } catch (err) { res.status(500).json({ message: err.message }) }
})

router.post('/:sport/clients', auth, async (req, res) => {
  try {
    const c = await Client.create({ ...req.body, sport: req.params.sport })
    res.status(201).json(c)
  } catch (err) { res.status(400).json({ message: err.message }) }
})

router.put('/:sport/clients/:id', auth, async (req, res) => {
  try {
    const c = await Client.findByIdAndUpdate(req.params.id, req.body, { new: true })
    if (!c) return res.status(404).json({ message: 'Not found' })
    res.json(c)
  } catch (err) { res.status(400).json({ message: err.message }) }
})

router.patch('/:sport/clients/:id/toggle-paid', auth, async (req, res) => {
  try {
    const c = await Client.findById(req.params.id)
    if (!c) return res.status(404).json({ message: 'Not found' })
    c.paid = !c.paid; await c.save(); res.json(c)
  } catch (err) { res.status(500).json({ message: err.message }) }
})

router.post('/:sport/clients/reset-payments', auth, async (req, res) => {
  try {
    const result = await Client.updateMany({ sport: req.params.sport }, { paid: false })
    res.json({ message: 'Payments reset', modifiedCount: result.modifiedCount })
  } catch (err) { res.status(500).json({ message: err.message }) }
})

router.post('/:sport/clients/mark-all-paid', auth, async (req, res) => {
  try {
    const result = await Client.updateMany({ sport: req.params.sport }, { paid: true })
    res.json({ message: 'All marked paid', modifiedCount: result.modifiedCount })
  } catch (err) { res.status(500).json({ message: err.message }) }
})

router.delete('/:sport/clients/:id', auth, async (req, res) => {
  try {
    await Client.findByIdAndDelete(req.params.id)
    res.json({ message: 'Deleted' })
  } catch (err) { res.status(500).json({ message: err.message }) }
})

// ── CATEGORIES ─────────────────────────────────────────────────
router.get('/:sport/categories', auth, async (req, res) => {
  try {
    res.json(await Category.find({ sport: req.params.sport }).sort({ name: 1 }))
  } catch (err) { res.status(500).json({ message: err.message }) }
})

router.post('/:sport/categories', auth, async (req, res) => {
  try {
    const cat = await Category.create({ name: req.body.name, sport: req.params.sport })
    res.status(201).json(cat)
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ message: 'Category already exists' })
    res.status(400).json({ message: err.message })
  }
})

router.delete('/:sport/categories/:id', auth, async (req, res) => {
  try {
    await Category.findByIdAndDelete(req.params.id)
    res.json({ message: 'Deleted' })
  } catch (err) { res.status(500).json({ message: err.message }) }
})

// ── SETTINGS ──────────────────────────────────────────────────
router.get('/:sport/settings', auth, async (req, res) => {
  try {
    res.json(await Settings.findOne({ sport: req.params.sport }) || {})
  } catch (err) { res.status(500).json({ message: err.message }) }
})

router.put('/:sport/settings', auth, async (req, res) => {
  try {
    const s = await Settings.findOneAndUpdate(
      { sport: req.params.sport },
      { ...req.body, sport: req.params.sport },
      { upsert: true, new: true }
    )
    res.json(s)
  } catch (err) { res.status(400).json({ message: err.message }) }
})

// ── REPORTS ────────────────────────────────────────────────────
router.get('/:sport/reports', auth, async (req, res) => {
  try {
    const { sport }  = req.params
    const { period } = req.query
    const now        = new Date()
    let start, end, chartData = []

    if (period === 'day') {
      start = new Date(now.getFullYear(), now.getMonth(), now.getDate())
      end   = new Date(start); end.setDate(end.getDate() + 1)
    } else if (period === 'year') {
      start = new Date(now.getFullYear(), 0, 1)
      end   = new Date(now.getFullYear() + 1, 0, 1)
      for (let m = 0; m < 12; m++) {
        const ms = new Date(now.getFullYear(), m, 1)
        const me = new Date(now.getFullYear(), m + 1, 1)
        const [count, rev] = await Promise.all([
          Reservation.countDocuments({ sport, date: { $gte: ms, $lt: me } }),
          Reservation.aggregate([{ $match: { sport, date: { $gte: ms, $lt: me }, paid: true } }, { $group: { _id: null, total: { $sum: '$cost' } } }]),
        ])
        chartData.push({ label: ms.toLocaleString('default', { month: 'short' }), reservations: count, revenue: rev[0]?.total || 0 })
      }
    } else {
      start = new Date(now.getFullYear(), now.getMonth(), 1)
      end   = new Date(now.getFullYear(), now.getMonth() + 1, 1)
      const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
      for (let d = 1; d <= daysInMonth; d++) {
        const ds = new Date(now.getFullYear(), now.getMonth(), d)
        const de = new Date(now.getFullYear(), now.getMonth(), d + 1)
        const [count, rev] = await Promise.all([
          Reservation.countDocuments({ sport, date: { $gte: ds, $lt: de } }),
          Reservation.aggregate([{ $match: { sport, date: { $gte: ds, $lt: de }, paid: true } }, { $group: { _id: null, total: { $sum: '$cost' } } }]),
        ])
        if (count > 0 || d <= now.getDate())
          chartData.push({ label: `${d}`, reservations: count, revenue: rev[0]?.total || 0 })
      }
    }

    // Busiest days ranking
    const busiestDays = await Reservation.aggregate([
      { $match: { sport } },
      { $group: { _id: { $dayOfWeek: '$date' }, count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ])
    const DAY_NAMES = ['','Sun','Mon','Tue','Wed','Thu','Fri','Sat']
    const busiestRanking = busiestDays.map(d => ({
      day: DAY_NAMES[d._id], count: d.count,
    }))

    const [totalReservations, revenueAgg, paidPlayers, totalClients, costSummary] = await Promise.all([
      Reservation.countDocuments({ sport, date: { $gte: start, $lt: end } }),
      Reservation.aggregate([{ $match: { sport, date: { $gte: start, $lt: end }, paid: true } }, { $group: { _id: null, total: { $sum: '$cost' } } }]),
      Client.countDocuments({ sport, paid: true }),
      Client.countDocuments({ sport }),
      AcademyCost.aggregate([{ $match: { sport } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
    ])

    const totalRevenue   = revenueAgg[0]?.total || 0
    const totalCosts     = costSummary[0]?.total || 0
    const pendingRevenue = await Client.aggregate([{ $match: { sport, paid: false } }, { $group: { _id: null, total: { $sum: '$cost' } } }])

    res.json({
      totalReservations,
      totalRevenue,
      paidPlayers,
      unpaidPlayers: totalClients - paidPlayers,
      mostActiveDay: busiestRanking[0]?.day || '—',
      busiestRanking,
      chartData,
      revenueBreakdown: {
        collected: totalRevenue,
        pending:   pendingRevenue[0]?.total || 0,
        total:     totalRevenue + (pendingRevenue[0]?.total || 0),
        costs:     totalCosts,
        netProfit: totalRevenue - totalCosts,
      },
    })
  } catch (err) { res.status(500).json({ message: err.message }) }
})

// ── GENERATE RECURRING SESSIONS ───────────────────────────────
router.post('/:sport/reservations/:id/generate-recurring', auth, async (req, res) => {
  try {
    const base = await Reservation.findById(req.params.id)
    if (!base) return res.status(404).json({ message: 'Not found' })
    if (!base.recurring || !base.recurringDays?.length)
      return res.status(400).json({ message: 'Not set as recurring' })

    const { year, month } = req.body
    const DAY_MAP = { Sun:0, Mon:1, Tue:2, Wed:3, Thu:4, Fri:5, Sat:6 }
    const targetDays = new Set(base.recurringDays.map(d => DAY_MAP[d]))
    const created = []

    for (let d = new Date(year, month, 1); d < new Date(year, month + 1, 1); d.setDate(d.getDate() + 1)) {
      if (targetDays.has(d.getDay())) {
        const exists = await Reservation.findOne({
          sport: base.sport, clientName: base.clientName,
          date: new Date(d), startTime: base.startTime,
        })
        if (!exists) {
          created.push(await Reservation.create({
            sport: base.sport, clientName: base.clientName, phone: base.phone,
            date: new Date(d), startTime: base.startTime, endTime: base.endTime,
            cost: base.cost, paid: false, notes: base.notes, recurring: false,
          }))
        }
      }
    }
    res.json({ created: created.length, reservations: created })
  } catch (err) { res.status(500).json({ message: err.message }) }
})

module.exports = router
