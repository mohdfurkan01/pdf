// server.js - Complete working backend in ONE file
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const fs = require("fs").promises;

const PDFParser = require("pdf2json");
//const pdfParse = require("pdf-parse");
//const pdf = require("pdf-parse");
//const pdf = require("pdf-parse/lib/pdf-parse");
//const pdfParse = require("pdf-parse");

const { PDFDocument, rgb, StandardFonts } = require("pdf-lib");

require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Ensure directories exist
const ensureDirectories = async () => {
  const dirs = ["./uploads", "./outputs"];
  for (const dir of dirs) {
    try {
      await fs.access(dir);
    } catch {
      await fs.mkdir(dir, { recursive: true });
      console.log(`✅ Created directory: ${dir}`);
    }
  }
};

// Configure Multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "./uploads/");
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, "resume-" + uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (path.extname(file.originalname).toLowerCase() === ".pdf") {
      cb(null, true);
    } else {
      cb(new Error("Only PDF files allowed!"));
    }
  },
  limits: { fileSize: 10 * 1024 * 1024 },
});

// ==========================================
// HELPER FUNCTIONS
// ==========================================

/**
 * Extract text from PDF
 
async function extractText(pdfPath) {
  try {
    const dataBuffer = await fs.readFile(pdfPath);
    //const data = await pdfParse(dataBuffer);
    const data = await pdf(dataBuffer);

    return {
      text: data.text,
      numPages: data.numpages,
      info: data.info,
    };
  } catch (error) {
    console.error("Error extracting text:", error);
    throw new Error(`Failed to extract text: ${error.message}`);
  }
}
*/
async function extractText(pdfPath) {
  return new Promise((resolve, reject) => {
    const pdfParser = new PDFParser();

    pdfParser.on("pdfParser_dataError", (errData) => {
      reject(new Error(errData.parserError));
    });

    pdfParser.on("pdfParser_dataReady", (pdfData) => {
      const text = pdfParser.getRawTextContent();
      resolve({
        text: text,
        numPages: pdfData.Pages?.length || 1,
        info: pdfData.Meta || {},
      });
    });

    pdfParser.loadPDF(pdfPath);
  });
}

/**
 * Parse resume structure
 */
