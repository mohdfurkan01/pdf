const Resume = require("../models/Resume");
const fs = require("fs");
const path = require("path");

exports.downloadResume = async (req, res) => {
  try {
    const { id } = req.params;

    const resume = await Resume.findById(id);
    if (!resume || !resume.finalFilePath) {
      return res.status(404).json({ error: "File not found" });
    }
    // Check if file exists
    if (!fs.existsSync(resume.finalFilePath)) {
      return res.status(404).json({ error: "File has been deleted" });
    }

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="updated_${resume.originalFilename}"`
    );

    // Stream the file
    const fileStream = fs.createReadStream(resume.finalFilePath); // reads chunk by chunk
    fileStream.pipe(res);
  } catch (error) {
    console.error("Download error:", error);
    res.status(500).json({ error: "Failed to download file" });
  }
};
