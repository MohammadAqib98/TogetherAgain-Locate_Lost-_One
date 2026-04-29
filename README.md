# TogetherAgain - Biometric Intelligence System

## 🎯 Overview
TogetherAgain is an advanced full-stack biometric intelligence system designed to help identify and reunite missing individuals with their families. It utilizes **multi-modal biometric matching (Hybrid Fusion)**, combining advanced facial recognition via DeepFace and **Iris pattern recognition** via customized extraction networks, integrated into a scalable Web App.

## 🧱 Architecture
The project is built with a microservices-inspired architecture:
1. **Frontend**: React (Vite) + Tailwind CSS + React Router
2. **Backend**: Node.js + Express + MongoDB (Mongoose)
3. **AI Service**: Python + FastAPI + DeepFace + ResNet-based Iris Extraction (Hybrid Multimodal Matching)

## 📁 Project Structure
```
projectantigravity/
├── backend/            # Express Node API (Port 5000)
│   ├── models/         # MongoDB Schemas (User, MissingPerson, MatchReport)
│   ├── controllers/    # API logic
│   ├── routes/         # Express Routes
│   └── public/uploads/ # Local Storage for uploaded images
├── frontend/           # React Web App (Port 5173)
│   ├── src/
│   │   ├── components/ # Reusable UI pieces
│   │   ├── pages/      # Route pages (Dashboard, ReportMissing, SearchMatch)
│   │   └── context/    # React Context (Auth)
└── ai_service/         # Python FastAPI Service (Port 8000)
    └── main.py         # AI Endpoints (FaceNet matching, Iris scoring, Cosine Similarity)
```

## 🚀 Setup Instructions

### Environment Prerequisites
- Node.js (v18+)
- Python (3.9+)
- MongoDB (running locally on `mongodb://localhost:27017/togetheragain`)

### Step 1: Clone & Setup Backend
```bash
cd backend
npm install
npm run dev
```
*(Backend runs on `http://localhost:5000`)*

### Step 2: Setup AI Microservice
```bash
cd ai_service
# Create virtual environment
python -m venv venv
# Activate venv (Windows)
venv\Scripts\activate
# Install deps
pip install -r requirements.txt
# Run service
python main.py
```
*(AI Service runs on `http://localhost:8000`)*

### Step 3: Setup Frontend
```bash
cd frontend
npm install
npm run dev
```
*(Frontend runs on `http://localhost:5173`)*

## 🧠 AI Features Implemented
- **Facial Embeddings Extraction**: Uploaded images are passed to the AI service where DeepFace extracts high-dimensional facial embeddings using the highly accurate **ArcFace (ResNet-101)** model, with enforced detection and alignment.
- **Iris Recognition Extraction (Dual-Pipeline)**: Uses a Tier 1/Tier 2 strategy. The primary pipeline attempts strict mathematical segmentation via **Daugman's Algorithm** (generating a 256-bit IrisCode). If the image is blurry, it automatically falls back to a generalized **DenseNet-121 CNN** feature extractor.
- **Hybrid Multimodal Fusion**: Employs a weighted Score-Level and Feature-Level fusion strategy (60% Face, 40% Iris) to significantly reduce false positive rates and boost matching accuracy.
- **Biometric Matching Search**: Searches compare the target hybrid embedding against the MongoDB database of embeddings using cosine similarity to rank top matches.

## 🔒 Security
- JWT-based authentication
- Password hashing (Bcrypt)
- Role-based access control middleware

## 📝 Demo Flow
1. Register a new user at `http://localhost:5173/register`
2. Go to **Report Missing** and upload an image and details. The backend saves the image, calls the AI Service to extract both facial and iris embeddings, and saves the matrix string to MongoDB.
3. Go to **Search Matches** and upload a different image of the same person. The system will process it and return a ranked percentage score of confidence using our hybrid fusion mechanism.
