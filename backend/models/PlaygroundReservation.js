const { Schema, model } = require('mongoose')

const PlaygroundSchema = new Schema({
  name:      { type: String, required: true, trim: true },
  phone:     { type: String, trim: true },
  date:      { type: Date, required: true },
  startTime: { type: String, required: true },
  duration:  { type: String },
  notes:     { type: String },
  status:    { type: String, enum: ['pending','confirmed','cancelled'], default: 'pending' },
  cost:      { type: Number, default: 0 },
  paid:      { type: Boolean, default: false },
}, { timestamps: true })

module.exports = model('PlaygroundReservation', PlaygroundSchema)
