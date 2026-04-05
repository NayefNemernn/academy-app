const { Schema, model } = require('mongoose')

const AcademyCostSchema = new Schema({
  sport:       { type: String, enum: ['football','basketball'], required: true },
  title:       { type: String, required: true, trim: true },
  amount:      { type: Number, required: true, default: 0 },
  category:    { type: String, default: 'general' }, // rent, equipment, salary, utilities, general
  date:        { type: Date, default: Date.now },
  notes:       { type: String },
  recurring:   { type: Boolean, default: false },
}, { timestamps: true })

module.exports = model('AcademyCost', AcademyCostSchema)
