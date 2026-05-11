import express from 'express'
import {
  registerUser,
  loginUser,
  getProfile,
  updateProfile,
  getWishlist,
  toggleWishlist,
  removeWishlist,
} from '../controllers/userController.js'
import { protect } from '../middleware/authMiddleware.js'

const router = express.Router()

router.post('/register', registerUser)
router.post('/login', loginUser)
router.get('/profile', protect, getProfile)
router.put('/profile', protect, updateProfile)
router.get('/wishlist', protect, getWishlist)
router.post('/wishlist/:id', protect, toggleWishlist)
router.delete('/wishlist/:id', protect, removeWishlist)

export default router
