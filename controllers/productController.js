const Product = require("../models/Product");
const SellerProfile = require("../models/SellerProfile");
const cloudinary = require("../config/cloudinary");
const { PassThrough } = require("stream");

const toNumber = (value, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const parseMaybeJson = (value, fallback) => {
  if (value === undefined || value === null || value === "") {
    return fallback;
  }

  if (typeof value !== "string") {
    return value;
  }

  try {
    return JSON.parse(value);
  } catch (_) {
    return value;
  }
};

const parseArrayField = (value) => {
  const parsed = parseMaybeJson(value, []);

  if (Array.isArray(parsed)) {
    return parsed.map((item) => String(item).trim()).filter(Boolean);
  }

  if (typeof parsed === "string" && parsed.trim()) {
    return parsed.split(",").map((item) => item.trim()).filter(Boolean);
  }

  return [];
};

const parseBooleanField = (value, fallback = false) => {
  if (typeof value === "boolean") {
    return value;
  }

  if (typeof value === "string") {
    const normalized = value.toLowerCase().trim();
    if (["true", "1", "yes", "on"].includes(normalized)) {
      return true;
    }
    if (["false", "0", "no", "off"].includes(normalized)) {
      return false;
    }
  }

  return fallback;
};

const uploadBufferToCloudinary = (file, folder) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }
        resolve(result);
      }
    );

    const bufferStream = new PassThrough();
    bufferStream.end(file.buffer);
    bufferStream.pipe(uploadStream);
  });
};

exports.createProduct = async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const sellerProfile = await SellerProfile.findOne({ userId });
    if (!sellerProfile) {
      return res.status(400).json({
        message: "Seller profile not found. Complete store setup first.",
      });
    }

    const {
      collection,
      category,
      ageGroup,
      title,
      brand,
      description,
      highlights,
      sizes,
      colors,
      fabric,
      pattern,
      fit,
      neckline,
      sleeve,
      occasion,
      season,
      mrp,
      sellingPrice,
      stockQuantity,
      weightGrams,
      dispatchDays,
      washCare,
      packageContains,
      countryOfOrigin,
      hsnCode,
      sku,
      codAvailable,
      returnable,
      imageUrls,
    } = req.body;

    const uploadedFiles = req.files || [];

    const normalizedCollection = String(collection || "").toLowerCase().trim();
    if (!normalizedCollection || !["women", "kids"].includes(normalizedCollection)) {
      return res.status(400).json({ message: "collection must be women or kids" });
    }

    if (!category || !title || !brand || !description || !fabric || !sku) {
      return res.status(400).json({
        message: "Missing required fields: category, title, brand, description, fabric, sku",
      });
    }

    const normalizedSizes = parseArrayField(sizes);
    const normalizedColors = parseArrayField(colors);
    const normalizedHighlights = parseArrayField(highlights);

    if (normalizedSizes.length === 0) {
      return res.status(400).json({ message: "At least one size is required" });
    }

    if (normalizedColors.length === 0) {
      return res.status(400).json({ message: "At least one color is required" });
    }

    if (uploadedFiles.length === 0) {
      return res.status(400).json({ message: "At least one product image is required" });
    }

    const cloudinaryResults = await Promise.all(
      uploadedFiles.map((file) => uploadBufferToCloudinary(file, "mindlabz/products"))
    );

    const uploadedImageUrls = cloudinaryResults
      .map((result) => result?.secure_url)
      .filter(Boolean);

    const normalizedProduct = new Product({
      sellerId: userId,
      sellerProfileId: sellerProfile._id,
      collection: normalizedCollection,
      category,
      ageGroup: ageGroup || null,
      title,
      brand,
      description,
      highlights: normalizedHighlights,
      sizes: normalizedSizes,
      colors: normalizedColors,
      fabric,
      pattern: pattern || "",
      fit: fit || "",
      neckline: neckline || "",
      sleeve: sleeve || "",
      occasion: occasion || "",
      season: season || "",
      mrp: toNumber(mrp),
      sellingPrice: toNumber(sellingPrice),
      stockQuantity: toNumber(stockQuantity),
      weightGrams: toNumber(weightGrams, 0),
      dispatchDays: toNumber(dispatchDays, 2),
      washCare: washCare || "",
      packageContains: packageContains || "",
      countryOfOrigin: countryOfOrigin || "",
      hsnCode: hsnCode || "",
      sku: String(sku).trim(),
      codAvailable: parseBooleanField(codAvailable, true),
      returnable: parseBooleanField(returnable, true),
      imageUrls: uploadedImageUrls,
      status: "pending",
      updatedAt: new Date(),
    });

    if (normalizedProduct.sellingPrice > normalizedProduct.mrp) {
      return res.status(400).json({
        message: "sellingPrice cannot be greater than mrp",
      });
    }

    const saved = await normalizedProduct.save();

    await SellerProfile.findByIdAndUpdate(sellerProfile._id, {
      $inc: { totalProducts: 1 },
      updatedAt: new Date(),
    });

    return res.status(201).json({
      message: "Product created successfully",
      product: saved,
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({
        message: "SKU already exists for this seller",
      });
    }

    return res.status(500).json({
      message: "Error creating product",
      error: error.message,
    });
  }
};

exports.getSellerProducts = async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const products = await Product.find({ sellerId: userId }).sort({ createdAt: -1 });
    return res.status(200).json({ products });
  } catch (error) {
    return res.status(500).json({
      message: "Error fetching seller products",
      error: error.message,
    });
  }
};

exports.getPublicProducts = async (req, res) => {
  try {
    const normalizedCollection = String(req.query.collection || "")
      .toLowerCase()
      .trim();
    const parsedLimit = Number(req.query.limit);
    const limit = Number.isFinite(parsedLimit)
      ? Math.max(1, Math.min(100, parsedLimit))
      : 40;

    const query = {
      status: { $ne: "rejected" },
    };

    if (["women", "kids"].includes(normalizedCollection)) {
      query.collection = normalizedCollection;
    }

    const products = await Product.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return res.status(200).json({ products });
  } catch (error) {
    return res.status(500).json({
      message: "Error fetching public products",
      error: error.message,
    });
  }
};