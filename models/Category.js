import mongoose from 'mongoose'

const categorySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  slug: { type: String, required: true, unique: true },
  label: { type: String },
  icon: { type: String },
  count: { type: Number, default: 0 },
})

const Category = mongoose.model('Category', categorySchema)
export default Category
