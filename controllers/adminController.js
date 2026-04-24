const User = require("../models/User");
const Admin = require("../models/Admin");
const AdminLog = require("../models/AdminLog");
const SellerProfile = require("../models/SellerProfile");

// Helper: Log admin action
const logAction = async (adminId, action, targetId, targetType, changes = null) => {
  try {
    await AdminLog.create({
      adminId,
      action,
      targetId,
      targetType,
      changes,
      description: `${action} on ${targetType}`
    });
  } catch (error) {
    console.error("Error logging admin action:", error);
  }
};

// ==================== USER MANAGEMENT ====================

exports.getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, role, search } = req.query;
    const skip = (page - 1) * limit;

    let filter = {};
    if (role) filter.role = role;
    if (search) {
      filter.$or = [
        { fullName: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } }
      ];
    }

    const users = await User.find(filter)
      .select("-password")
      .populate("sellerProfile")
      .limit(parseInt(limit))
      .skip(skip)
      .sort({ createdAt: -1 });

    const total = await User.countDocuments(filter);

    res.status(200).json({
      users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({
      message: "Error fetching users",
      error: error.message
    });
  }
};

exports.getUserById = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId)
      .select("-password")
      .populate("sellerProfile");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({
      message: "Error fetching user",
      error: error.message
    });
  }
};

exports.blockUnblockUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { isBlocked, reason } = req.body;

    const user = await User.findByIdAndUpdate(
      userId,
      {
        isBlocked: isBlocked || false,
        blockedReason: reason || null
      },
      { new: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    await logAction(
      req.adminId,
      isBlocked ? "BLOCK_USER" : "UNBLOCK_USER",
      userId,
      "User",
      { isBlocked, reason }
    );

    res.status(200).json({
      message: `User ${isBlocked ? "blocked" : "unblocked"} successfully`,
      user
    });
  } catch (error) {
    res.status(500).json({
      message: "Error updating user status",
      error: error.message
    });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findByIdAndDelete(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    await logAction(req.adminId, "DELETE_USER", userId, "User");

    res.status(200).json({
      message: "User deleted successfully",
      user
    });
  } catch (error) {
    res.status(500).json({
      message: "Error deleting user",
      error: error.message
    });
  }
};

// ==================== SELLER MANAGEMENT ====================

exports.getAllSellers = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, search } = req.query;
    const skip = (page - 1) * limit;

    let filter = { isSeller: true };
    if (status) filter.sellerStatus = status;
    if (search) {
      filter.$or = [
        { fullName: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } }
      ];
    }

    const sellers = await User.find(filter)
      .select("-password")
      .populate("sellerProfile")
      .limit(parseInt(limit))
      .skip(skip)
      .sort({ createdAt: -1 });

    const total = await User.countDocuments(filter);

    res.status(200).json({
      sellers,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({
      message: "Error fetching sellers",
      error: error.message
    });
  }
};

exports.verifySellerProfile = async (req, res) => {
  try {
    const { sellerId } = req.params;
    const { isVerified, reason } = req.body;

    const seller = await User.findByIdAndUpdate(
      sellerId,
      {
        sellerVerified: isVerified || false,
        sellerVerificationReason: reason || null
      },
      { new: true }
    ).select("-password").populate("sellerProfile");

    if (!seller) {
      return res.status(404).json({ message: "Seller not found" });
    }

    await logAction(
      req.adminId,
      isVerified ? "VERIFY_SELLER" : "REJECT_SELLER",
      sellerId,
      "User",
      { isVerified, reason }
    );

    res.status(200).json({
      message: `Seller ${isVerified ? "verified" : "rejected"} successfully`,
      seller
    });
  } catch (error) {
    res.status(500).json({
      message: "Error verifying seller",
      error: error.message
    });
  }
};

// ==================== ADMIN MANAGEMENT ====================

exports.createAdmin = async (req, res) => {
  try {
    const { userId, role, permissions } = req.body;

    if (req.admin.role !== "super-admin") {
      return res.status(403).json({ message: "Only super admins can create admins" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const existingAdmin = await Admin.findOne({ userId });
    if (existingAdmin) {
      return res.status(400).json({ message: "User is already an admin" });
    }

    const admin = await Admin.create({
      userId,
      role,
      permissions
    });

    await logAction(req.adminId, "CREATE_ADMIN", userId, "Admin");

    res.status(201).json({
      message: "Admin created successfully",
      admin
    });
  } catch (error) {
    res.status(500).json({
      message: "Error creating admin",
      error: error.message
    });
  }
};

exports.getAllAdmins = async (req, res) => {
  try {
    if (req.admin.role !== "super-admin") {
      return res.status(403).json({ message: "Only super admins can view admins" });
    }

    const admins = await Admin.find()
      .populate("userId", "fullName email")
      .sort({ createdAt: -1 });

    res.status(200).json(admins);
  } catch (error) {
    res.status(500).json({
      message: "Error fetching admins",
      error: error.message
    });
  }
};

exports.updateAdminPermissions = async (req, res) => {
  try {
    const { adminId } = req.params;
    const { permissions } = req.body;

    if (req.admin.role !== "super-admin") {
      return res.status(403).json({ message: "Only super admins can update permissions" });
    }

    const admin = await Admin.findByIdAndUpdate(
      adminId,
      { permissions },
      { new: true }
    ).populate("userId", "fullName email");

    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    res.status(200).json({
      message: "Admin permissions updated successfully",
      admin
    });
  } catch (error) {
    res.status(500).json({
      message: "Error updating admin permissions",
      error: error.message
    });
  }
};

// ==================== DASHBOARD STATS ====================

exports.getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalSellers = await User.countDocuments({ isSeller: true });
    const blockedUsers = await User.countDocuments({ isBlocked: true });
    const verifiedSellers = await User.countDocuments({
      isSeller: true,
      sellerVerified: true
    });

    const stats = {
      totalUsers,
      totalSellers,
      blockedUsers,
      verifiedSellers,
      pendingSellers: totalSellers - verifiedSellers
    };

    res.status(200).json(stats);
  } catch (error) {
    res.status(500).json({
      message: "Error fetching stats",
      error: error.message
    });
  }
};

// ==================== ACTIVITY LOGS ====================

exports.getActivityLogs = async (req, res) => {
  try {
    const { page = 1, limit = 50, adminId, action } = req.query;
    const skip = (page - 1) * limit;

    let filter = {};
    if (adminId) filter.adminId = adminId;
    if (action) filter.action = action;

    const logs = await AdminLog.find(filter)
      .populate("adminId", "userId")
      .limit(parseInt(limit))
      .skip(skip)
      .sort({ createdAt: -1 });

    const total = await AdminLog.countDocuments(filter);

    res.status(200).json({
      logs,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({
      message: "Error fetching logs",
      error: error.message
    });
  }
};
