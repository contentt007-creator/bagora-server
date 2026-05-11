import asyncHandler from 'express-async-handler'
import Order from '../models/Order.js'

export const createOrder = asyncHandler(async (req, res) => {
  const { orderItems, shippingAddress, paymentMethod, itemsPrice, shippingPrice, totalPrice } =
    req.body

  if (!orderItems?.length) {
    res.status(400)
    throw new Error('No order items')
  }

  const order = await Order.create({
    user: req.user._id,
    orderItems,
    shippingAddress,
    paymentMethod,
    itemsPrice,
    shippingPrice,
    totalPrice,
  })

  res.status(201).json(order)
})

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 })
  res.json(orders)
})

export const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email')
  if (!order || order.user._id.toString() !== req.user._id.toString()) {
    res.status(404)
    throw new Error('Order not found')
  }
  res.json(order)
})
