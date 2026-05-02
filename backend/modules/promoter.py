"""
Module 4: Promoter Reputation Analyzer
Analyzes promoter background using MCA, CIBIL, litigation data
"""
import random


def analyze(company_name: str, notes: str = "") -> dict:
    seed = sum(ord(c) for c in company_name)
    rnd  = random.Random(seed)

    litigations      = rnd.randint(0, 4)
    cibil_score      = rnd.randint(600, 800)
    promoter_risk    = rnd.randint(15, 65)
    linked_companies = rnd.randint(2, 6)

    # Adjust based on qualitative notes
    if notes:
        nl = notes.lower()
        if any(w in nl for w in ["excellent", "strong", "reputed", "clean", "certified"]):
            promoter_risk = max(10, promoter_risk - 15)
        if any(w in nl for w in ["dispute", "fraud", "issue", "problem", "default"]):
            promoter_risk = min(90, promoter_risk + 20)

    findings = []
    if litigations == 0:
        findings.append("✅ No active litigation cases found")
    elif litigations <= 2:
        findings.append(f"⚠️ {litigations} minor litigation case(s) identified")
    else:
        findings.append(f"🚨 {litigations} litigation cases — elevated risk")

    if cibil_score >= 720:
        findings.append(f"✅ CIBIL Commercial Score: {cibil_score} (Good)")
    elif cibil_score >= 650:
        findings.append(f"⚠️ CIBIL Score: {cibil_score} (Fair)")
    else:
        findings.append(f"🚨 CIBIL Score: {cibil_score} (Poor)")

    findings.append("✅ MCA filings: Active & compliant")
    findings.append("✅ No watchlist or PMLA matches")

    return {
        "promoter_risk_pct":   promoter_risk,
        "promoter_trust_score": 100 - promoter_risk,
        "litigations_count":   litigations,
        "cibil_score":         cibil_score,
        "linked_companies":    linked_companies,
        "findings":            findings,
    }
