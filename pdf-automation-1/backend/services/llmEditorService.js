// Using FREE Hugging Face Inference API or OpenRouter

const axios = require("axios");

class LLMEditorService {
  constructor() {
    // Option 1: Hugging Face (FREE)
    //this.hfApiKey = process.env.HF_API_KEY || "hf_your_key_here";
    //this.hfModel = "mistralai/Mistral-7B-Instruct-v0.2";

    // Option 2: OpenRouter (FREE tier available)
    // this.openRouterKey = process.env.OPENROUTER_KEY;

    // Option 3: Local Ollama (Completely FREE)
    this.ollamaUrl = "http://localhost:11434/api/generate";
  }

  //* Smart section detection using LLM
  //* This is MUCH better than regex patterns!

  async detectSectionsWithLLM(resumeText) {
    const prompt = `Analyze this resume and identify all sections. Return ONLY a JSON object with section names and their start/end positions.

Resume text:
${resumeText.substring(0, 2000)}

Return format:
{
  "sections": [
    {"name": "experience", "start": 0, "end": 500},
    {"name": "education", "start": 501, "end": 700}
  ]
}`;

    try {
      const response = await this.callLLM(prompt);
      return JSON.parse(response);
    } catch (error) {
      console.error("LLM detection failed, falling back to regex");
      return null;
    }
  }

  // * Generate professional experience description

  async generateExperienceDescription(jobTitle, company, keyPoints) {
    const prompt = `Write 5 professional bullet points for this job experience:

Job Title: ${jobTitle}
Company: ${company}
Key points to include: ${keyPoints.join(", ")}

Format each bullet point to start with an action verb. Make them achievement-focused and quantifiable where possible.`;

    const response = await this.callLLM(prompt);
    return response
      .split("\n")
      .filter(
        (line) => line.trim().startsWith("-") || line.trim().match(/^\d+\./)
      );
  }

  // * Smart skill replacement with related skills

  async suggestSkillUpgrade(oldSkill) {
    const prompt = `Given the skill "${oldSkill}", suggest a more modern or comprehensive version of this skill.
For example: "JavaScript" -> "JavaScript (ES6+), TypeScript, Node.js"
Return ONLY the upgraded skill string, no explanation.`;

    return await this.callLLM(prompt);
  }

  // Format text to match resume style

  async matchResumeStyle(newContent, existingContent) {
    const prompt = `Match the writing style of this existing resume content:

Existing style:
${existingContent.substring(0, 500)}

New content to format:
${newContent}

Return the new content formatted in the same style.`;

    return await this.callLLM(prompt);
  }

  //* Main LLM call function - supports multiple providers

  async callLLM(prompt, provider = "ollama") {
    switch (provider) {
      case "huggingface":
        return await this.callHuggingFace(prompt);
      case "openrouter":
        return await this.callOpenRouter(prompt);
      case "ollama":
        return await this.callOllama(prompt);
      default:
        return await this.callOllama(prompt); // Default to free local option
    }
  }

  //* Call Hugging Face API (FREE with API key)

  async callHuggingFace(prompt) {
    try {
      const response = await axios.post(
        `https://api-inference.huggingface.co/models/${this.hfModel}`,
        {
          inputs: prompt,
          parameters: {
            max_new_tokens: 500,
            temperature: 0.7,
            return_full_text: false,
          },
        },
        {
          headers: {
            Authorization: `Bearer ${this.hfApiKey}`,
            "Content-Type": "application/json",
          },
        }
      );

      return response.data[0].generated_text;
    } catch (error) {
      throw new Error(`Hugging Face API error: ${error.message}`);
    }
  }

  // * Call OpenRouter API (FREE tier available)

  async callOpenRouter(prompt) {
    try {
      const response = await axios.post(
        "https://openrouter.ai/api/v1/chat/completions",
        {
          model: "mistralai/mistral-7b-instruct:free", // FREE model
          messages: [
            {
              role: "user",
              content: prompt,
            },
          ],
        },
        {
          headers: {
            Authorization: `Bearer ${this.openRouterKey}`,
            "Content-Type": "application/json",
          },
        }
      );

      return response.data.choices[0].message.content;
    } catch (error) {
      throw new Error(`OpenRouter API error: ${error.message}`);
    }
  }

  // * Call Ollama locally (100% FREE - runs on your machine)
  // * Install: https://ollama.ai
  // * Then run: ollama pull mistral

  async callOllama(prompt) {
    try {
      const response = await axios.post(this.ollamaUrl, {
        model: "mistral",
        prompt: prompt,
        stream: false,
      });

      return response.data.response;
    } catch (error) {
      throw new Error(`Ollama error: ${error.message}`);
    }
  }

  // * Enhanced resume editing with LLM intelligence

  async intelligentEdit(resumeText, editRequest) {
    const sections = await this.detectSectionsWithLLM(resumeText);

    let result = {
      modifiedText: resumeText,
      changes: [],
    };

    // Add experience with AI-generated descriptions
    if (editRequest.addExperience) {
      const { jobTitle, company, keyPoints } = editRequest.addExperience;
      const descriptions = await this.generateExperienceDescription(
        jobTitle,
        company,
        keyPoints
      );

      // Insert into experience section
      const expSection = sections.sections.find((s) => s.name === "experience");
      if (expSection) {
        const newExperience = `\n\n${company}\n${jobTitle}\n${
          editRequest.addExperience.duration
        }\n${descriptions.join("\n")}`;
        result.modifiedText = this.insertAtPosition(
          result.modifiedText,
          expSection.start,
          newExperience
        );
        result.changes.push(`Added experience at ${company}`);
      }
    }

    // Smart skill upgrade
    if (editRequest.upgradeSkill) {
      const upgradedSkill = await this.suggestSkillUpgrade(
        editRequest.upgradeSkill
      );
      result.modifiedText = result.modifiedText.replace(
        new RegExp(editRequest.upgradeSkill, "gi"),
        upgradedSkill
      );
      result.changes.push(
        `Upgraded skill: ${editRequest.upgradeSkill} -> ${upgradedSkill}`
      );
    }

    return result;
  }

  // * Helper to insert text at specific position

  insertAtPosition(text, position, insertion) {
    return text.slice(0, position) + insertion + text.slice(position);
  }
}

module.exports = new LLMEditorService();