function parseResumeStructure(text) {
  const sections = {
    experience: [],
    skills: [],
    education: [],
    certifications: [],
    other: [],
  };

  const sectionPatterns = {
    experience:
      /(?:work\s+)?experience|employment\s+history|professional\s+experience/i,
    skills: /skills|technical\s+skills|core\s+competencies|expertise/i,
    education: /education|academic\s+background|qualifications/i,
    certifications: /certifications?|certificates?|licenses?/i,
  };

  const lines = text.split("\n").filter((line) => line.trim());
  let currentSection = "other";
  let sectionStartIndex = 0;

  lines.forEach((line, index) => {
    for (const [section, pattern] of Object.entries(sectionPatterns)) {
      if (pattern.test(line.trim())) {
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
 * Find specific section
 */
function findSection(parsedStructure, sectionName) {
  const normalizedName = sectionName.toLowerCase();

  for (const [key, value] of Object.entries(parsedStructure.sections)) {
    if (key.toLowerCase().includes(normalizedName) && value.length > 0) {
      return {
        sectionName: key,
        data: value[0],
      };
    }
  }

  return null;
}

/**
 * Get PDF info
 */
async function getPDFInfo(pdfPath) {
  try {
    const dataBuffer = await fs.readFile(pdfPath);
    const pdfDoc = await PDFDocument.load(dataBuffer);

    const pages = pdfDoc.getPages();
    const pageInfo = pages.map((page, index) => ({
      pageNumber: index + 1,
      width: page.getWidth(),
      height: page.getHeight(),
    }));

    return {
      pageCount: pages.length,
      pages: pageInfo,
      author: pdfDoc.getAuthor() || "Unknown",
      title: pdfDoc.getTitle() || "Untitled",
    };
  } catch (error) {
    console.error("Error getting PDF info:", error);
    throw new Error(`Failed to get PDF info: ${error.message}`);
  }
}

/**
 * Apply edits to resume
 */
function applyEdits(structure, edits) {
  let modifiedLines = [...structure.lines];

  // Add new experience
  if (edits.newExperience) {
    const experienceSection = findSection(structure, "experience");

    // Define formattedEntry OUTSIDE the if block
    const formattedEntry = [
      "",
      edits.newExperience.company,
      edits.newExperience.position,
      edits.newExperience.duration,
      ...edits.newExperience.responsibilities,
    ];

    if (experienceSection) {
      const insertIndex = experienceSection.data.startLine + 1;
      modifiedLines.splice(insertIndex, 0, ...formattedEntry);
      console.log("✅ Added experience");
    } else {
      console.log("⚠️  Experience section not found, adding at end");
      modifiedLines.push("", "EXPERIENCE", ...formattedEntry); // ✅ NOW IT WORKS
    }
  }

  // Modify skill
  if (edits.modifySkill) {
    const skillsSection = findSection(structure, "skills");

    if (skillsSection) {
      const { startLine, endLine } = skillsSection.data;

      for (let i = startLine; i <= endLine && i < modifiedLines.length; i++) {
        if (
          modifiedLines[i]
            .toLowerCase()
            .includes(edits.modifySkill.oldSkill.toLowerCase())
        ) {
          modifiedLines[i] = modifiedLines[i].replace(
            new RegExp(edits.modifySkill.oldSkill, "gi"),
            edits.modifySkill.newSkill
          );
          console.log("✅ Modified skill");
          break;
        }
      }
    }
  }

  // Add certification
  if (edits.newCertification) {
    let certSection = findSection(structure, "certification");

    if (!certSection) {
      const educationSection = findSection(structure, "education");
      const insertIndex = educationSection
        ? educationSection.data.endLine + 1
        : modifiedLines.length;

      modifiedLines.splice(
        insertIndex,
        0,
        "",
        "CERTIFICATIONS",
        edits.newCertification
      );
      console.log("✅ Added certification (new section)");
    } else {
      const insertIndex = certSection.data.startLine + 1;
      modifiedLines.splice(insertIndex, 0, edits.newCertification);
      console.log("✅ Added certification");
    }
  }

  return modifiedLines.join("\n");
}

/**
 * Generate PDF with layout preservation
 */
async function generatePDF(modifiedText, pdfInfo) {
  try {
    const pdfDoc = await PDFDocument.create();
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

    const textLines = modifiedText.split("\n");
    const fontSize = 11;
    const lineHeight = fontSize * 1.2;

    // Get dimensions from original or use A4
    const width = pdfInfo.pages[0]?.width || 595;
    const height = pdfInfo.pages[0]?.height || 842;

    const xMargin = 50;
    const topMargin = 50;
    const bottomMargin = 50;
    const linesPerPage = Math.floor(
      (height - topMargin - bottomMargin) / lineHeight
    );

    let currentPage = 0;
    let yPosition = height - topMargin;
    let page = pdfDoc.addPage([width, height]);

    textLines.forEach((line, index) => {
      if (yPosition < bottomMargin + lineHeight) {
        // Need new page
        page = pdfDoc.addPage([width, height]);
        yPosition = height - topMargin;
        currentPage++;
      }

      page.drawText(line, {
        x: xMargin,
        y: yPosition,
        size: fontSize,
        font: font,
        color: rgb(0, 0, 0),
        maxWidth: width - 2 * xMargin,
      });

      yPosition -= lineHeight;
    });

    const pdfBytes = await pdfDoc.save();
    const outputPath = `./outputs/edited_${Date.now()}.pdf`;
    await fs.writeFile(outputPath, pdfBytes);

    return outputPath;
  } catch (error) {
    console.error("Error generating PDF:", error);
    throw new Error(`Failed to generate PDF: ${error.message}`);
  }
}

// ==========================================
// ROUTES
// ==========================================

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "OK", message: "Server is running" });
});

// Upload PDF
app.post("/api/pdf/upload", upload.single("pdf"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    console.log("✅ File uploaded:", req.file.filename);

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
    console.error("Upload error:", error);
    res.status(500).json({ error: error.message });
  }
});

