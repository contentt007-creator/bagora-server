import mongoose from 'mongoose'

const orderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name: String,
  image: String,
  price: Number,
  qty: Number,
  color: String,
})

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    orderItems: [orderItemSchema],
    shippingAddress: {
      name: String,
      phone: String,
      street: String,
      area: String,
      city: String,
      division: String,
    },
    paymentMethod: {
      type: String,
      enum: ['bKash', 'Nagad', 'Rocket', 'CashOnDelivery', 'Card'],
      required: true,
    },
    paymentResult: { type: Object },
    itemsPrice: { type: Number, default: 0 },
    shippingPrice: { type: Number, default: 0 },
    totalPrice: { type: Number, default: 0 },
    isPaid: { type: Boolean, default: false },
    paidAt: Date,
    isDelivered: { type: Boolean, default: false },
    deliveredAt: Date,
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'],
      default: 'pending',
    },
    orderNumber: { type: String, unique: true },
  },
  { timestamps: true }
)

orderSchema.pre('save', function (next) {
  if (!this.orderNumber) {
    const rand = Math.floor(10000 + Math.random() * 90000)
    this.orderNumber = `BG-${new Date().getFullYear()}-${rand}`
  }
  next()
})

const Order = mongoose.model('Order', orderSchema)
export default Order
