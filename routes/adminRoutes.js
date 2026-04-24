const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const { adminAuth, checkPermission } = require("../middleware/adminMiddleware");
const adminController = require("../controllers/adminController");
const productAdminController = require("../controllers/productAdminController");

// Admin Authentication & Management
router.post(
  "/admin/create",
  authMiddleware,
  adminAuth,
  checkPermission("canManageAdmins"),
  adminController.createAdmin
);

router.get(
  "/admin/all",
  authMiddleware,
  adminAuth,
  checkPermission("canManageAdmins"),
  adminController.getAllAdmins
);

router.patch(
  "/admin/:adminId/permissions",
  authMiddleware,
  adminAuth,
  checkPermission("canManageAdmins"),
  adminController.updateAdminPermissions
);

// Dashboard
router.get(
  "/admin/dashboard/stats",
  authMiddleware,
  adminAuth,
  adminController.getDashboardStats
);

// User Management
router.get(
  "/admin/users",
  authMiddleware,
  adminAuth,
  checkPermission("canManageUsers"),
  adminController.getAllUsers
);

router.get(
  "/admin/users/:userId",
  authMiddleware,
  adminAuth,
  checkPermission("canManageUsers"),
  adminController.getUserById
);

router.patch(
  "/admin/users/:userId/block",
  authMiddleware,
  adminAuth,
  checkPermission("canManageUsers"),
  adminController.blockUnblockUser
);

router.delete(
  "/admin/users/:userId",
  authMiddleware,
  adminAuth,
  checkPermission("canManageUsers"),
  adminController.deleteUser
);

// Seller Management
router.get(
  "/admin/sellers",
  authMiddleware,
  adminAuth,
  checkPermission("canManageSellers"),
  adminController.getAllSellers
);

router.patch(
  "/admin/sellers/:sellerId/verify",
  authMiddleware,
  adminAuth,
  checkPermission("canManageSellers"),
  adminController.verifySellerProfile
);

// Product Management
router.get(
  "/admin/products",
  authMiddleware,
  adminAuth,
  checkPermission("canManageProducts"),
  productAdminController.getAllProductsForAdmin
);

router.get(
  "/admin/products/:productId",
  authMiddleware,
  adminAuth,
  checkPermission("canManageProducts"),
  productAdminController.getProductDetailsAdmin
);

router.patch(
  "/admin/products/:productId/approve",
  authMiddleware,
  adminAuth,
  checkPermission("canManageProducts"),
  productAdminController.approveProduct
);

router.patch(
  "/admin/products/:productId/reject",
  authMiddleware,
  adminAuth,
  checkPermission("canManageProducts"),
  productAdminController.rejectProduct
);

router.delete(
  "/admin/products/:productId",
  authMiddleware,
  adminAuth,
  checkPermission("canManageProducts"),
  productAdminController.deleteProductAdmin
);

router.get(
  "/admin/products/stats/overview",
  authMiddleware,
  adminAuth,
  checkPermission("canManageProducts"),
  productAdminController.getProductStats
);

// Activity Logs
router.get(
  "/admin/logs",
  authMiddleware,
  adminAuth,
  adminController.getActivityLogs
);

module.exports = router;
