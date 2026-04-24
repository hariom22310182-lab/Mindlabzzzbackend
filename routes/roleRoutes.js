
const express = require("express");
const router = express.Router();
const roleController = require("../controllers/roleController");
const authMiddleware = require("../middleware/authMiddleware");

// Get user's current role
router.get("/user/role", authMiddleware, roleController.getUserRole);

// Update user role (buyer/seller)
router.put("/user/role", authMiddleware, roleController.updateUserRole);

// Create seller profile
router.post(
  "/seller/create-store",
  authMiddleware,
  roleController.createSellerProfile
);

// Get seller profile (by user ID from token or by specific seller ID)
router.get("/seller/store", authMiddleware, roleController.getSellerProfile);
router.get("/seller/store/:sellerId", roleController.getSellerProfile);

// Update seller profile
router.put("/seller/store/:sellerId", authMiddleware, roleController.updateSellerProfile);

module.exports = router;
