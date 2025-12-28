import React, { useState } from "react";
import "./App.css";
import UploadZone from "./components/UploadZone";
import EditPanel from "./components/EditPanel";
import PreviewPanel from "./components/PreviewPanel";
import { uploadResume, editResume, downloadResume } from "./services/api";

function App() {
  const [currentResume, setCurrentResume] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [downloading, setDownloading] = useState(false);

  const handleUpload = async (file) => {
    try {
      setLoading(true);
      setMessage("Analyzing your resume...");

      const result = await uploadResume(file);
      setCurrentResume({
        id: result.data.id,
        filename: result.data.filename,
        layout: result.data.layout,
        textPreview: result.data.textPreview,
        aiResponse: null,
      });

      setMessage("✅ Resume analyzed successfully! Now you can edit it.");
    } catch (error) {
      setMessage(`❌ Error: ${error.response?.data?.error || "Upload failed"}`);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async (resumeId, prompt) => {
    try {
      setLoading(true);
      setMessage("AI is editing your resume...");

      const result = await editResume(resumeId, prompt);
      setCurrentResume((prev) => ({
        ...prev,
        aiResponse: result.data.aiResponse,
        downloadId: result.data.id,
      }));

      setMessage("✅ Resume updated successfully! Download your updated PDF.");
    } catch (error) {
      setMessage(`❌ Error: ${error.response?.data?.error || "Edit failed"}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!currentResume || !currentResume.id) return;

    try {
      setDownloading(true);
      const success = await downloadResume(currentResume.id);
      if (success) {
        setMessage("✅ PDF download started!");
      } else {
        setMessage("❌ Download failed. Try again.");
      }
    } catch (error) {
      setMessage("❌ Download error: " + error.message);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="app">
      <header className="header">
        <h1>📄 AI Resume Editor</h1>
        <p>Upload your PDF resume and edit it with AI </p>
      </header>

      <main className="main-container">
        {message && (
          <div
            className={`message ${
              message.includes("❌") ? "error" : "success"
            }`}
          >
            {message}
          </div>
        )}

        {!currentResume ? (
          <div className="upload-section">
            <UploadZone onUpload={handleUpload} />
          </div>
        ) : (
          <div className="editor-section">
            <div className="editor-left">
              <EditPanel
                resumeId={currentResume.id}
                onEdit={handleEdit}
                loading={loading}
              />

              {currentResume.aiResponse && (
                <div className="download-section">
                  <button
                    onClick={handleDownload}
                    disabled={downloading}
                    className="download-button"
                  >
                    {downloading ? "Downloading..." : "⬇ Download Updated PDF"}
                  </button>
                </div>
              )}
            </div>

            <div className="editor-right">
              <PreviewPanel resumeData={currentResume} />
            </div>
          </div>
        )}
      </main>

      <footer className="footer">
        <p>
          Note: This tool preserves your original layout while adding
          AI-generated content
        </p>
        <p className="hint">
          Uses Groq AI (Llama 3.3) for text generation • Layout analysis powered
          by PDF.js
        </p>
      </footer>
    </div>
  );
}

export default App;
