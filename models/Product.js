const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  sellerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
  sellerProfileId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "SellerProfile",
    required: true,
    index: true,
  },
  collection: {
    type: String,
    enum: ["women", "kids"],
    required: true,
  },
  category: {
    type: String,
    required: true,
    trim: true,
  },
  ageGroup: {
    type: String,
    default: null,
  },
  title: {
    type: String,
    required: true,
    trim: true,
  },
  brand: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
    trim: true,
  },
  highlights: {
    type: [String],
    default: [],
  },
  sizes: {
    type: [String],
    required: true,
    validate: {
      validator: (value) => Array.isArray(value) && value.length > 0,
      message: "At least one size is required",
    },
  },
  colors: {
    type: [String],
    required: true,
    validate: {
      validator: (value) => Array.isArray(value) && value.length > 0,
      message: "At least one color is required",
    },
  },
  fabric: {
    type: String,
    required: true,
  },
  pattern: {
    type: String,
    default: "",
  },
  fit: {
    type: String,
    default: "",
  },
  neckline: {
    type: String,
    default: "",
  },
  sleeve: {
    type: String,
    default: "",
  },
  occasion: {
    type: String,
    default: "",
  },
  season: {
    type: String,
    default: "",
  },
  mrp: {
    type: Number,
    required: true,
    min: 0,
  },
  sellingPrice: {
    type: Number,
    required: true,
    min: 0,
  },
  stockQuantity: {
    type: Number,
    required: true,
    min: 0,
  },
  weightGrams: {
    type: Number,
    default: 0,
    min: 0,
  },
  dispatchDays: {
    type: Number,
    default: 2,
    min: 0,
  },
  washCare: {
    type: String,
    default: "",
  },
  packageContains: {
    type: String,
    default: "",
  },
  countryOfOrigin: {
    type: String,
    default: "",
  },
  hsnCode: {
    type: String,
    default: "",
  },
  sku: {
    type: String,
    required: true,
    trim: true,
  },
  codAvailable: {
    type: Boolean,
    default: true,
  },
  returnable: {
    type: Boolean,
    default: true,
  },
  imageUrls: {
    type: [String],
    default: [],
  },
  pendingImageNames: {
    type: [String],
    default: [],
  },
  status: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending",
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Admin",
    default: null
  },
  approvedAt: {
    type: Date,
    default: null
  },
  rejectedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Admin",
    default: null
  },
  rejectedAt: {
    type: Date,
    default: null
  },
  rejectionReason: {
    type: String,
    default: null
  },
  adminNotes: {
    type: String,
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

productSchema.index({ sellerId: 1, sku: 1 }, { unique: true });

module.exports = mongoose.model("Product", productSchema);