const Admin = require("../models/Admin");

exports.adminAuth = async (req, res, next) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized - No user ID" });
    }

    const admin = await Admin.findOne({ userId, isActive: true });

    if (!admin) {
      return res.status(403).json({ message: "Forbidden - Admin access required" });
    }

    req.admin = admin;
    req.adminId = admin._id;
    next();
  } catch (error) {
    return res.status(500).json({
      message: "Admin auth error",
      error: error.message
    });
  }
};

exports.checkPermission = (requiredPermission) => {
  return (req, res, next) => {
    if (!req.admin) {
      return res.status(403).json({ message: "Admin not authenticated" });
    }

    const permissions = req.admin.permissions;

    if (req.admin.role === "super-admin") {
      return next();
    }

    if (!permissions[requiredPermission]) {
      return res.status(403).json({
        message: `Forbidden - ${requiredPermission} permission required`
      });
    }

    next();
  };
};
