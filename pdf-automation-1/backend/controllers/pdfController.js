const pdfParserService = require("../services/pdfParserService");
const pdfEditorService = require("../services/pdfEditorService");
const fs = require("fs").promises;
const path = require("path");

class PDFController {
  /**
   * Upload PDF file
   */
  async uploadPDF(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      res.json({
        success: true,
        message: "File uploaded successfully",
        file: {
          filename: req.file.filename,
          path: req.file.path,
          size: req.file.size,
        },
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Parse PDF and extract structure
   */
  async parsePDF(req, res) {
    try {
      const { filename } = req.body;
      const pdfPath = path.join("./uploads", filename);

      // Extract text
      const textData = await pdfParserService.extractText(pdfPath);

      // Parse structure
      const structure = pdfParserService.parseResumeStructure(textData.text);

      // Get PDF info
      const pdfInfo = await pdfParserService.getPDFInfo(pdfPath);

      // Extract specific sections
      const experienceSection = pdfParserService.findSection(
        structure,
        "experience"
      );
      const skillsSection = pdfParserService.findSection(structure, "skills");
      const certSection = pdfParserService.findSection(
        structure,
        "certification"
      );

      const experiences = experienceSection
        ? pdfParserService.extractExperienceEntries(experienceSection.data)
        : [];

      const skills = skillsSection
        ? pdfParserService.extractSkills(skillsSection.data)
        : [];

      res.json({
        success: true,
        data: {
          pdfInfo,
          structure: {
            sections: Object.keys(structure.sections).filter(
              (key) => structure.sections[key].length > 0
            ),
            totalLines: structure.totalLines,
          },
          content: {
            experiences: experiences.slice(0, 3), // First 3 experiences
            skills: skills.slice(0, 10), // First 10 skills
            hasCertifications: !!certSection,
          },
          rawText: textData.text.substring(0, 500) + "...", // Preview
        },
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Edit PDF with new content
   */
  async editPDF(req, res) {
    try {
      const { filename, edits } = req.body;
      const pdfPath = path.join("./uploads", filename);

      // Validate edits structure
      if (!edits) {
        return res.status(400).json({ error: "No edits provided" });
      }

      // Perform the edit
      const result = await pdfEditorService.editResume(pdfPath, edits);

      res.json({
        success: true,
        message: "PDF edited successfully",
        outputFile: path.basename(result.outputPath),
        sectionsModified: Object.keys(edits),
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Download edited PDF
   */
  async downloadPDF(req, res) {
    try {
      const { filename } = req.params;
      const filePath = path.join("./outputs", filename);

      // Check if file exists
      await fs.access(filePath);

      res.download(filePath, filename, (err) => {
        if (err) {
          res.status(500).json({ error: "Error downloading file" });
        }
      });
    } catch (error) {
      res.status(404).json({ error: "File not found" });
    }
  }
}

module.exports = new PDFController();
