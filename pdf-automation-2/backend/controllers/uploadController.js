const Resume = require("../models/Resume");
const path = require("path");
const fs = require("fs");

exports.uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    // Save file
    const uploadDir = path.join(__dirname, "../uploads");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const filename = `${Date.now()}_${req.file.originalname}`;
    const filePath = path.join(uploadDir, filename);
    fs.writeFileSync(filePath, req.file.buffer);

    const extractedText = `Resume: ${req.file.originalname}\nUploaded successfully`;

    const resume = new Resume({
      originalFilename: req.file.originalname,
      filePath: filePath,
      extractedText: extractedText,
      analysisData: {
        layout: "simple",
        pageCount: 1,
      },
    });

    await resume.save();

    res.status(200).json({
      success: true,
      message: "Resume uploaded successfully",
      data: {
        id: resume._id,
        filename: resume.originalFilename,
        layout: "simple",
        textPreview: "PDF uploaded and ready for editing",
        pageCount: 1,
      },
    });
  } catch (error) {
    console.error("Upload error:", error.message);
    res.status(500).json({
      success: false,
      error: "Upload failed. Try again.",
    });
  }
};
