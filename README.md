# 🌍 TradeHub: Global Trade Platform

A modern B2B Import–Export Marketplace connecting global buyers and suppliers with verified trade leads, AI matching, and intelligent market insights.

---

## 🚀 Quick Start

### 1. Prerequisites
- **Node.js**: v18+ 
- **MongoDB**: Running locally on `mongodb://127.0.0.1:27017/tradeDB`

### 2. Installation
Install dependencies for both folders:
```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 3. Running the Project
```bash
# Run Backend (Port 5000)
cd backend
npm run dev

# Run Frontend (Port 5173 / Vite)
cd frontend
npm run dev
```

---

## 🛠️ Important Configuration (How to Change APIs)

### 1. Environment Variables (`backend/.env`)
All sensitive keys and connection strings are managed here.
- `GEMINI_API_KEY`: Your Google AI key.
- `GROQ_API_KEY`: Your Groq AI key.
- `MONGODB_URI`: Database connection string.
- `JWT_SECRET`: Security token for authentication.

### 2. Changing AI Models
If you want to switch or upgrade AI models (e.g., from Gemini 2.5 to a future version):
- **Heat Map Data**: Edit `backend/routes/analyticsRoutes.js` -> `modelNames` array.
- **AI Assistant**: Edit `backend/routes/aiRoutes.js` -> `geminiModels` array.

### 3. Port Configuration
- **Backend**: Update `PORT` in `backend/server.js`.
- **Frontend API Base**: Update `baseURL` in `frontend/src/services/api.js`.

---

## 📁 Project Structure

### Backend (`/backend`)
- `models/`: Mongoose schemas (User, Requirement, Quote, Deal, etc.)
- `routes/`: API endpoints (Auth, Analytics, AI, Deals, etc.)
- `middleware/`: Authentication and security guards.
- `server.js`: Entry point.

### Frontend (`/frontend`)
- `src/pages/`: Main views organized by role (Importer, Exporter, Admin).
- `src/components/`: Reusable UI elements (Sidebar, StatCards, MiniHeatMap).
- `src/router/`: App routing and role-based protection logic.

---

## 🧠 Core Features
- **AI Heat Map**: Real-time global trade data powered by Gemini 2.5.
- **Quote System**: Importers can review and accept supplier bids directly.
- **Sample Request Workflow**: Automated paid-sample management system.
- **Trade Community**: Live interaction hub for verified users.

---

## 🔧 Maintenance
To verify your API keys or debug connectivity, check the `backend/routes/` files for console logs. The platform uses direct REST API calls for maximum stability.

**Happy Trading!** 🚢
