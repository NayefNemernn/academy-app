const { Schema, model } = require('mongoose')

const AcademySettingsSchema = new Schema({
  sport:            { type: String, enum: ['football','basketball'], required: true, unique: true },
  name:             { type: String },
  logoUrl:          { type: String },
  monthlyCost:      { type: Number, default: 0 },
  defaultSessionCost: { type: Number, default: 0 },
  notes:            { type: String },
  address:          { type: String },
  phone:            { type: String },
}, { timestamps: true })

module.exports = model('AcademySettings', AcademySettingsSchema)
