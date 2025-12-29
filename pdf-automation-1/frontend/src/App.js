// src/App.jsx
import React, { useState } from "react";
import axios from "axios";
import "./App.css";

const API_URL = "http://localhost:5000/api/pdf";

function App() {
  const [file, setFile] = useState(null);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [parsedData, setParsedData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [editedFile, setEditedFile] = useState(null);

  // Edit form state
  const [newExperience, setNewExperience] = useState({
    company: "",
    position: "",
    duration: "",
    responsibilities: ["", "", "", "", ""],
  });
  const [skillToModify, setSkillToModify] = useState({ old: "", new: "" });
  const [newCertification, setNewCertification] = useState("");

  // Handle file selection
  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  // Upload PDF
  const handleUpload = async () => {
    if (!file) {
      alert("Please select a PDF file");
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append("pdf", file);

    try {
      const response = await axios.post(`${API_URL}/upload`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setUploadedFile(response.data.file);
      alert("File uploaded successfully!");

      // Auto-parse after upload
      await handleParse(response.data.file.filename);
    } catch (error) {
      alert("Upload failed: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  // Parse PDF
  const handleParse = async (filename) => {
    if (!filename && !uploadedFile) {
      alert("Please upload a file first");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/parse`, {
        filename: filename || uploadedFile.filename,
      });

      setParsedData(response.data.data);
      console.log("Parsed data:", response.data.data);
    } catch (error) {
      alert("Parse failed: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  // Handle responsibility change
  const handleResponsibilityChange = (index, value) => {
    const updated = [...newExperience.responsibilities];
    updated[index] = value;
    setNewExperience({ ...newExperience, responsibilities: updated });
  };

  // Submit edits
  const handleEdit = async () => {
    if (!uploadedFile) {
      alert("Please upload a file first");
      return;
    }

    // Build edits object
    const edits = {};

    // Add experience if filled
    if (newExperience.company && newExperience.position) {
      edits.newExperience = {
        company: newExperience.company,
        position: newExperience.position,
        duration: newExperience.duration,
        responsibilities: newExperience.responsibilities.filter((r) =>
          r.trim()
        ),
      };
    }

    // Modify skill if filled
    if (skillToModify.old && skillToModify.new) {
      edits.modifySkill = {
        oldSkill: skillToModify.old,
        newSkill: skillToModify.new,
      };
    }

    // Add certification if filled
    if (newCertification) {
      edits.newCertification = newCertification;
    }

    if (Object.keys(edits).length === 0) {
      alert("Please fill in at least one edit");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/edit`, {
        filename: uploadedFile.filename,
        edits,
      });

      setEditedFile(response.data.outputFile);
      alert("PDF edited successfully!");
    } catch (error) {
      alert("Edit failed: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  // Download edited PDF
  const handleDownload = () => {
    window.open(`${API_URL}/download/${editedFile}`, "_blank");
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>📄 PDF Resume Editor</h1>
        <p>Upload, Parse, Edit, and Download your resume</p>
      </header>

      <div className="container">
        {/* Step 1: Upload */}
        <section className="section">
          <h2>Step 1: Upload PDF</h2>
          <input type="file" accept=".pdf" onChange={handleFileChange} />
          <button onClick={handleUpload} disabled={loading}>
            {loading ? "Uploading..." : "Upload PDF"}
          </button>
          {uploadedFile && (
            <div className="success">✓ Uploaded: {uploadedFile.filename}</div>
          )}
        </section>

        {/* Step 2: View Parsed Data */}
        {parsedData && (
          <section className="section">
            <h2>Step 2: Parsed Resume Data</h2>
            <div className="parsed-info">
              <p>
                <strong>Pages:</strong> {parsedData.pdfInfo.pageCount}
              </p>
              <p>
                <strong>Sections Found:</strong>{" "}
                {parsedData.structure.sections.join(", ")}
              </p>
              <p>
                <strong>Total Lines:</strong> {parsedData.structure.totalLines}
              </p>

              {parsedData.content.experiences?.length > 0 && (
                <div>
                  <h3>Current Experiences:</h3>
                  {parsedData.content.experiences.map((exp, i) => (
                    <div key={i} className="experience-item">
                      <strong>{exp.company}</strong> - {exp.position}
                    </div>
                  ))}
                </div>
              )}

              {parsedData.content.skills?.length > 0 && (
                <div>
                  <h3>Current Skills:</h3>
                  <p>{parsedData.content.skills.join(", ")}</p>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Step 3: Edit Form */}
        {parsedData && (
          <section className="section">
            <h2>Step 3: Make Edits</h2>

            {/* Add Experience */}
            <div className="edit-group">
              <h3>Add New Experience</h3>
              <input
                placeholder="Company Name"
                value={newExperience.company}
                onChange={(e) =>
                  setNewExperience({
                    ...newExperience,
                    company: e.target.value,
                  })
                }
              />
              <input
                placeholder="Position"
                value={newExperience.position}
                onChange={(e) =>
                  setNewExperience({
                    ...newExperience,
                    position: e.target.value,
                  })
                }
              />
              <input
                placeholder="Duration (e.g., Jan 2023 - Present)"
                value={newExperience.duration}
                onChange={(e) =>
                  setNewExperience({
                    ...newExperience,
                    duration: e.target.value,
                  })
                }
              />
              <h4>Responsibilities (minimum 5 lines):</h4>
              {[0, 1, 2, 3, 4].map((i) => (
                <textarea
                  key={i}
                  placeholder={`Responsibility ${i + 1}`}
                  value={newExperience.responsibilities[i]}
                  onChange={(e) =>
                    handleResponsibilityChange(i, e.target.value)
                  }
                />
              ))}
            </div>

            {/* Modify Skill */}
            <div className="edit-group">
              <h3>Modify a Skill</h3>
              <input
                placeholder="Old Skill Name"
                value={skillToModify.old}
                onChange={(e) =>
                  setSkillToModify({ ...skillToModify, old: e.target.value })
                }
              />
              <input
                placeholder="New Skill Name"
                value={skillToModify.new}
                onChange={(e) =>
                  setSkillToModify({ ...skillToModify, new: e.target.value })
                }
              />
            </div>

            {/* Add Certification */}
            <div className="edit-group">
              <h3>Add Certification</h3>
              <input
                placeholder="Certification Name (e.g., AWS Certified Developer)"
                value={newCertification}
                onChange={(e) => setNewCertification(e.target.value)}
              />
            </div>

            <button
              className="edit-btn"
              onClick={handleEdit}
              disabled={loading}
            >
              {loading ? "Processing..." : "Apply Edits & Generate PDF"}
            </button>
          </section>
        )}

        {/* Step 4: Download */}
        {editedFile && (
          <section className="section success-section">
            <h2>✓ Edit Complete!</h2>
            <button className="download-btn" onClick={handleDownload}>
              📥 Download Edited PDF
            </button>
          </section>
        )}
      </div>
    </div>
  );
}

export default App;
