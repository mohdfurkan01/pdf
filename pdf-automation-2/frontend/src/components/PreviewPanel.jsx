import React from "react";

const PreviewPanel = ({ resumeData, downloadUrl }) => {
  if (!resumeData) {
    return (
      <div className="preview-panel">
        <div className="empty-state">
          <h3>Resume Preview</h3>
          <p>Upload a resume to see preview here</p>
        </div>
      </div>
    );
  }

  return (
    <div className="preview-panel">
      <div className="preview-header">
        <h3>Resume Preview</h3>
        {downloadUrl && (
          <a href={downloadUrl} download className="download-button">
            ⬇ Download Updated PDF
          </a>
        )}
      </div>

      <div className="resume-info">
        <div className="info-item">
          <strong>Filename:</strong> {resumeData.filename}
        </div>
        <div className="info-item">
          <strong>Layout Detected:</strong> {resumeData.layout}
        </div>
        {resumeData.textPreview && (
          <div className="text-preview">
            <h4>Extracted Text:</h4>
            <div className="preview-content">{resumeData.textPreview}</div>
          </div>
        )}
      </div>

      {resumeData.aiResponse && (
        <div className="ai-response">
          <h4>AI Generated Content:</h4>
          <div className="response-content">{resumeData.aiResponse}</div>
        </div>
      )}
    </div>
  );
};

export default PreviewPanel;
