const mongoose = require("mongoose");

const adminSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true
  },

  role: {
    type: String,
    enum: ["super-admin", "moderator", "support"],
    default: "moderator"
  },

  permissions: {
    canManageUsers: { type: Boolean, default: false },
    canManageProducts: { type: Boolean, default: false },
    canManageSellers: { type: Boolean, default: false },
    canManageOrders: { type: Boolean, default: false },
    canViewAnalytics: { type: Boolean, default: false },
    canManageReports: { type: Boolean, default: false },
    canManageAdmins: { type: Boolean, default: false }
  },

  isActive: {
    type: Boolean,
    default: true
  },

  lastLogin: {
    type: Date,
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

module.exports = mongoose.model("Admin", adminSchema);
