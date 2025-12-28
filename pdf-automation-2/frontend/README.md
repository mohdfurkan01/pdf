# PDF Resume AI Editor

This project implements an automated system to update PDF resumes while preserving the original layout, fonts, spacing, and alignment.

# Prerequisites

Node.js v20.17.0
MongoDB Local
Groq API key (Free from console.groq.com)

# Backend Libraries

express =>Web server framework
mongoose =>MongoDB
multer =>File upload handling
pdf-lib => PDF editing/manipulation
pdf-parse => PDF text extraction
axios =>HTTP requests to AI API
cors =>Cross-origin resource sharing
dotenv =>Environment variables

# Frontend Libraries

react =>UI library
axios =>API communication
react-dropzone => Drag & drop file upload

# Project Structure

pdf-automation/
├── backend/ # Node.js Express server
│ ├── controllers/ # Route handlers
│ ├── models/ # MongoDB schemas
│ ├── routes/ # API endpoints
│ ├── services/ # Business logic
│ ├── uploads/ # Original PDF storage
│ ├── temp/ # Edited PDF storage
│ └── server.js # Main server file

├── frontend/ # React application
│ ├── public/
│ ├── src/
│ │ ├── components/ # React components
│ │ ├── services/ # API services
│ │ ├── App.js # Main app component
│ │ └── App.css # Styles
│ └── package.json
└── README.md

# How to Run the Project

1. Backend Setup
   cd backend
   npm install
   Create .env file:
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/resume_editor
   GROQ_API_KEY=your_groq_api_key_here

Start backend:
npm run dev

2. Frontend Setup
   cd frontend
   npm install
   npm start

# Runs the app in the development mode

Backend: [http://localhost:5000]
Frontend: [http://localhost:3000]

# How It Works

Step 1: PDF Upload
User uploads PDF resume
File saved to backend/uploads/
Basic text extraction performed
Resume metadata stored in MongoDB

Step 2: AI Editing
User types edit request (e.g., "Add 5 lines experience")
Request sent to Groq AI API (Llama 3.3 model)
AI generates professional resume content
Content formatted to match resume style

Step 3: PDF Regeneration
Original PDF loaded with pdf-lib
AI text added at calculated position
New PDF saved to backend/temp/
Download link provided to user

Step 4: Download
User clicks download button
Server streams edited PDF
File downloads as updated_filename.pdf

Common Issues:
PDF upload fails → Check file is <10MB and PDF format
AI not working → Verify Groq API key in .env
MongoDB connection error → Ensure MongoDB is running
Download returns HTML → Check server headers are set correctly

# Images

![alt text](home.png)
![alt text](edit.png)
![alt text](download.png)
