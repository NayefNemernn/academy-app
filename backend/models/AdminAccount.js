const { Schema, model } = require('mongoose')

const ActivitySchema = new Schema({
  action:    { type: String },
  detail:    { type: String },
  ip:        { type: String },
  timestamp: { type: Date, default: Date.now },
}, { _id: false })

const AdminAccountSchema = new Schema({
  username:      { type: String, required: true, unique: true },
  password:      { type: String, required: true },
  displayName:   { type: String, default: 'Admin' },
  suspended:     { type: Boolean, default: false },
  suspendReason: { type: String, default: '' },
  lastLogin:     { type: Date },
  loginCount:    { type: Number, default: 0 },
  activity:      { type: [ActivitySchema], default: [] },
}, { timestamps: true })

module.exports = model('AdminAccount', AdminAccountSchema)
