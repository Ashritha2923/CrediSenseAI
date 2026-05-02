# CrediSense AI — Full Stack Setup Guide

## Project Structure
```
credisense/
├── frontend/          (Next.js app)
│   ├── app/
│   │   ├── page.jsx   ← Main app (use credisense_frontend.jsx)
│   │   └── layout.js
│   ├── package.json
│   └── next.config.js
│
└── backend/           (FastAPI Python)
    ├── main.py        ← Backend (use backend_main.py)
    └── requirements.txt
```

---

## 1. Backend Setup (FastAPI)

```bash
cd backend

# Install dependencies
pip install fastapi uvicorn python-multipart pdfplumber \
            pandas numpy scikit-learn fpdf2 python-docx

# Run the server
uvicorn main:app --reload --port 8000
```

API available at: http://localhost:8000
Swagger docs at: http://localhost:8000/docs

---

## 2. Frontend Setup (Next.js)

```bash
npx create-next-app@latest frontend --app --no-typescript
cd frontend

# Install chart libraries
npm install recharts

# Copy credisense_frontend.jsx → app/page.jsx
# Then run:
npm run dev
```

Frontend at: http://localhost:3000

---

## 3. API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /analyze | Full analysis (no docs) |
| POST | /analyze/with-documents | Analysis + PDF upload |
| POST | /generate-cam | Download CAM PDF |
| POST | /scenario | Loan scenario simulator |
| GET  | /health | Health check |

---

## 4. Example API Call

```python
import requests

response = requests.post("http://localhost:8000/analyze", json={
    "company_name": "ABC Textiles Pvt Ltd",
    "sector": "Textile Manufacturing",
    "loan_amount": 5.0,
    "collateral_value": 6.5,
    "qualitative_notes": "Factory at 85% capacity. Strong export contracts."
})

result = response.json()
print(f"Decision: {result['recommendation']['decision']}")
print(f"Risk Score: {result['credit_score']['final_score']}/100")
```

---

## 5. Tech Stack Summary

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js + React + Recharts |
| Backend | FastAPI (Python) |
| Document AI | pdfplumber + regex NLP |
| ML Scoring | Custom weighted model |
| Report Gen | FPDF2 + python-docx |
| Dashboard | Recharts + custom SVG |

---

## 6. Evaluation Criteria Coverage

| Criterion | Implementation |
|-----------|---------------|
| Extraction Accuracy | pdfplumber + regex for Indian PDF formats |
| Research Depth | Sector intelligence + promoter analysis |
| Explainability | Weighted factor breakdown with % contributions |
| Indian Context Sensitivity | GSTR-2A vs 3B mismatch, CIBIL, MCA data |

---

## 7. Demo Walkthrough (For Judges)

1. Open http://localhost:3000
2. Click **"Try Demo Case"** (pre-fills ABC Textiles)
3. Click **"Run AI Credit Analysis"**
4. Watch the 8-step loading sequence (simulates real pipeline)
5. Explore tabs: Overview → Financials → Fraud → Timeline → Simulator → Chat
6. Ask the AI Assistant: *"Why was the loan approved?"*

---

*CrediSense AI — Hackathon: Intelli-Credit Challenge*
*Built for Indian corporate lending context*
