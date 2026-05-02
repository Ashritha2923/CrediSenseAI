"""
Module 6: Explainable Credit Risk Model
Transparent weighted scoring with factor breakdown
"""


def score(
    financial_score:  int,
    fraud_score:      int,
    promoter_score:   int,
    sector_score:     int,
    litigation_score: int,
    collateral_ratio: float,
    notes:            str = "",
) -> dict:

    weights = {
        "financial":   0.35,
        "fraud":       0.25,
        "promoter":    0.20,
        "sector":      0.10,
        "litigation":  0.10,
    }

    base = (
        financial_score  * weights["financial"]  +
        fraud_score      * weights["fraud"]       +
        promoter_score   * weights["promoter"]    +
        sector_score     * weights["sector"]      +
        litigation_score * weights["litigation"]
    )

    # Collateral adjustment
    if collateral_ratio >= 1.5:
        base = min(100, base + 5)
    elif collateral_ratio < 0.8:
        base = max(0,   base - 8)

    # Qualitative notes adjustment
    if notes:
        nl = notes.lower()
        pos = sum(1 for w in ["capacity", "export", "contract", "certified", "growth", "profitable"] if w in nl)
        neg = sum(1 for w in ["delay", "dispute", "loss", "shutdown", "default"] if w in nl)
        base = min(100, max(0, base + pos * 1.5 - neg * 3))

    final      = round(base)
    confidence = min(96, max(60, round(72 + (final - 50) * 0.4)))

    factors = [
        {"factor": "Financial Performance", "weight": 35, "score": financial_score,  "contribution": round(financial_score  * 0.35)},
        {"factor": "Fraud Safety (GST)",    "weight": 25, "score": fraud_score,      "contribution": round(fraud_score      * 0.25)},
        {"factor": "Promoter Integrity",    "weight": 20, "score": promoter_score,   "contribution": round(promoter_score   * 0.20)},
        {"factor": "Sector Outlook",        "weight": 10, "score": sector_score,     "contribution": round(sector_score     * 0.10)},
        {"factor": "Legal Safety",          "weight": 10, "score": litigation_score, "contribution": round(litigation_score * 0.10)},
    ]

    return {
        "final_score":           final,
        "confidence_pct":        confidence,
        "factor_contributions":  factors,
        "interpretation":        "Strong" if final >= 75 else "Moderate" if final >= 55 else "Weak",
    }
