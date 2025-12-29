// services/pdfEditor.service.js
const { PDFDocument, rgb, StandardFonts } = require("pdf-lib");
const fs = require("fs").promises;
const puppeteer = require("puppeteer");
const pdfParserService = require("./pdfParserService");

class PDFEditorService {
  /**
   * Main function to edit PDF resume
   * This is the primary entry point
   */
  async editResume(pdfPath, edits) {
    try {
      // Step 1: Parse the PDF
      console.log("📄 Parsing PDF...");
      const textData = await pdfParserService.extractText(pdfPath);
      const structure = pdfParserService.parseResumeStructure(textData.text);
      const pdfInfo = await pdfParserService.getPDFInfo(pdfPath);

      console.log("📊 Found sections:", Object.keys(structure.sections));

      // Step 2: Apply edits to text
      console.log("✏️  Applying edits...");
      const modifiedText = await this.applyEdits(structure, edits);

      // Step 3: Generate new PDF with preserved layout
      console.log("🎨 Generating new PDF...");
      const outputPath = await this.generatePDFWithLayout(
        pdfPath,
        modifiedText,
        pdfInfo
      );

      return {
        success: true,
        outputPath,
        originalInfo: pdfInfo,
        sectionsFound: Object.keys(structure.sections),
      };
    } catch (error) {
      throw new Error(`Edit failed: ${error.message}`);
    }
  }

  /**
   * Apply edits to the resume structure
   */
  async applyEdits(structure, edits) {
    let modifiedLines = [...structure.lines];

    // Add new experience
    if (edits.newExperience) {
      modifiedLines = this.addExperience(
        modifiedLines,
        structure,
        edits.newExperience
      );
    }

    // Modify skill
    if (edits.modifySkill) {
      modifiedLines = this.modifySkill(
        modifiedLines,
        structure,
        edits.modifySkill
      );
    }

    // Add certification
    if (edits.newCertification) {
      modifiedLines = this.addCertification(
        modifiedLines,
        structure,
        edits.newCertification
      );
    }

    return modifiedLines.join("\n");
  }

  /**
   * Add new experience entry
   */
  addExperience(lines, structure, newExperience) {
    const experienceSection = pdfParserService.findSection(
      structure,
      "experience"
    );

    if (!experienceSection) {
      console.warn("⚠️  Experience section not found, adding at end");
      lines.push("", "EXPERIENCE", ...newExperience.lines);
      return lines;
    }

    // Insert after the experience header
    const insertIndex = experienceSection.data.startLine + 1;

    // Format the new experience entry
    const formattedEntry = [
      "", // Empty line for spacing
      newExperience.company,
      newExperience.position,
      newExperience.duration,
      ...newExperience.responsibilities,
    ];

    lines.splice(insertIndex, 0, ...formattedEntry);
    return lines;
  }

  /**
   * Modify an existing skill
   */
  modifySkill(lines, structure, skillEdit) {
    const skillsSection = pdfParserService.findSection(structure, "skills");

    if (!skillsSection) {
      console.warn("⚠️  Skills section not found");
      return lines;
    }

    const { startLine, endLine } = skillsSection.data;

    // Find and replace the skill
    for (let i = startLine; i <= endLine && i < lines.length; i++) {
      if (lines[i].toLowerCase().includes(skillEdit.oldSkill.toLowerCase())) {
        lines[i] = lines[i].replace(
          new RegExp(skillEdit.oldSkill, "gi"),
          skillEdit.newSkill
        );
        console.log(`✅ Modified skill at line ${i}`);
        break;
      }
    }

    return lines;
  }

  /**
   * Add new certification
   */
  addCertification(lines, structure, certification) {
    let certSection = pdfParserService.findSection(structure, "certification");

    if (!certSection) {
      // Create certifications section if it doesn't exist
      const educationSection = pdfParserService.findSection(
        structure,
        "education"
      );
      const insertIndex = educationSection
        ? educationSection.data.endLine + 1
        : lines.length;

      lines.splice(insertIndex, 0, "", "CERTIFICATIONS", certification);
      return lines;
    }

    // Add to existing certifications section
    const insertIndex = certSection.data.startLine + 1;
    lines.splice(insertIndex, 0, certification);

    return lines;
  }

