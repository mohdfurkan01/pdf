const Resume = require("../models/Resume");
const AIService = require("../services/aiService");
const { PDFDocument, StandardFonts, rgb } = require("pdf-lib");
const fs = require("fs");
const path = require("path");

exports.editResume = async (req, res) => {
  try {
    const { id } = req.params;
    const { prompt } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: "Edit prompt is required" });
    }

    const resume = await Resume.findById(id);
    if (!resume) {
      return res.status(404).json({ error: "Resume not found" });
    }

    // Call AI service
    const aiResponse = await AIService.generateText(
      prompt,
      resume.extractedText
    );

    // Add to edits history
    resume.edits.push({
      prompt: prompt,
      aiResponse: aiResponse,
    });
    resume.updatedAt = new Date();

    // Generate updated PDF - ADD TO SPECIFIC SECTION
    const updatedPDFPath = await this.addToSection(resume, aiResponse, prompt);
    resume.finalFilePath = updatedPDFPath;
    await resume.save();

    res.status(200).json({
      success: true,
      message: "Resume updated successfully",
      data: {
        id: resume._id,
        aiResponse: aiResponse,
        downloadUrl: `/api/download/${resume._id}`,
      },
    });
  } catch (error) {
    console.error("Edit error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to edit resume: " + error.message,
    });
  }
};

// NEW: Add text INSIDE specific section
exports.addToSection = async (resume, newText, prompt) => {
  try {
    // 1. Load original PDF
    const pdfBytes = fs.readFileSync(resume.filePath);
    const pdfDoc = await PDFDocument.load(pdfBytes);
    const pages = pdfDoc.getPages();
    const firstPage = pages[0];
    const { width, height } = firstPage.getSize();

    // 2. Determine WHERE to add based on prompt
    const sectionPosition = this.getSectionPosition(prompt, height);

    // 3. Add text INSIDE that section
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

    firstPage.drawText(newText, {
      x: 126, // Left margin was x:50
      y: sectionPosition.y,
      size: 10, //was 11
      font: font,
      color: rgb(0, 0, 0),
      lineHeight: 20, //was 14
      maxWidth: width - 100,
    });

    // 4. Save file
    const tempDir = path.join(__dirname, "../temp");
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }

    const outputPath = path.join(tempDir, `updated_${resume._id}.pdf`);
    const updatedPdfBytes = await pdfDoc.save();
    fs.writeFileSync(outputPath, updatedPdfBytes);

    return outputPath;
  } catch (error) {
    console.error("PDF generation error:", error);
    throw error;
  }
};

// NEW: Get exact position for each section
exports.getSectionPosition = (prompt, pageHeight) => {
  const promptLower = prompt.toLowerCase();

  if (
    promptLower.includes("education") ||
    promptLower.includes("degree") ||
    promptLower.includes("gpa")
  ) {
    // EDUCATION SECTION: Right below "EDUCATION" header
    return { x: 300, y: pageHeight - 500 }; //were x:50 and y:450
  } else if (
    promptLower.includes("experience") ||
    promptLower.includes("work") ||
    promptLower.includes("job")
  ) {
    // EXPERIENCE SECTION: Right below "EXPERIENCE" header
    return { x: 50, y: pageHeight - 550 };
  } else if (
    promptLower.includes("skill") ||
    promptLower.includes("technical")
  ) {
    // SKILLS SECTION: Right below "SKILLS" header
    return { x: 50, y: pageHeight - 350 };
  } else {
    // Default: Add at bottom
    return { x: 50, y: 100 };
  }
};
