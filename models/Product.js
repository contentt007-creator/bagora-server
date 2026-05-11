import mongoose from 'mongoose'

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, unique: true, index: true },
    description: { type: String, default: '' },
    shortDescription: { type: String, default: '' },
    price: { type: Number, required: true },
    discountPrice: { type: Number },
    category: {
      type: String,
      required: true,
      enum: [
        'backpack', 'laptop-bag', 'handbag', 'tote-bag',
        'travel-bag', 'sling-bag', 'school-bag',
        'office-bag', 'clutch', 'wallet',
      ],
    },
    tags: [String],
    colors: [String],
    sizes: [String],
    material: { type: String, default: '' },
    capacity: { type: String, default: '' },
    images: [String],
    stock: { type: Number, default: 50 },
    isFeatured: { type: Boolean, default: false },
    isNewArrival: { type: Boolean, default: false },
    isBestSeller: { type: Boolean, default: false },
    rating: { type: Number, default: 0 },
    numReviews: { type: Number, default: 0 },
    sku: { type: String },
    weight: { type: String, default: '' },
    metaTitle: { type: String, default: '' },
    metaDescription: { type: String, default: '' },
    metaKeywords: [String],
  },
  { timestamps: true }
)

productSchema.index({ name: 'text', description: 'text', tags: 'text' })

const Product = mongoose.model('Product', productSchema)
export default Product
