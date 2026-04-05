const { Schema, model } = require('mongoose')

const ReservationSchema = new Schema({
  sport:          { type: String, enum: ['football','basketball'], required: true },
  clientName:     { type: String, required: true, trim: true },
  phone:          { type: String, trim: true },
  date:           { type: Date, required: true },
  startTime:      { type: String, required: true },
  endTime:        { type: String },
  cost:           { type: Number, default: 0 },
  paid:           { type: Boolean, default: false },
  notes:          { type: String },
  recurring:      { type: Boolean, default: false },
  recurringDays:  [{ type: String }],   // ['Mon','Wed','Fri']
}, { timestamps: true })

module.exports = model('Reservation', ReservationSchema)
