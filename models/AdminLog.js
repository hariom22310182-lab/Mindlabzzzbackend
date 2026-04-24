const mongoose = require("mongoose");

const adminLogSchema = new mongoose.Schema({
  adminId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Admin",
    required: true,
    index: true
  },

  action: {
    type: String,
    required: true,
    enum: [
      "DELETE_USER",
      "BLOCK_USER",
      "UNBLOCK_USER",
      "APPROVE_PRODUCT",
      "REJECT_PRODUCT",
      "DELETE_PRODUCT",
      "VERIFY_SELLER",
      "REJECT_SELLER",
      "BLOCK_SELLER",
      "UNBLOCK_SELLER",
      "CREATE_ADMIN",
      "DELETE_ADMIN",
      "UPDATE_SETTINGS"
    ]
  },

  targetId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    index: true
  },

  targetType: {
    type: String,
    enum: ["User", "Product", "SellerProfile", "Admin"],
    required: true
  },

  changes: {
    type: mongoose.Schema.Types.Mixed,
    default: null
  },

  description: {
    type: String,
    default: ""
  },

  ipAddress: {
    type: String,
    default: null
  },

  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  }
});

module.exports = mongoose.model("AdminLog", adminLogSchema);
