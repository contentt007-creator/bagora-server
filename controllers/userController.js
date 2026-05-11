import asyncHandler from 'express-async-handler'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' })

export const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body
  if (await User.findOne({ email })) {
    res.status(400)
    throw new Error('User already exists')
  }
  const user = await User.create({ name, email, password, phone })
  res.status(201).json({
    _id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    isAdmin: user.isAdmin,
    token: generateToken(user._id),
  })
})

export const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body
  const user = await User.findOne({ email })
  if (!user || !(await user.matchPassword(password))) {
    res.status(401)
    throw new Error('Invalid email or password')
  }
  res.json({
    _id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    isAdmin: user.isAdmin,
    token: generateToken(user._id),
  })
})

export const getProfile = asyncHandler(async (req, res) => {
  res.json(req.user)
})

export const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
  user.name = req.body.name || user.name
  user.email = req.body.email || user.email
  user.phone = req.body.phone || user.phone
  if (req.body.address) user.address = { ...user.address, ...req.body.address }
  if (req.body.password) user.password = req.body.password
  const updated = await user.save()
  res.json({
    _id: updated._id,
    name: updated.name,
    email: updated.email,
    phone: updated.phone,
    address: updated.address,
    isAdmin: updated.isAdmin,
    token: generateToken(updated._id),
  })
})

export const getWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('wishlist')
  res.json(user.wishlist)
})

export const toggleWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
  const productId = req.params.id
  const idx = user.wishlist.findIndex((id) => id.toString() === productId)
  if (idx > -1) {
    user.wishlist.splice(idx, 1)
  } else {
    user.wishlist.push(productId)
  }
  await user.save()
  res.json({ wishlist: user.wishlist })
})

export const removeWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
  user.wishlist = user.wishlist.filter((id) => id.toString() !== req.params.id)
  await user.save()
  res.json({ wishlist: user.wishlist })
})
