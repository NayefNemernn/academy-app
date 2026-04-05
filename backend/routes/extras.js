const router      = require('express').Router()
const auth        = require('../middleware/auth')
const Contact     = require('../models/Contact')
const AcademyCost = require('../models/AcademyCost')

const VALID = ['football', 'basketball']
router.param('sport', (req, res, next, sport) => {
  if (!VALID.includes(sport)) return res.status(400).json({ message: 'Invalid sport' })
  next()
})

// ── CONTACTS ──────────────────────────────────────────────────
router.get('/:sport/contacts', auth, async (req, res) => {
  try {
    res.json(await Contact.find({ sport: req.params.sport }).sort({ name: 1 }))
  } catch (err) { res.status(500).json({ message: err.message }) }
})

router.post('/:sport/contacts', auth, async (req, res) => {
  try {
    const c = await Contact.create({ ...req.body, sport: req.params.sport })
    res.status(201).json(c)
  } catch (err) { res.status(400).json({ message: err.message }) }
})

router.put('/:sport/contacts/:id', auth, async (req, res) => {
  try {
    const c = await Contact.findByIdAndUpdate(req.params.id, req.body, { new: true })
    if (!c) return res.status(404).json({ message: 'Not found' })
    res.json(c)
  } catch (err) { res.status(400).json({ message: err.message }) }
})

router.delete('/:sport/contacts/:id', auth, async (req, res) => {
  try {
    await Contact.findByIdAndDelete(req.params.id)
    res.json({ message: 'Deleted' })
  } catch (err) { res.status(500).json({ message: err.message }) }
})

// ── COSTS — summary MUST come before /:id routes ──────────────
router.get('/:sport/costs/summary', auth, async (req, res) => {
  try {
    const summary = await AcademyCost.aggregate([
      { $match: { sport: req.params.sport } },
      { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { total: -1 } },
    ])
    const grandTotal = summary.reduce((a, c) => a + c.total, 0)
    res.json({ summary, grandTotal })
  } catch (err) { res.status(500).json({ message: err.message }) }
})

router.get('/:sport/costs', auth, async (req, res) => {
  try {
    res.json(await AcademyCost.find({ sport: req.params.sport }).sort({ date: -1 }))
  } catch (err) { res.status(500).json({ message: err.message }) }
})

router.post('/:sport/costs', auth, async (req, res) => {
  try {
    const c = await AcademyCost.create({ ...req.body, sport: req.params.sport })
    res.status(201).json(c)
  } catch (err) { res.status(400).json({ message: err.message }) }
})

router.put('/:sport/costs/:id', auth, async (req, res) => {
  try {
    const c = await AcademyCost.findByIdAndUpdate(req.params.id, req.body, { new: true })
    if (!c) return res.status(404).json({ message: 'Not found' })
    res.json(c)
  } catch (err) { res.status(400).json({ message: err.message }) }
})

router.delete('/:sport/costs/:id', auth, async (req, res) => {
  try {
    await AcademyCost.findByIdAndDelete(req.params.id)
    res.json({ message: 'Deleted' })
  } catch (err) { res.status(500).json({ message: err.message }) }
})

module.exports = router
