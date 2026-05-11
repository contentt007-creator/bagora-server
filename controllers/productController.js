import asyncHandler from 'express-async-handler'
import slugify from 'slugify'
import Product from '../models/Product.js'

export const getProducts = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1
  const limit = Number(req.query.limit) || 12
  const skip = (page - 1) * limit

  const filter = {}
  if (req.query.category) filter.category = req.query.category
  if (req.query.color) filter.colors = { $in: [req.query.color] }
  if (req.query.material) filter.material = new RegExp(req.query.material, 'i')
  if (req.query.minPrice || req.query.maxPrice) {
    filter.price = {}
    if (req.query.minPrice) filter.price.$gte = Number(req.query.minPrice)
    if (req.query.maxPrice) filter.price.$lte = Number(req.query.maxPrice)
  }
  if (req.query.search) {
    filter.$text = { $search: req.query.search }
  }

  const sortMap = {
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    rating: { rating: -1 },
    newest: { createdAt: -1 },
    best_selling: { numReviews: -1 },
  }
  const sort = sortMap[req.query.sort] || { createdAt: -1 }

  const [products, total] = await Promise.all([
    Product.find(filter).sort(sort).skip(skip).limit(limit),
    Product.countDocuments(filter),
  ])

  res.json({ products, page, pages: Math.ceil(total / limit), total })
})

export const getFeaturedProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({ isFeatured: true }).limit(8)
  res.json(products)
})

export const getNewArrivals = asyncHandler(async (req, res) => {
  const products = await Product.find({ isNewArrival: true }).limit(8)
  res.json(products)
})

export const getBestSellers = asyncHandler(async (req, res) => {
  const products = await Product.find({ isBestSeller: true }).limit(8)
  res.json(products)
})

export const searchProducts = asyncHandler(async (req, res) => {
  const q = req.query.q || ''
  const products = await Product.find(
    { $text: { $search: q } },
    { score: { $meta: 'textScore' } }
  )
    .sort({ score: { $meta: 'textScore' } })
    .limit(10)
  res.json(products)
})

export const getProductsByCategory = asyncHandler(async (req, res) => {
  const products = await Product.find({ category: req.params.cat })
  res.json(products)
})

export const getProductBySlug = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug })
  if (!product) {
    res.status(404)
    throw new Error('Product not found')
  }
  res.json(product)
})

export const createProduct = asyncHandler(async (req, res) => {
  const data = req.body
  data.slug = slugify(data.name, { lower: true, strict: true })
  const product = await Product.create(data)
  res.status(201).json(product)
})

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true })
  if (!product) {
    res.status(404)
    throw new Error('Product not found')
  }
  res.json(product)
})

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id)
  if (!product) {
    res.status(404)
    throw new Error('Product not found')
  }
  res.json({ message: 'Product deleted' })
})
