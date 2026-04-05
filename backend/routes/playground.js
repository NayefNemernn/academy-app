const router      = require('express').Router()
const auth        = require('../middleware/auth')
const Playground  = require('../models/PlaygroundReservation')

// Public — submit reservation
router.post('/reserve', async (req, res) => {
  try {
    const { name, phone, date, startTime, duration, notes } = req.body
    if (!name || !date || !startTime)
      return res.status(400).json({ message: 'Name, date, and start time are required' })
    const r = await Playground.create({ name, phone, date, startTime, duration, notes })
    res.status(201).json(r)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
})

// Admin — list all playground reservations
router.get('/reservations', auth, async (req, res) => {
  try {
    const reservations = await Playground.find().sort({ date: -1 })
    res.json(reservations)
  } catch (err) { res.status(500).json({ message: err.message }) }
})

// Admin — update status / cost / paid
router.patch('/reservations/:id', auth, async (req, res) => {
  try {
    const r = await Playground.findByIdAndUpdate(req.params.id, req.body, { new: true })
    if (!r) return res.status(404).json({ message: 'Not found' })
    res.json(r)
  } catch (err) { res.status(400).json({ message: err.message }) }
})

router.delete('/reservations/:id', auth, async (req, res) => {
  try {
    await Playground.findByIdAndDelete(req.params.id)
    res.json({ message: 'Deleted' })
  } catch (err) { res.status(500).json({ message: err.message }) }
})

module.exports = router
