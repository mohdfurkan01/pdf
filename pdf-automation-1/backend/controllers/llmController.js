// ==========================================
// USAGE EXAMPLE in your controller:
// ==========================================

//const llmEditor = require('../services/llmEditor.service');
const llmEditor = require("../services/llmEditorService");

// In your edit endpoint:
app.post("/api/pdf/edit-smart", async (req, res) => {
  const { filename, editRequest } = req.body;

  // Read PDF
  const pdfPath = path.join("./uploads", filename);
  const textData = await pdfParserService.extractText(pdfPath);

  // Use LLM for intelligent editing
  const result = await llmEditor.intelligentEdit(textData.text, {
    addExperience: {
      jobTitle: "Senior Developer",
      company: "Tech Corp",
      duration: "2024 - Present",
      keyPoints: ["Led team", "Built systems", "Improved performance"],
    },
    upgradeSkill: "JavaScript",
  });

  // Generate new PDF
  const outputPath = await generatePDF(result.modifiedText);

  res.json({ success: true, outputPath, changes: result.changes });
});
