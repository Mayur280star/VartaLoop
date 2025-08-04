const path = require("path");

exports.uploadFile = (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded" });
  }

  const fileUrl = `/uploads/${req.file.filename}`;
  return res.status(200).json({
    message: "File uploaded successfully",
    fileUrl,
    filename: req.file.filename,
    mimeType: req.file.mimetype,
    size: req.file.size,
  });
};
