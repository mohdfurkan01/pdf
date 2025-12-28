import React, { useState } from "react";

const EditPanel = ({ resumeId, onEdit, loading }) => {
  const [prompt, setPrompt] = useState("");

  const handleExampleClick = (example) => {
    setPrompt(example);
  };

  const examples = [
    "Add 5 lines about React experience",
    "Change Python skill to include Django framework",
    "Add AWS Certified Solutions Architect certification",
    "Add new work experience at Google (5 lines)",
    "Update JavaScript skill to include TypeScript",
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (prompt.trim()) {
      onEdit(resumeId, prompt);
      setPrompt("");
    }
  };

  return (
    <div className="edit-panel">
      <h3>Edit Your Resume with AI</h3>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="prompt">What do you want to edit?</label>
          <textarea
            id="prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Example: Add 5 lines about my React.js experience..."
            rows="4"
            disabled={loading}
          />
          <div className="char-count">{prompt.length}/500 characters</div>
        </div>

        <button
          type="submit"
          className="edit-button"
          disabled={!prompt.trim() || loading}
        >
          {loading ? "Processing..." : "✨ Apply AI Edit"}
        </button>
      </form>

      <div className="examples-section">
        <h4>Try these examples:</h4>
        <div className="examples-grid">
          {examples.map((example, index) => (
            <button
              key={index}
              className="example-button"
              onClick={() => handleExampleClick(example)}
              disabled={loading}
            >
              {example}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default EditPanel;
