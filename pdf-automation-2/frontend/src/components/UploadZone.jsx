import React, { useState } from "react";
import { useDropzone } from "react-dropzone";

const UploadZone = ({ onUpload }) => {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      "application/pdf": [".pdf"],
    },
    maxFiles: 1,
    onDrop: async (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        setUploading(true);
        setError("");
        try {
          await onUpload(acceptedFiles[0]);
        } catch (err) {
          setError(err.message || "Upload failed");
        } finally {
          setUploading(false);
        }
      }
    },
  });

  return (
    <div className="upload-zone">
      <div
        {...getRootProps()}
        className={`dropzone ${isDragActive ? "active" : ""}`}
      >
        <input {...getInputProps()} />
        {uploading ? (
          <div className="uploading">
            <div className="spinner"></div>
            <p>Uploading and analyzing PDF...</p>
          </div>
        ) : (
          <>
            <div className="upload-icon">📄</div>
            <h3>Upload Your Resume (PDF)</h3>
            <p>Drag & drop your PDF here, or click to browse</p>
            <p className="hint">Only PDF files are supported</p>
          </>
        )}
      </div>

      {error && <div className="error-message">{error}</div>}
    </div>
  );
};

export default UploadZone;
