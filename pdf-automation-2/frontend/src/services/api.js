// frontend/src/services/api.js - FIXED
import axios from "axios";

const API_BASE_URL = "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export const uploadResume = async (file) => {
  const formData = new FormData();
  formData.append("resume", file);

  const response = await api.post("/upload", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

export const editResume = async (id, prompt) => {
  const response = await api.post(`/edit/${id}`, { prompt });
  return response.data;
};

// ✅ FIXED: Proper download function
export const downloadResume = async (id) => {
  try {
    const response = await api.get(`/download/${id}`, {
      responseType: "blob", // Important for file download
    });

    // Create download link
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `updated_resume_${id}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();

    return true;
  } catch (error) {
    console.error("Download failed:", error);
    return false;
  }
};
