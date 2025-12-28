class PDFService {
  static async extractText(pdfBuffer) {
    return {
      text: "Resume content loaded",
      numpages: 1,
      success: true,
    };
  }

  // Simple layout detection
  static analyzeLayout(text) {
    return {
      layout: "simple",
      sections: ["header", "experience", "skills", "education"],
    };
  }
}

module.exports = PDFService;
