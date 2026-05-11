import express from 'express'
import asyncHandler from 'express-async-handler'
import Product from '../models/Product.js'

const router = express.Router()

const CATEGORIES = [
  { slug: 'backpack', label: 'Backpacks', icon: '🎒' },
  { slug: 'laptop-bag', label: 'Laptop Bags', icon: '💼' },
  { slug: 'handbag', label: 'Handbags', icon: '👜' },
  { slug: 'tote-bag', label: 'Tote Bags', icon: '🛍' },
  { slug: 'travel-bag', label: 'Travel Bags', icon: '✈️' },
  { slug: 'sling-bag', label: 'Sling Bags', icon: '👝' },
  { slug: 'school-bag', label: 'School Bags', icon: '🎓' },
  { slug: 'office-bag', label: 'Office Bags', icon: '🗂' },
  { slug: 'clutch', label: 'Clutches', icon: '👛' },
  { slug: 'wallet', label: 'Wallets', icon: '💳' },
]

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const counts = await Product.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ])
    const countMap = Object.fromEntries(counts.map((c) => [c._id, c.count]))
    const categories = CATEGORIES.map((c) => ({ ...c, count: countMap[c.slug] || 0 }))
    res.json(categories)
  })
)

export default router
