// routes/pdf.routes.js
const express = require("express");
const multer = require("multer");
const path = require("path");
const pdfController = require("../controllers/pdfController");

const router = express.Router();
// Configure multer
const storage = multer.diskStorage({
  destination: "./uploads/",
  filename: (req, file, cb) => {
    cb(null, `resume-${Date.now()}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (path.extname(file.originalname).toLowerCase() === ".pdf") {
      cb(null, true);
    } else {
      cb(new Error("Only PDF files allowed"));
    }
  },
});

// Routes
router.post("/upload", upload.single("pdf"), pdfController.uploadPDF);
router.post("/parse", pdfController.parsePDF);
router.post("/edit", pdfController.editPDF);
router.get("/download/:filename", pdfController.downloadPDF);

module.exports = router;
