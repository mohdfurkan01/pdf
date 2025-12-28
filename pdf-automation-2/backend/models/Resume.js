// backend/models/Resume.js - FIXED
const mongoose = require("mongoose");

const resumeSchema = new mongoose.Schema({
  originalFilename: {
    type: String,
  },
  filePath: {
    type: String,
  },
  extractedText: {
    type: String,
    default: "PDF content extracted", // Default value add kiya h
  },
  analysisData: {
    type: Object,
    default: {},
  },
  edits: [
    {
      prompt: String,
      aiResponse: String,
      timestamp: {
        type: Date,
        default: Date.now,
      },
    },
  ],
  finalFilePath: String,
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// ✅ ADD: Middleware to set defaults before save
resumeSchema.pre("save", function (next) {
  if (!this.originalFilename) {
    this.originalFilename = "resume.pdf";
  }
  if (!this.filePath) {
    this.filePath = "/uploads/default.pdf";
  }
  if (!this.extractedText) {
    this.extractedText = "PDF content ready for editing";
  }
  next();
});

//const pdfResume = mongoose.model("resume", resumeSchema);
//module.exports = pdfResume;

module.exports = mongoose.model("Resume", resumeSchema);
