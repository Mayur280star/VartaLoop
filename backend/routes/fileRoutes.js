const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const router = express.Router();

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Allowed file types
const allowedTypes = ["image/", "video/", "audio/"];

// Multer storage config
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    // Remove spaces & add timestamp
    const safeName = file.originalname.replace(/\s+/g, "_");
    cb(null, `${Date.now()}-${safeName}`);
  },
});

// File filter for allowed types
const fileFilter = (req, file, cb) => {
  if (allowedTypes.some((type) => file.mimetype.startsWith(type))) {
    cb(null, true);
  } else {
    cb(new Error("Invalid file type. Only images, audio, and video are allowed."));
  }
};

// Multer instance with file size limit (5MB)
const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

// ---------- Single File Upload ----------
router.post("/upload", upload.single("file"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, msg: "No file uploaded" });
  }

  const fileUrl = `/uploads/${req.file.filename}`;
  return res.status(200).json({
    success: true,
    msg: "File uploaded successfully",
    url: fileUrl,
    filename: req.file.filename,
    type: req.file.mimetype,
    size: req.file.size,
  });
});

// ---------- Multiple Files Upload (optional) ----------
router.post("/uploads", upload.array("files", 5), (req, res) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ success: false, msg: "No files uploaded" });
  }

  const files = req.files.map((f) => ({
    url: `/uploads/${f.filename}`,
    filename: f.filename,
    type: f.mimetype,
    size: f.size,
  }));

  return res.status(200).json({
    success: true,
    msg: "Files uploaded successfully",
    files,
  });
});

// ---------- Error Handling ----------
router.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ success: false, msg: `Multer Error: ${err.message}` });
  } else if (err) {
    return res.status(400).json({ success: false, msg: err.message });
  }
  next();
});

module.exports = router;
