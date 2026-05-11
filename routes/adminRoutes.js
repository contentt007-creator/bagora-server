import express from 'express'
import { protect, admin } from '../middleware/authMiddleware.js'
import {
  getDashboardStats,
  adminGetProducts,
  adminCreateProduct,
  adminUpdateProduct,
  adminDeleteProduct,
  adminGetOrders,
  adminUpdateOrderStatus,
  adminGetUsers,
} from '../controllers/adminController.js'

const router = express.Router()

router.use(protect, admin)

router.get('/dashboard', getDashboardStats)

router.get('/products', adminGetProducts)
router.post('/products', adminCreateProduct)
router.put('/products/:id', adminUpdateProduct)
router.delete('/products/:id', adminDeleteProduct)

router.get('/orders', adminGetOrders)
router.put('/orders/:id/status', adminUpdateOrderStatus)

router.get('/users', adminGetUsers)

export default router
