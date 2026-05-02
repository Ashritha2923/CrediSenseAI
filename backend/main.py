"""
CrediSense AI — FastAPI Backend
================================
Run with: uvicorn main:app --reload --port 8000
API docs: http://localhost:8000/docs
"""

import random
import hashlib
import secrets
from datetime import datetime
from typing import List, Optional

from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel

from modules import parser, financial, fraud, promoter, sector, scoring, recommendation, cam

# ── App ───────────────────────────────────────────────────────────────
app = FastAPI(title="CrediSense AI", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Auth ──────────────────────────────────────────────────────────────
USERS = {
    "admin@credisense.ai":   {"id": 1, "name": "Arjun Mehta",  "role": "Admin",          "avatar": "AM", "department": "Credit Risk",      "password_hash": hashlib.sha256(b"admin123").hexdigest()},
    "officer@credisense.ai": {"id": 2, "name": "Priya Sharma", "role": "Credit Officer", "avatar": "PS", "department": "Corporate Lending", "password_hash": hashlib.sha256(b"officer123").hexdigest()},
    "analyst@credisense.ai": {"id": 3, "name": "Rohan Verma",  "role": "Analyst",        "avatar": "RV", "department": "Risk Analytics",    "password_hash": hashlib.sha256(b"analyst123").hexdigest()},
}
TOKENS: dict[str, str] = {}
security = HTTPBearer(auto_error=False)


# ── Schemas ───────────────────────────────────────────────────────────
class LoginRequest(BaseModel):
    email: str
    password: str

class AnalysisRequest(BaseModel):
    company_name:      str
    sector:            str
    loan_amount:       float
    collateral_value:  float
    qualitative_notes: Optional[str] = ""
    revenue:           Optional[float] = None
    profit:            Optional[float] = None
    debt:              Optional[float] = None
    gstr3b:            Optional[float] = None
    gstr2a:            Optional[float] = None

class ChatRequest(BaseModel):
    question:      str
    analysis_data: dict


# ── Core Analysis Orchestrator ────────────────────────────────────────
def run_analysis(
    company_name:     str,
    sector_name:      str,
    loan_amount:      float,
    collateral_value: float,
    notes:            str   = "",
    revenue:          float = None,
    profit:           float = None,
    debt:             float = None,
    gstr3b:           float = None,
    gstr2a:           float = None,
) -> dict:

    # Synthetic fallback if data not provided
    rnd = random.Random(sum(ord(c) for c in company_name))
    if revenue is None: revenue = round(rnd.uniform(5, 20), 2)
    if profit  is None: profit  = round(revenue * rnd.uniform(0.06, 0.18), 2)
    if debt    is None: debt    = round(revenue * rnd.uniform(0.20, 0.55), 2)
    if gstr3b  is None: gstr3b  = round(revenue * rnd.uniform(0.85, 1.10), 2)
    if gstr2a  is None: gstr2a  = round(gstr3b  * rnd.uniform(0.65, 1.02), 2)

    fin_result      = financial.analyze(revenue, profit, debt)
    fraud_result    = fraud.analyze(gstr3b, gstr2a, revenue)
    promoter_result = promoter.analyze(company_name, notes)
    sector_result   = sector.analyze(sector_name)

    litigation_score = max(0, 100 - promoter_result["litigations_count"] * 20)
    collateral_ratio = collateral_value / max(loan_amount, 0.001)

    score_result = scoring.score(
        financial_score  = fin_result["financial_stability_score"],
        fraud_score      = fraud_result["fraud_safety_score"],
        promoter_score   = promoter_result["promoter_trust_score"],
        sector_score     = sector_result["sector_health_score"],
        litigation_score = litigation_score,
        collateral_ratio = collateral_ratio,
        notes            = notes,
    )

    rec_result = recommendation.recommend(
        final_score    = score_result["final_score"],
        loan_requested = loan_amount,
        revenue        = revenue,
        debt           = debt,
        collateral     = collateral_value,
    )

    # Risk timeline (2020–2024)
    final = score_result["final_score"]
    timeline = []
    for i, year in enumerate([2020, 2021, 2022, 2023, 2024]):
        yr_score = max(15, min(95, final + rnd.randint(-15, -3) + i * rnd.randint(2, 8) - 20))
        timeline.append({
            "year":    year,
            "score":   yr_score,
            "label":   "Low Risk" if yr_score >= 75 else "Medium Risk" if yr_score >= 55 else "High Risk",
            "revenue": round(revenue * (0.6 + i * 0.1), 2),
        })
    timeline[-1]["score"]   = final
    timeline[-1]["revenue"]  = revenue

    return {
        "company":           company_name,
        "sector":            sector_name,
        "loan_amount":       loan_amount,
        "collateral_value":  collateral_value,
        "revenue":           revenue,
        "profit":            profit,
        "debt":              debt,
        "gstr3b":            gstr3b,
        "gstr2a":            gstr2a,
        "financial_analysis":  fin_result,
        "fraud_analysis":      fraud_result,
        "promoter_analysis":   promoter_result,
        "sector_analysis":     sector_result,
        "credit_score":        score_result,
        "recommendation":      rec_result,
        "risk_timeline":       timeline,
        "generated_at":        datetime.now().isoformat(),
    }


# ── Auth Routes ───────────────────────────────────────────────────────
@app.post("/auth/login")
async def login(req: LoginRequest):
    user = USERS.get(req.email)
    if not user or user["password_hash"] != hashlib.sha256(req.password.encode()).hexdigest():
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = secrets.token_urlsafe(32)
    TOKENS[token] = req.email
    return {"token": token, "user": {k: v for k, v in user.items() if k != "password_hash"}}

@app.post("/auth/logout")
async def logout(creds: HTTPAuthorizationCredentials = security):
    if creds and creds.credentials in TOKENS:
        del TOKENS[creds.credentials]
    return {"status": "logged out"}

@app.get("/auth/me")
async def get_me(creds: HTTPAuthorizationCredentials = security):
    if not creds or creds.credentials not in TOKENS:
        raise HTTPException(status_code=401, detail="Not authenticated")
    email = TOKENS[creds.credentials]
    return {k: v for k, v in USERS[email].items() if k != "password_hash"}


# ── Analysis Routes ───────────────────────────────────────────────────
@app.post("/analyze")
async def analyze(req: AnalysisRequest):
    """Full credit analysis without document upload."""
    return run_analysis(
        company_name     = req.company_name,
        sector_name      = req.sector,
        loan_amount      = req.loan_amount,
        collateral_value = req.collateral_value,
        notes            = req.qualitative_notes or "",
        revenue          = req.revenue,
        profit           = req.profit,
        debt             = req.debt,
        gstr3b           = req.gstr3b,
        gstr2a           = req.gstr2a,
    )


@app.post("/analyze/with-documents")
async def analyze_with_documents(
    company_name:      str   = Form(...),
    sector:            str   = Form(...),
    loan_amount:       float = Form(...),
    collateral_value:  float = Form(...),
    qualitative_notes: str   = Form(""),
    documents: List[UploadFile] = File(default=[]),
):
    """Full analysis with document parsing."""
    extracted = {}
    for doc in documents:
        fname = doc.filename.lower()
        data  = await doc.read()
        parsed = {}
        if fname.endswith(".pdf"):
            r = parser.parse_pdf(data)
            parsed = {k: v for k, v in r.items() if v is not None and k != "raw_text"}
            if r.get("gst_data"):
                if r["gst_data"].get("gstr3b"): parsed["gstr3b"] = r["gst_data"]["gstr3b"]
                if r["gst_data"].get("gstr2a"): parsed["gstr2a"] = r["gst_data"]["gstr2a"]
        elif fname.endswith(".csv"):
            parsed = {k: v for k, v in parser.parse_csv(data).items() if v is not None}
        elif fname.endswith((".xlsx", ".xls")):
            parsed = {k: v for k, v in parser.parse_excel(data).items() if v is not None}
        elif fname.endswith(".json"):
            parsed = {k: v for k, v in parser.parse_json(data).items() if v is not None}
        extracted.update(parsed)

    return run_analysis(
        company_name     = company_name,
        sector_name      = sector,
        loan_amount      = loan_amount,
        collateral_value = collateral_value,
        notes            = qualitative_notes,
        **extracted,
    )


# ── Chat Route ────────────────────────────────────────────────────────
@app.post("/chat")
async def chat(req: ChatRequest):
    """AI Credit Assistant — answers questions about the analysis."""
    q   = req.question.lower()
    d   = req.analysis_data
    rec = d.get("recommendation", {})
    fin = d.get("financial_analysis", {})
    fr  = d.get("fraud_analysis", {})
    pro = d.get("promoter_analysis", {})
    sec = d.get("sector_analysis", {})
    sc  = d.get("credit_score", {})
    comp     = d.get("company", "The company")
    decision = rec.get("decision", "N/A")

    if any(w in q for w in ["reject", "why not", "denied"]):
        if decision == "REJECTED":
            weak = [f for f in sc.get("factor_contributions", []) if f["score"] < 55]
            reasons = "\n".join(f"• {f['factor']}: {f['score']}/100" for f in weak) or "• Overall score below threshold (55)"
            reply = f"The loan for {comp} was REJECTED due to:\n\n{reasons}\n\nFinal Score: {sc.get('final_score')}/100 (minimum required: 55)"
        else:
            reply = f"The loan was not rejected — decision is {decision} (score: {sc.get('final_score')}/100)."

    elif any(w in q for w in ["fraud", "gst", "gstr", "circular"]):
        reply = (
            f"Fraud Risk Analysis — {comp}:\n\n"
            f"• Risk Level: {fr.get('fraud_risk_level')}\n"
            f"• GSTR-3B Revenue: ₹{fr.get('gstr3b_revenue')} Cr\n"
            f"• GSTR-2A Invoices: ₹{fr.get('gstr2a_invoice')} Cr\n"
            f"• Variance: {fr.get('variance_pct')}%\n"
            f"• Circular Trading: {'Flagged ⚠️' if fr.get('circular_trading_flag') else 'Not detected ✅'}\n\n"
            f"{fr.get('reason')}"
        )

    elif any(w in q for w in ["risk", "score", "breakdown", "factor"]):
        lines = "\n".join(
            f"• {f['factor']} ({f['weight']}% weight): {f['score']}/100 → {f['contribution']} pts"
            for f in sc.get("factor_contributions", [])
        )
        reply = (
            f"Risk Score Breakdown — {comp}:\n\n"
            f"Final Score: {sc.get('final_score')}/100  |  Confidence: {sc.get('confidence_pct')}%\n"
            f"Interpretation: {sc.get('interpretation')}\n\n"
            f"{lines}"
        )

    elif any(w in q for w in ["loan", "recommend", "approve", "amount", "interest"]):
        conds = "\n".join(f"• {c}" for c in rec.get("conditions", []))
        reply = (
            f"Loan Recommendation — {comp}:\n\n"
            f"• Decision: {decision}\n"
            f"• Recommended: ₹{rec.get('recommended_loan_cr')} Cr\n"
            f"• Interest Rate: {rec.get('interest_rate_pct')}% p.a.\n"
            f"• LTV: {rec.get('ltv_pct')}%\n"
            + (f"\nConditions:\n{conds}" if conds else "")
        )

    elif any(w in q for w in ["promoter", "director", "cibil", "litigation"]):
        findings = "\n".join(f"• {f}" for f in pro.get("findings", []))
        reply = (
            f"Promoter Analysis — {comp}:\n\n"
            f"• Trust Score: {pro.get('promoter_trust_score')}/100\n"
            f"• Risk: {pro.get('promoter_risk_pct')}%\n"
            f"• CIBIL: {pro.get('cibil_score')}\n"
            f"• Litigations: {pro.get('litigations_count')}\n"
            f"• Linked Companies: {pro.get('linked_companies')}\n\n"
            f"Findings:\n{findings}"
        )

    elif any(w in q for w in ["sector", "industry", "outlook"]):
        headwinds = "\n".join(f"• {h}" for h in sec.get("key_headwinds", []))
        reply = (
            f"Sector Intelligence — {d.get('sector')}:\n\n"
            f"• Risk Level: {sec.get('sector_risk_level')}\n"
            f"• Outlook: {sec.get('outlook')}\n\n"
            f"Key Headwinds:\n{headwinds}"
        )

    elif any(w in q for w in ["financial", "revenue", "profit", "debt", "margin"]):
        reply = (
            f"Financial Analysis — {comp}:\n\n"
            f"• Revenue: ₹{d.get('revenue')} Cr\n"
            f"• Net Profit: ₹{d.get('profit')} Cr\n"
            f"• Total Debt: ₹{d.get('debt')} Cr\n"
            f"• Profit Margin: {fin.get('profit_margin_pct')}%\n"
            f"• Debt Ratio: {fin.get('debt_ratio')}\n"
            f"• Interest Coverage: {fin.get('interest_coverage')}x\n"
            f"• Financial Score: {fin.get('financial_stability_score')}/100 ({fin.get('assessment')})"
        )

    else:
        reply = (
            f"Summary — {comp}:\n\n"
            f"• Risk Score: {sc.get('final_score')}/100 ({sc.get('interpretation')})\n"
            f"• Confidence: {sc.get('confidence_pct')}%\n"
            f"• Decision: {decision}\n"
            f"• Fraud Risk: {fr.get('fraud_risk_level')}\n"
            f"• Promoter Trust: {pro.get('promoter_trust_score')}/100\n"
            f"• Sector Risk: {sec.get('sector_risk_level')}\n\n"
            "Ask me about: fraud, risk breakdown, loan recommendation, promoter, sector, or financials."
        )

    return {"answer": reply, "question": req.question}


# ── Scenario Simulator ────────────────────────────────────────────────
@app.post("/scenario")
async def scenario(data: dict):
    loan       = data.get("loan_amount", 5)
    collateral = data.get("collateral", 1)
    base_score = data.get("final_score", 60)
    scenarios  = []
    for mult in [0.5, 0.75, 1.0, 1.25, 1.5, 2.0]:
        test_loan   = round(loan * mult, 1)
        default_prob = min(95, round((100 - base_score) * mult * 1.15))
        ltv          = round(test_loan / max(collateral, 0.001) * 100, 1)
        scenarios.append({
            "loan_amount":       test_loan,
            "default_probability": default_prob,
            "ltv_pct":           ltv,
            "viable":            default_prob < 35 and ltv < 90,
        })
    return {"scenarios": scenarios}


# ── CAM Download Routes ───────────────────────────────────────────────
@app.post("/generate-cam")
async def generate_cam_pdf(analysis: dict):
    try:
        path = cam.generate_pdf(analysis)
        comp = analysis.get("company", "Report").replace(" ", "_")
        return FileResponse(path, media_type="application/pdf", filename=f"CAM_{comp}.pdf")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/generate-cam-docx")
async def generate_cam_docx(analysis: dict):
    try:
        path = cam.generate_docx(analysis)
        comp = analysis.get("company", "Report").replace(" ", "_")
        return FileResponse(
            path,
            media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            filename=f"CAM_{comp}.docx",
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/generate-cam-excel")
async def generate_cam_excel(analysis: dict):
    try:
        path = cam.generate_excel(analysis)
        comp = analysis.get("company", "Report").replace(" ", "_")
        return FileResponse(
            path,
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            filename=f"CAM_{comp}.xlsx",
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ── Health ────────────────────────────────────────────────────────────
@app.get("/")
def root():
    return {"status": "CrediSense AI is running", "version": "2.0.0"}

@app.get("/health")
def health():
    return {"status": "healthy", "timestamp": datetime.now().isoformat()}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
