const axios = require("axios");

class AIService {
  static async generateText(prompt, context) {
    try {
      const apiKey = process.env.GROQ_API_KEY;

      if (!apiKey || apiKey === "default value for fallback") {
        return this.getExactFormat(prompt);
      }

      const response = await axios.post(
        "https://api.groq.com/openai/v1/chat/completions",
        {
          model: "llama-3.3-70b-versatile",
          messages: [
            {
              role: "system",
              content: `Format exactly like resume education section:
              Line 1: Degree name, University name
              Line 2: Year range (e.g., 2018-2022)
              Line 3: GPA: X.XX
              No bullet points, no extra text.`,
            },
            {
              role: "user",
              content: `Add education: ${prompt} - Format exactly as above.`,
            },
          ],
          max_tokens: 60,
        },
        {
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          timeout: 10000,
        }
      );

      return response.data.choices[0].message.content;
    } catch (error) {
      return this.getExactFormat(prompt);
    }
  }

  static getExactFormat(prompt) {
    const p = prompt.toLowerCase();

    // EXACT EDUCATION FORMAT
    if (p.includes("education") || p.includes("degree") || p.includes("gpa")) {
      //return `Bachelor of Technology, MJP Rohilkhand University\n2018-2022\nGPA: 7.75`;
      return `Bachelor Degree\nUniversity Name\nYear Range\nGPA: X.XX`;
    } else if (p.includes("experience") || p.includes("work")) {
      return `Fashion Designer\nBorcelle\n2012-2022`;
    } else if (p.includes("skill")) {
      return `Adobe Creative Suite\nFashion Illustration\nPattern Making`;
    } else {
      return prompt; // Return prompt as-is
    }
  }
}

module.exports = AIService;
