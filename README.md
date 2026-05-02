
# ⚡ CrediSense AI — Intelligent Corporate Credit Decisioning

credit-risk  fintech  indian-banking  fastapi  nextjs  fraud-detection  
loan-appraisal  gst  recharts  ai  hackathon  credit-scoring

> Built for the **Intelli-Credit Challenge** Hackathon — Next-Gen Corporate Credit Appraisal for Indian Banking

CrediSense AI transforms a 2–3 week manual loan appraisal process into a 10–15 minute 
AI-driven decision — complete with fraud detection, risk scoring, promoter analysis, 
and a downloadable Credit Appraisal Memo (CAM).

---

## 🎯 Problem Statement
Indian banks spend weeks manually evaluating corporate loan applications — 
parsing PDFs, cross-checking GST filings, researching promoters, and writing 
CAM reports. CrediSense AI automates the entire pipeline end-to-end.

---

## ✨ Key Features

| Feature | Description |
|---|---|
| 📂 Multi-Format Input | Upload PDF, CSV, Excel, JSON — auto-extracts financial data |
| 🛡 Fraud Detection | GSTR-2A vs GSTR-3B mismatch analysis, circular trading detection |
| 📊 Risk Scoring | Weighted 5-dimension model: Financial, Fraud, Promoter, Sector, Legal |
| 🌐 Promoter Research | Director network graph, litigation heatmap, CIBIL, MCA compliance |
| 📈 Risk Timeline | 5-year credit risk trend with early warning signals |
| 🏭 Benchmarking | Industry comparison across 10 Indian sectors |
| 🎯 Loan Simulator | What-if default probability calculator |
| 📝 Auto CAM | AI-generated Credit Appraisal Memo with Five C's analysis |
| 💬 AI Assistant | Natural language Q&A on any part of the credit analysis |
| ⬇ Multi-Format Export | Download results as PDF, Excel (5 sheets), CSV, or JSON |

---

## 🏗 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js + React + Recharts + SheetJS |
| Backend | FastAPI (Python) |
| Document AI | pdfplumber + regex NLP |
| Scoring Engine | Custom weighted risk model |
| Report Generation | FPDF2 + python-docx |
| Auth | Token-based, in-memory (demo) |

---

## 🚀 Quick Start

### Backend
```bash
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### Frontend
```bash
npx create-next-app@latest frontend --app --no-typescript
cd frontend
npm install recharts xlsx
# Copy credisense_frontend.jsx → app/page.jsx
npm run dev
```

Open http://localhost:3000

---

## 🔐 Demo Credentials

| Role | Email | Password |
|---|---|---|
| Admin | admin@credisense.ai | admin123 |
| Credit Officer | officer@credisense.ai | officer123 |
| Analyst | analyst@credisense.ai | analyst123 |

---

## 📊 Risk Scoring Model
Final Score = Financial (35%) + Fraud Safety (25%) +
Promoter (20%) + Sector (10%) + Legal (10%)
≥ 75  →  APPROVED
55–74 →  CONDITIONAL APPROVAL
< 55  →  REJECTED


---

## 🗂 Project Structure

credisense/
├── frontend/
│   └── app/page.jsx          # Full React app (self-contained)
├── backend/
│   ├── main.py               # FastAPI backend (10 modules)
│   └── requirements.txt
├── README.md
└── SETUP_GUIDE.md


---

## 🏦 Indian Banking Context

- GSTR-2A vs GSTR-3B reconciliation for GST fraud detection  
- CIBIL commercial score integration  
- MCA (Ministry of Corporate Affairs) compliance checks  
- 10 India-specific sectors with tailored risk parameters  
- CAM format aligned with Indian bank appraisal standards  

---

*CrediSense AI — Intelli-Credit Hackathon | Built for Indian Corporate Lending*


