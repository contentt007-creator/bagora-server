import asyncHandler from 'express-async-handler'
import Review from '../models/Review.js'
import Product from '../models/Product.js'

export const addReview = asyncHandler(async (req, res) => {
  const { rating, comment } = req.body
  const product = await Product.findById(req.params.productId)
  if (!product) {
    res.status(404)
    throw new Error('Product not found')
  }

  const existing = await Review.findOne({ product: product._id, user: req.user._id })
  if (existing) {
    res.status(400)
    throw new Error('You have already reviewed this product')
  }

  const review = await Review.create({
    product: product._id,
    user: req.user._id,
    name: req.user.name,
    rating: Number(rating),
    comment,
  })

  const reviews = await Review.find({ product: product._id })
  product.numReviews = reviews.length
  product.rating = reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length
  await product.save()

  res.status(201).json(review)
})

export const getReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ product: req.params.productId }).sort({ createdAt: -1 })
  res.json(reviews)
})