  /**
   * Generate PDF with preserved layout
   * This is the CRITICAL function for layout preservation
   */
  async generatePDFWithLayout(originalPdfPath, modifiedText, pdfInfo) {
    // Load original PDF
    const originalBytes = await fs.readFile(originalPdfPath);
    const pdfDoc = await PDFDocument.load(originalBytes);

    // Create a new PDF with same page sizes
    const newPdfDoc = await PDFDocument.create();
    const font = await newPdfDoc.embedFont(StandardFonts.Helvetica);

    // Copy pages and modify text
    const pages = pdfDoc.getPages();
    const textLines = modifiedText.split("\n");

    for (let i = 0; i < pages.length; i++) {
      const originalPage = pages[i];
      const { width, height } = originalPage.getSize();

      // Create new page with same dimensions
      const newPage = newPdfDoc.addPage([width, height]);

      // Calculate text layout
      const fontSize = 11;
      const lineHeight = fontSize * 1.2;
      let yPosition = height - 50; // Start from top with margin
      const xMargin = 50;
      const linesPerPage = Math.floor((height - 100) / lineHeight);

      // Determine which lines go on this page
      const startLine = i * linesPerPage;
      const endLine = Math.min(startLine + linesPerPage, textLines.length);
      const pageLines = textLines.slice(startLine, endLine);

      // Draw text on page
      pageLines.forEach((line, index) => {
        if (yPosition > 50) {
          // Keep bottom margin
          newPage.drawText(line, {
            x: xMargin,
            y: yPosition,
            size: fontSize,
            font: font,
            color: rgb(0, 0, 0),
            maxWidth: width - 2 * xMargin,
          });
          yPosition -= lineHeight;
        }
      });
    }

    // Save the new PDF
    const pdfBytes = await newPdfDoc.save();
    const outputPath = `./outputs/edited_${Date.now()}.pdf`;
    await fs.writeFile(outputPath, pdfBytes);

    return outputPath;
  }

  /**
   * Alternative method: HTML-based approach (Better for complex layouts)
   */
  async generatePDFViaHTML(modifiedText, originalPdfPath) {
    // This method converts to HTML first, then to PDF
    // It preserves layout better for complex designs

    const htmlContent = this.convertTextToHTML(modifiedText);
    const browser = await puppeteer.launch({
      headless: "new",
      args: ["--no-sandbox"],
    });

    const page = await browser.newPage();
    await page.setContent(htmlContent);

    const outputPath = `./outputs/edited_via_html_${Date.now()}.pdf`;
    await page.pdf({
      path: outputPath,
      format: "A4",
      printBackground: true,
      margin: {
        top: "20px",
        right: "20px",
        bottom: "20px",
        left: "20px",
      },
    });

    await browser.close();
    return outputPath;
  }

  /**
   * Convert text to styled HTML
   */
  convertTextToHTML(text) {
    const lines = text.split("\n");
    let html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body {
            font-family: Arial, sans-serif;
            font-size: 11pt;
            line-height: 1.4;
            margin: 0;
            padding: 20px;
          }
          .section-header {
            font-weight: bold;
            font-size: 13pt;
            margin-top: 15px;
            margin-bottom: 8px;
            text-transform: uppercase;
            border-bottom: 2px solid #333;
          }
          .entry {
            margin-bottom: 10px;
          }
          .company {
            font-weight: bold;
            font-size: 11pt;
          }
          .position {
            font-style: italic;
          }
        </style>
      </head>
      <body>
    `;

    lines.forEach((line) => {
      const trimmed = line.trim();

      // Detect section headers (all caps or specific keywords)
      if (this.isSectionHeader(trimmed)) {
        html += `<div class="section-header">${trimmed}</div>`;
      } else if (trimmed) {
        html += `<p>${trimmed}</p>`;
      } else {
        html += "<br>";
      }
    });

    html += "</body></html>";
    return html;
  }

  /**
   * Check if line is a section header
   */
  isSectionHeader(line) {
    const headerKeywords = [
      "EXPERIENCE",
      "EDUCATION",
      "SKILLS",
      "CERTIFICATIONS",
      "PROJECTS",
    ];
    return headerKeywords.some((keyword) =>
      line.toUpperCase().includes(keyword)
    );
  }
}

module.exports = new PDFEditorService();