// Parse PDF
app.post("/api/pdf/parse", async (req, res) => {
  //console.log("=== PARSE REQUEST DEBUG ===");
  //console.log("Body received:", req.body);
  //console.log("Headers:", req.headers["content-type"]);
  //console.log("========================");
  try {
    console.log("📄 Parse request received:", req.body);

    const { filename } = req.body;

    if (!filename) {
      return res.status(400).json({ error: "Filename is required" });
    }

    const pdfPath = path.join("./uploads", filename);

    console.log("📂 Looking for file:", pdfPath);

    // Check if file exists
    try {
      await fs.access(pdfPath);
      console.log("✅ File found");
    } catch {
      return res.status(404).json({ error: "File not found" });
    }

    // Extract text
    console.log("📝 Extracting text...");
    const textData = await extractText(pdfPath);

    // Parse structure
    console.log("🔍 Parsing structure...");
    const structure = parseResumeStructure(textData.text);

    // Get PDF info
    console.log("ℹ️  Getting PDF info...");
    const pdfInfo = await getPDFInfo(pdfPath);

    console.log("✅ Parse complete!");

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
          textPreview: textData.text.substring(0, 500) + "...",
        },
      },
    });
  } catch (error) {
    console.error("❌ Parse error:", error);
    res.status(500).json({
      error: error.message,
      stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
    });
  }
});

// Edit PDF
app.post("/api/pdf/edit", async (req, res) => {
  try {
    console.log("✏️  Edit request received");

    const { filename, edits } = req.body;

    if (!filename) {
      return res.status(400).json({ error: "Filename is required" });
    }

    if (!edits) {
      return res.status(400).json({ error: "Edits are required" });
    }

    const pdfPath = path.join("./uploads", filename);

    // Check if file exists
    await fs.access(pdfPath);

    // Extract and parse
    console.log("📝 Extracting text...");
    const textData = await extractText(pdfPath);

    console.log("🔍 Parsing structure...");
    const structure = parseResumeStructure(textData.text);

    console.log("ℹ️  Getting PDF info...");
    const pdfInfo = await getPDFInfo(pdfPath);

    // Apply edits
    console.log("✏️  Applying edits...");
    const modifiedText = applyEdits(structure, edits);

    // Generate new PDF
    console.log("📄 Generating PDF...");
    const outputPath = await generatePDF(modifiedText, pdfInfo);

    console.log("✅ Edit complete!");

    res.json({
      success: true,
      message: "PDF edited successfully",
      outputFile: path.basename(outputPath),
      sectionsModified: Object.keys(edits),
    });
  } catch (error) {
    console.error("❌ Edit error:", error);
    res.status(500).json({
      error: error.message,
      stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
    });
  }
});

// Download PDF
app.get("/api/pdf/download/:filename", async (req, res) => {
  try {
    const { filename } = req.params;
    const filePath = path.join("./outputs", filename);

    await fs.access(filePath);

    res.download(filePath, filename, (err) => {
      if (err) {
        console.error("Download error:", err);
        res.status(500).json({ error: "Error downloading file" });
      }
    });
  } catch (error) {
    res.status(404).json({ error: "File not found" });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("❌ Server error:", err);
  res.status(500).json({
    error: "Something went wrong!",
    message: err.message,
  });
});

// Start server
const startServer = async () => {
  await ensureDirectories();
  app.listen(PORT, () => {
    //console.log("=================================");
    console.log(`🚀 Server running on port ${PORT}`);
    //console.log(`📁 Upload directory: ./uploads`);
    //console.log(`📁 Output directory: ./outputs`);
    //console.log(`🌐 API: http://localhost:${PORT}`);
    //console.log("=================================");
  });
};

startServer().catch(console.error);
