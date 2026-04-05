const jwt          = require('jsonwebtoken')
const AdminAccount = require('../models/AdminAccount')

async function authMiddleware(req, res, next) {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer '))
    return res.status(401).json({ message: 'No token provided' })

  try {
    const token   = header.split(' ')[1]
    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    if (decoded.role === 'superadmin') {
      req.admin = decoded
      return next()
    }

    // Check DB-based admin suspension
    if (decoded.accountId) {
      const account = await AdminAccount.findById(decoded.accountId).lean()
      if (!account || account.suspended)
        return res.status(401).json({ message: 'Invalid credentials' })
    }

    req.admin = decoded
    next()
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' })
  }
}

function superAdminOnly(req, res, next) {
  if (req.admin?.role !== 'superadmin')
    return res.status(403).json({ message: 'Forbidden' })
  next()
}

module.exports        = authMiddleware
module.exports.superAdminOnly = superAdminOnly
