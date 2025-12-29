# Use an LLM to decide what text to change, not how the PDF is changed.

PDFs are NOT editable documents - they're like photos of documents. When you open a PDF, you're looking at a "picture" of text, not actual text.

Technical Challenge: PDF layout preservation requires precise coordinate detection, which current language AI models cannot provide. AI generates content but cannot determine where to place it without layout analysis.

Wrong Automation (Many Candidates Do This)
PDF → AI → New PDF

✅ Correct Automation (What You Should D)
PDF → Extract structured text + positions
↓
LLM decides WHAT text to insert
↓
Script decides WHERE and HOW to insert
↓
PDF updated in-place

# Final Automated Pipeline

User uploads PDF
↓
PDF parser extracts text blocks + positions
↓
Rule-based section detection (Experience, Skills)
↓
LLM generates replacement text (content only)
↓
Layout engine inserts text at same coordinates
↓
Updated PDF is generated

================================================================================

1. Final Clarification (Very Important)

You are building:

A controlled, automated PDF text-editing system
for a known set of resume templates
where ONLY text changes, NEVER layout

So the rule is:

User uploads any one of the given 5 PDFs
User gives a prompt (e.g. “add experience”, “change skill”)
AI decides what text to change
Your script decides where and how to change
Layout remains pixel-perfect
This is exactly aligned with the assignment.

=================

Free LLM Options (Since You Asked)

You do not need OpenAI (paid). You can confidently say:

Option 1: Local Free LLM (Best Explanation)
LLaMA 3 (8B) via Ollama
Runs locally
No cost
Good for text generation

Option 2: HuggingFace Inference API (Free Tier)
Smaller models
Sufficient for resume text

Option 3: No LLM (Still Acceptable)
Predefined templates
Rule-based insertion

Remember:
LLM usage is optional, automation is mandatory.
