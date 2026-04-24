const Product = require("../models/Product");
const AdminLog = require("../models/AdminLog");
const User = require("../models/User");

// ==================== PRODUCT MANAGEMENT ====================

exports.getAllProductsForAdmin = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, search, sellerId } = req.query;
    const skip = (page - 1) * limit;

    let filter = {};
    if (status) filter.status = status;
    if (sellerId) filter.sellerId = sellerId;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { brand: { $regex: search, $options: "i" } }
      ];
    }

    const products = await Product.find(filter)
      .populate("sellerId", "fullName email")
      .populate("sellerProfileId", "storeName")
      .limit(parseInt(limit))
      .skip(skip)
      .sort({ createdAt: -1 });

    const total = await Product.countDocuments(filter);

    res.status(200).json({
      products,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({
      message: "Error fetching products",
      error: error.message
    });
  }
};

exports.getProductDetailsAdmin = async (req, res) => {
  try {
    const { productId } = req.params;

    const product = await Product.findById(productId)
      .populate("sellerId", "fullName email")
      .populate("sellerProfileId");

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.status(200).json(product);
  } catch (error) {
    res.status(500).json({
      message: "Error fetching product",
      error: error.message
    });
  }
};

exports.approveProduct = async (req, res) => {
  try {
    const { productId } = req.params;
    const { notes } = req.body;

    const product = await Product.findByIdAndUpdate(
      productId,
      {
        status: "approved",
        adminNotes: notes || "",
        approvedAt: new Date(),
        approvedBy: req.adminId
      },
      { new: true }
    ).populate("sellerId", "fullName email");

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    await AdminLog.create({
      adminId: req.adminId,
      action: "APPROVE_PRODUCT",
      targetId: productId,
      targetType: "Product",
      changes: { status: "approved", notes }
    });

    res.status(200).json({
      message: "Product approved successfully",
      product
    });
  } catch (error) {
    res.status(500).json({
      message: "Error approving product",
      error: error.message
    });
  }
};

exports.rejectProduct = async (req, res) => {
  try {
    const { productId } = req.params;
    const { reason } = req.body;

    if (!reason) {
      return res.status(400).json({ message: "Rejection reason is required" });
    }

    const product = await Product.findByIdAndUpdate(
      productId,
      {
        status: "rejected",
        rejectionReason: reason,
        rejectedAt: new Date(),
        rejectedBy: req.adminId
      },
      { new: true }
    ).populate("sellerId", "fullName email");

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    await AdminLog.create({
      adminId: req.adminId,
      action: "REJECT_PRODUCT",
      targetId: productId,
      targetType: "Product",
      changes: { status: "rejected", reason }
    });

    res.status(200).json({
      message: "Product rejected successfully",
      product
    });
  } catch (error) {
    res.status(500).json({
      message: "Error rejecting product",
      error: error.message
    });
  }
};

exports.deleteProductAdmin = async (req, res) => {
  try {
    const { productId } = req.params;
    const { reason } = req.body;

    const product = await Product.findByIdAndDelete(productId);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    await AdminLog.create({
      adminId: req.adminId,
      action: "DELETE_PRODUCT",
      targetId: productId,
      targetType: "Product",
      changes: { reason }
    });

    res.status(200).json({
      message: "Product deleted successfully",
      product
    });
  } catch (error) {
    res.status(500).json({
      message: "Error deleting product",
      error: error.message
    });
  }
};

exports.getProductStats = async (req, res) => {
  try {
    const total = await Product.countDocuments();
    const approved = await Product.countDocuments({ status: "approved" });
    const rejected = await Product.countDocuments({ status: "rejected" });
    const pending = await Product.countDocuments({ status: "pending" });

    res.status(200).json({
      total,
      approved,
      rejected,
      pending
    });
  } catch (error) {
    res.status(500).json({
      message: "Error fetching product stats",
      error: error.message
    });
  }
};
