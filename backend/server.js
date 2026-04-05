require('dotenv').config()
const express    = require('express')
const cors       = require('cors')
const mongoose   = require('mongoose')

const authRoutes       = require('./routes/auth')
const academyRoutes    = require('./routes/academy')
const playgroundRoutes = require('./routes/playground')
const extrasRoutes     = require('./routes/extras')
const superAdminRoutes = require('./routes/superadmin')

const app  = express()
const PORT = process.env.PORT || 5000

app.use(cors())
app.use(express.json())

// ── Public / regular routes ───────────────────────────────────
app.use('/api/auth',       authRoutes)
app.use('/api/academy',    academyRoutes)
app.use('/api/playground', playgroundRoutes)
app.use('/api/academy',    extrasRoutes)   // contacts + costs under /api/academy/:sport/

// ── SuperAdmin route — mounted at hidden path ─────────────────
// No link to this anywhere in the frontend. Zero trace.
app.use('/api/sa-panel', superAdminRoutes)

// Health
app.get('/api/health', (_, res) => res.json({ ok: true }))

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('✅ MongoDB connected')
    app.listen(PORT, () => console.log(`🚀 Server on port ${PORT}`))
  })
  .catch(err => { console.error('❌ MongoDB error:', err); process.exit(1) })
