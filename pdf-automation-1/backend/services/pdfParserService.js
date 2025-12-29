// services/pdfParser.service.js
const fs = require("fs").promises;
const pdfParse = require("pdf-parse");
const { PDFDocument } = require("pdf-lib");

class PDFParserService {
  /**
   * Extract text content from PDF
   * This gives us the raw text to identify sections
   */
  async extractText(pdfPath) {
    try {
      const dataBuffer = await fs.readFile(pdfPath);
      const data = await pdfParse(dataBuffer);

      return {
        text: data.text,
        numPages: data.numpages,
        info: data.info,
        metadata: data.metadata,
      };
    } catch (error) {
      throw new Error(`Failed to extract text: ${error.message}`);
    }
  }

  /**
   * Parse resume structure and identify sections
   * This is the KEY function - it finds where sections are
   */
  parseResumeStructure(text) {
    const sections = {
      experience: [],
      skills: [],
      education: [],
      certifications: [],
      projects: [],
      other: [],
    };

    // Common section headers (case-insensitive)
    const sectionPatterns = {
      experience:
        /(?:work\s+)?experience|employment\s+history|professional\s+experience/i,
      skills: /skills|technical\s+skills|core\s+competencies|expertise/i,
      education: /education|academic\s+background|qualifications/i,
      certifications: /certifications?|certificates?|licenses?/i,
      projects: /projects?|portfolio/i,
    };

    const lines = text.split("\n").filter((line) => line.trim());
    let currentSection = "other";
    let sectionStartIndex = 0;

    lines.forEach((line, index) => {
      // Check if this line is a section header
      for (const [section, pattern] of Object.entries(sectionPatterns)) {
        if (pattern.test(line.trim())) {
          // Save previous section content
          if (currentSection && sectionStartIndex < index) {
            sections[currentSection].push({
              startLine: sectionStartIndex,
              endLine: index - 1,
              content: lines.slice(sectionStartIndex, index).join("\n"),
            });
          }
          currentSection = section;
          sectionStartIndex = index;
          break;
        }
      }
    });

    // Add the last section
    if (currentSection && sectionStartIndex < lines.length) {
      sections[currentSection].push({
        startLine: sectionStartIndex,
        endLine: lines.length - 1,
        content: lines.slice(sectionStartIndex).join("\n"),
      });
    }

    return {
      sections,
      lines,
      totalLines: lines.length,
    };
  }

  /**
   * Get PDF metadata and structure info
   */
  async getPDFInfo(pdfPath) {
    try {
      const dataBuffer = await fs.readFile(pdfPath);
      const pdfDoc = await PDFDocument.load(dataBuffer);

      const pages = pdfDoc.getPages();
      const pageInfo = pages.map((page, index) => ({
        pageNumber: index + 1,
        width: page.getWidth(),
        height: page.getHeight(),
        rotation: page.getRotation().angle,
      }));

      return {
        pageCount: pages.length,
        pages: pageInfo,
        author: pdfDoc.getAuthor() || "Unknown",
        creator: pdfDoc.getCreator() || "Unknown",
        title: pdfDoc.getTitle() || "Untitled",
      };
    } catch (error) {
      throw new Error(`Failed to get PDF info: ${error.message}`);
    }
  }

  /**
   * Find specific section by name
   */
  findSection(parsedStructure, sectionName) {
    const normalizedName = sectionName.toLowerCase();

    for (const [key, value] of Object.entries(parsedStructure.sections)) {
      if (key.toLowerCase().includes(normalizedName) && value.length > 0) {
        return {
          sectionName: key,
          data: value[0], // Return first occurrence
        };
      }
    }

    return null;
  }

  /**
   * Extract experience entries
   */
  extractExperienceEntries(experienceSection) {
    if (!experienceSection) return [];

    const content = experienceSection.content;
    const entries = [];

    // Pattern to match job entries (company, position, dates)
    const entryPattern = /([A-Z][^\n]{10,80})\n([^\n]{5,80})\n([^\n]{5,30})/g;

    let match;
    while ((match = entryPattern.exec(content)) !== null) {
      entries.push({
        company: match[1].trim(),
        position: match[2].trim(),
        duration: match[3].trim(),
        fullText: match[0],
      });
    }

    return entries;
  }

  /**
   * Extract skills list
   */
  extractSkills(skillsSection) {
    if (!skillsSection) return [];

    const content = skillsSection.content;
    const skills = [];

    // Skills are usually comma-separated or bullet points
    const lines = content.split("\n");

    lines.forEach((line) => {
      const trimmed = line.trim();
      if (trimmed && !this.isSectionHeader(trimmed)) {
        // Split by common separators
        const splitSkills = trimmed
          .split(/[,•|]/)
          .map((s) => s.trim())
          .filter((s) => s);
        skills.push(...splitSkills);
      }
    });

    return skills;
  }

  /**
   * Check if a line is likely a section header
   */
  isSectionHeader(line) {
    const headerPatterns = [
      /^(experience|skills|education|certifications?|projects?)/i,
      /^[A-Z\s]{5,30}$/, // All caps short lines
    ];

    return headerPatterns.some((pattern) => pattern.test(line));
  }
}

module.exports = new PDFParserService();
