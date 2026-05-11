import asyncHandler from 'express-async-handler'
import Order from '../models/Order.js'
import Product from '../models/Product.js'
import User from '../models/User.js'

// ── Dashboard stats ───────────────────────────────────────────────────
export const getDashboardStats = asyncHandler(async (req, res) => {
  const [totalOrders, totalProducts, totalUsers, revenueAgg, recentOrders, lowStock] =
    await Promise.all([
      Order.countDocuments(),
      Product.countDocuments(),
      User.countDocuments({ isAdmin: false }),
      Order.aggregate([
        { $match: { status: { $ne: 'cancelled' } } },
        { $group: { _id: null, total: { $sum: '$totalPrice' } } },
      ]),
      Order.find()
        .sort({ createdAt: -1 })
        .limit(8)
        .populate('user', 'name email'),
      Product.find({ stock: { $lt: 10 } }).select('name stock sku').limit(5),
    ])

  const ordersByStatus = await Order.aggregate([
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ])

  res.json({
    totalOrders,
    totalProducts,
    totalUsers,
    totalRevenue: revenueAgg[0]?.total || 0,
    recentOrders,
    lowStock,
    ordersByStatus,
  })
})

// ── Products ──────────────────────────────────────────────────────────
export const adminGetProducts = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1
  const limit = Number(req.query.limit) || 20
  const skip = (page - 1) * limit
  const search = req.query.search
    ? { $or: [{ name: new RegExp(req.query.search, 'i') }, { sku: new RegExp(req.query.search, 'i') }] }
    : {}

  const [products, total] = await Promise.all([
    Product.find(search).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Product.countDocuments(search),
  ])

  res.json({ products, total, page, pages: Math.ceil(total / limit) })
})

export const adminCreateProduct = asyncHandler(async (req, res) => {
  const product = await Product.create(req.body)
  res.status(201).json(product)
})

export const adminUpdateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
  if (!product) { res.status(404); throw new Error('Product not found') }
  res.json(product)
})

export const adminDeleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id)
  if (!product) { res.status(404); throw new Error('Product not found') }
  res.json({ message: 'Product deleted' })
})

// ── Orders ────────────────────────────────────────────────────────────
export const adminGetOrders = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1
  const limit = Number(req.query.limit) || 20
  const skip = (page - 1) * limit
  const filter = req.query.status ? { status: req.query.status } : {}

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('user', 'name email phone'),
    Order.countDocuments(filter),
  ])

  res.json({ orders, total, page, pages: Math.ceil(total / limit) })
})

export const adminUpdateOrderStatus = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email')
  if (!order) { res.status(404); throw new Error('Order not found') }

  order.status = req.body.status
  if (req.body.status === 'delivered') {
    order.isDelivered = true
    order.deliveredAt = Date.now()
  }
  const updated = await order.save()
  res.json(updated)
})

// ── Users ─────────────────────────────────────────────────────────────
export const adminGetUsers = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1
  const limit = Number(req.query.limit) || 20
  const skip = (page - 1) * limit

  const [users, total] = await Promise.all([
    User.find().select('-password').sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(),
  ])

  res.json({ users, total, page, pages: Math.ceil(total / limit) })
})
