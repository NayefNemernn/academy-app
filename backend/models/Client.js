const { Schema, model } = require('mongoose')

const ClientSchema = new Schema({
  sport:    { type: String, enum: ['football','basketball'], required: true },
  name:     { type: String, required: true, trim: true },
  phone:    { type: String, trim: true },
  email:    { type: String, trim: true, lowercase: true },
  category: { type: String },
  cost:     { type: Number, default: 0 },
  paid:     { type: Boolean, default: false },
  notes:    { type: String },
}, { timestamps: true })

module.exports = model('Client', ClientSchema)
