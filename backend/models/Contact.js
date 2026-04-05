const { Schema, model } = require('mongoose')

const ContactSchema = new Schema({
  sport:    { type: String, enum: ['football','basketball'], required: true },
  name:     { type: String, required: true, trim: true },
  phone:    { type: String, trim: true },
  email:    { type: String, trim: true, lowercase: true },
  notes:    { type: String },
}, { timestamps: true })

module.exports = model('Contact', ContactSchema)
