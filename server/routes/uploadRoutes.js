const express = require("express");
const multer = require("multer");
const cloudinary = require("cloudinary").v2;
const { protect, adminOnly } = require("../middleware/authMiddleware");

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// POST /api/upload (Admin only)
router.post("/", protect, adminOnly, upload.single("image"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "No image file provided" });
  }

  const stream = cloudinary.uploader.upload_stream(
    { folder: "AbhiCart-products" },
    (error, result) => {
      if (error) return res.status(500).json({ message: error.message });
      res.status(200).json({ imageUrl: result.secure_url });
    }
  );

  stream.end(req.file.buffer);
});

module.exports = router;