// backend/routes/api.js
const express = require("express");
const multer = require("multer");
const router = express.Router();

// Controllers
const uploadController = require("../controllers/uploadController");
const editController = require("../controllers/editController");
const downloadController = require("../controllers/downloadController");

// Configure multer for file upload
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      cb(new Error("Only PDF files are allowed"), false);
    }
  },
});

// Routes
router.post("/upload", upload.single("resume"), uploadController.uploadResume);
router.post("/edit/:id", editController.editResume);
router.get("/download/:id", downloadController.downloadResume);

module.exports = router;
