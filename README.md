# AI Medical Bill Analyzer 🏥🇮🇳

A production-ready full-stack application that leverages Google's **Gemini 2.0 Flash** AI to bring transparency to healthcare billing in India. Patients can upload hospital bills to detect overcharged items, identify duplicates, and understand medical jargon in their own language.

## 🎯 The Problem
Medical billing in India is often complex and "unbundled," leading to confusion for patients. High out-of-pocket expenses and a lack of price benchmarks make it difficult for common citizens to know if they are being overcharged.

## ✨ Features
- **AI-Driven extraction**: Uses multimodal LLMs for high-accuracy OCR and structured data extraction.
- **Smart Explanations**: Converts complex medical terms into simple, 1-sentence layperson explanations.
- **Duplicate Detection**: Uses fuzzy matching logic to catch repeated charges for the same service.
- **Price Validation**: Compares bill items against a curated dataset of standard Indian medical costs (Room rents, Lab tests, Procedures).
- **Multi-Language Support**: Explanations and summaries available in **English, Hindi (हिंदी), and Tamil (தமிழ்)**.
- **Accessibility**: Built-in Text-to-Speech (TTS) to read results aloud for better accessibility.
- **Premium UI**: Modern dark-themed dashboard with glassmorphism, smooth animations, and responsive design.

## 🛠️ Tech Stack
- **Frontend**: React.js, Tailwind CSS, Framer Motion, Lucide Icons.
- **Backend**: Node.js, Express, Multer (File uploads), Mongoose.
- **AI/ML**: Google Gemini 2.0 Flash (Multimodal OCR + Analysis + Translation).
- **Database**: MongoDB (for storing analyzed bills).

## 🚀 Setup Instructions

### Prerequisites
- Node.js installed.
- A **Gemini API Key** (Get one from [Google AI Studio](https://aistudio.google.com/)).
- MongoDB instance (local or Atlas) - *Optional*.

### 1. Backend Setup
1. Navigate to `backend/`
2. Run `npm install`
3. Create a `.env` file based on `.env.example`:
   ```env
   PORT=5000
   GEMINI_API_KEY=your_api_key_here
   MONGO_URI=your_mongodb_uri_here
   ```
4. Start the server: `npm start`

### 2. Frontend Setup
1. Navigate to `frontend/`
2. Run `npm install`
3. Start the dev server: `npm run dev`

## 📊 API Endpoints
- `POST /api/analyze`: Takes a medical bill (multipart/form-data) and returns structured analysis, flags, and translations.
- `GET /api/health`: Health check endpoint.

## 🛡️ Indian Context
The application is pre-tuned with:
- Indian Metro price benchmarks (Standard range for CBC, X-Ray, ICU, etc.).
- Currency support (₹).
- Localized language support (Hindi, Tamil).

---
*Created with ❤️ for technical transparency in Indian Healthcare.*
