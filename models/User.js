const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({

  fullName: {
    type: String,
    required: true
  },

  email: {
    type: String,
    required: true,
    unique: true
  },

  password: {
    type: String,
    required: true
  },

  role: {
    type: String,
    enum: ["buyer", "seller", "both"],
    default: null  // Initially null, set after role selection
  },

  isSeller: {
    type: Boolean,
    default: false
  },

  sellerProfile: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "SellerProfile",
    default: null
  },

  isBlocked: {
    type: Boolean,
    default: false
  },

  blockedReason: {
    type: String,
    default: null
  },

  sellerVerified: {
    type: Boolean,
    default: false
  },

  sellerVerificationReason: {
    type: String,
    default: null
  },

  createdAt: {
    type: Date,
    default: Date.now
  },

  updatedAt: {
    type: Date,
    default: Date.now
  }

});

module.exports = mongoose.model("User", userSchema);