const User = require("../models/User");
const SellerProfile = require("../models/SellerProfile");

// Get user's current role
exports.getUserRole = async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const user = await User.findById(userId).select("role isSeller sellerProfile");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (!user.role) {
      return res.status(200).json({
        hasRole: false,
        role: null,
        message: "User has not selected a role yet"
      });
    }

    const response = {
      hasRole: true,
      role: user.role,
      isSeller: user.isSeller,
      sellerProfile: user.sellerProfile
    };

    return res.status(200).json(response);
  } catch (error) {
    console.error("Error fetching user role:", error);
    return res.status(500).json({
      message: "Error fetching user role",
      error: error.message
    });
  }
};

// Update user role (buyer/seller/both)
exports.updateUserRole = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { role } = req.body;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    // Validate role
    if (!["buyer", "seller", "both"].includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    const user = await User.findByIdAndUpdate(
      userId,
      {
        role: role,
        isSeller: role === "seller" || role === "both",
        updatedAt: new Date()
      },
      { new: true }
    ).select("_id fullName email role isSeller");

    return res.status(200).json({
      message: "Role updated successfully",
      user: user
    });
  } catch (error) {
    console.error("Error updating user role:", error);
    return res.status(500).json({
      message: "Error updating user role",
      error: error.message
    });
  }
};

// Create seller profile
exports.createSellerProfile = async (req, res) => {
  try {
    const userId = req.user?.id;
    const {
      storeName,
      storeDescription,
      storeCategory,
      storePhone,
      storeAddress,
      city,
      state,
      postalCode,
      country,
      estimatedDeliveryDays,
      returnPolicy
    } = req.body;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    // Validate required fields
    if (!storeName || !storeCategory || !storePhone || !storeAddress || !city || !country) {
      return res.status(400).json({
        message: "Missing required fields: storeName, storeCategory, storePhone, storeAddress, city, country"
      });
    }

    // Check if seller profile already exists
    const existingProfile = await SellerProfile.findOne({ userId });
    if (existingProfile) {
      return res.status(400).json({
        message: "Seller profile already exists for this user"
      });
    }

    // Create seller profile
    const sellerProfile = new SellerProfile({
      userId,
      storeName,
      storeDescription: storeDescription || "",
      storeCategory,
      storePhone,
      storeAddress,
      city,
      state: state || "",
      postalCode: postalCode || "",
      country,
      returnPolicy: returnPolicy || "",
      estimatedDeliveryDays: parseInt(estimatedDeliveryDays) || 5,
      approvalStatus: "pending"
    });

    const savedProfile = await sellerProfile.save();

    // Update user document with seller profile reference
    await User.findByIdAndUpdate(
      userId,
      {
        isSeller: true,
        sellerProfile: savedProfile._id,
        role: "seller",
        updatedAt: new Date()
      },
      { new: true }
    );

    return res.status(201).json({
      message: "Seller profile created successfully",
      sellerProfile: savedProfile
    });
  } catch (error) {
    console.error("Error creating seller profile:", error);
    return res.status(500).json({
      message: "Error creating seller profile",
      error: error.message
    });
  }
};

// Get seller profile details
exports.getSellerProfile = async (req, res) => {
  try {
    const userId = req.params.sellerId || req.user?.id;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const sellerProfile = await SellerProfile.findOne({
      userId: userId
    }).populate("userId", "fullName email");

    if (!sellerProfile) {
      return res.status(404).json({
        message: "Seller profile not found"
      });
    }

    return res.status(200).json({
      sellerProfile: sellerProfile
    });
  } catch (error) {
    console.error("Error fetching seller profile:", error);
    return res.status(500).json({
      message: "Error fetching seller profile",
      error: error.message
    });
  }
};

// Update seller profile
exports.updateSellerProfile = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { sellerId } = req.params;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    // Verify ownership
    const sellerProfile = await SellerProfile.findById(sellerId);
    if (!sellerProfile || sellerProfile.userId.toString() !== userId) {
      return res.status(403).json({
        message: "Unauthorized: You can only update your own store"
      });
    }

    // Update fields (except userId, approvalStatus)
    const updateData = {
      ...req.body,
      updatedAt: new Date()
    };

    delete updateData.userId;
    delete updateData.approvalStatus;
    delete updateData._id;

    const updatedProfile = await SellerProfile.findByIdAndUpdate(
      sellerId,
      updateData,
      { new: true, runValidators: true }
    );

    return res.status(200).json({
      message: "Seller profile updated successfully",
      sellerProfile: updatedProfile
    });
  } catch (error) {
    console.error("Error updating seller profile:", error);
    return res.status(500).json({
      message: "Error updating seller profile",
      error: error.message
    });
  }
};
