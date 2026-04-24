const mongoose = require("mongoose");

const sellerProfileSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true
  },

  storeName: {
    type: String,
    required: true,
    index: true
  },

  storeDescription: {
    type: String,
    default: ""
  },

  storeCategory: {
    type: String,
    enum: [
      "Electronics",
      "Fashion",
      "Groceries",
      "Books",
      "Home",
      "Sports",
      "Beauty",
      "Other"
    ],
    required: true
  },

  storePhone: {
    type: String,
    required: true
  },

  storeAddress: {
    type: String,
    required: true
  },

  city: {
    type: String,
    required: true
  },

  state: {
    type: String,
    default: ""
  },

  postalCode: {
    type: String,
    default: ""
  },

  country: {
    type: String,
    required: true
  },

  returnPolicy: {
    type: String,
    default: ""
  },

  estimatedDeliveryDays: {
    type: Number,
    default: 5
  },

  isApproved: {
    type: Boolean,
    default: false
  },

  approvalStatus: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending"
  },

  rejectionReason: {
    type: String,
    default: null
  },

  totalProducts: {
    type: Number,
    default: 0
  },

  totalOrders: {
    type: Number,
    default: 0
  },

  averageRating: {
    type: Number,
    default: 0
  },

  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  },

  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("SellerProfile", sellerProfileSchema);
