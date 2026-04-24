const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");
const authRoutes = require("./routes/authroutes");
const roleRoutes = require("./routes/roleRoutes");
const productRoutes = require("./routes/productRoutes");
const adminRoutes = require("./routes/adminRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());   // ← parses JSON request body
app.use(express.urlencoded({ extended: true })); // For form data

// Connect MongoDB
connectDB();

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/auth", roleRoutes); // Role selection routes under /api/auth
app.use("/api/products", productRoutes);
app.use("/api/admin", adminRoutes);

// Normalize backend errors as JSON so Flutter can parse them consistently.
app.use((err, req, res, next) => {
  if (!err) {
    return next();
  }

  if (err.name === "MulterError") {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        message: "Image too large. Max size is 10MB per file.",
      });
    }

    if (err.code === "LIMIT_FILE_COUNT") {
      return res.status(400).json({
        message: "Too many images. You can upload up to 4 images.",
      });
    }

    return res.status(400).json({
      message: err.message || "File upload error.",
    });
  }

  return res.status(err.status || 500).json({
    message: err.message || "Internal server error",
  });
});

// Test route
app.get("/", (req, res) => {
  res.send("API Running");
});

// Start server
app.listen(process.env.PORT, () => {
  console.log("Server running on port " + process.env.PORT);
});