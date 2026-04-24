const express = require("express");
const router = express.Router();
const productController = require("../controllers/productController");
const authMiddleware = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

router.get("/", productController.getPublicProducts);
router.post(
  "/",
  authMiddleware,
  upload.array("images", 4),
  productController.createProduct
);
router.get("/mine", authMiddleware, productController.getSellerProducts);

module.exports = router;