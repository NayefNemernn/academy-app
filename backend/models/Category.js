const { Schema, model } = require('mongoose')

const CategorySchema = new Schema({
  sport: { type: String, enum: ['football','basketball'], required: true },
  name:  { type: String, required: true, trim: true },
}, { timestamps: true })

CategorySchema.index({ sport: 1, name: 1 }, { unique: true })

module.exports = model('Category', CategorySchema)
