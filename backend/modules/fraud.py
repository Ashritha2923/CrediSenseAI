"""
Module 3: Fraud Risk Analyzer
Detects GST manipulation and circular trading — India-specific
"""


def analyze(gstr3b: float, gstr2a: float, revenue: float) -> dict:
    variance_pct = abs(gstr3b - gstr2a) / max(gstr3b, 0.001) * 100

    if variance_pct > 30:
        risk_level = "HIGH"
        reason = f"GSTR-3B vs GSTR-2A variance of {variance_pct:.1f}% — possible revenue inflation or circular trading."
    elif variance_pct > 15:
        risk_level = "MEDIUM"
        reason = f"GSTR variance of {variance_pct:.1f}% is borderline. Recommend further verification."
    else:
        risk_level = "LOW"
        reason = "GST filings are consistent. No material discrepancies detected."

    gst_revenue_ratio = gstr3b / max(revenue, 0.001)
    if gst_revenue_ratio < 0.7 or gst_revenue_ratio > 1.5:
        risk_level = "HIGH"
        reason += " GST turnover significantly misaligned with stated revenue."

    safety_score = 80 if risk_level == "LOW" else 50 if risk_level == "MEDIUM" else 20

    return {
        "fraud_risk_level":    risk_level,
        "gstr3b_revenue":      round(gstr3b, 2),
        "gstr2a_invoice":      round(gstr2a, 2),
        "variance_pct":        round(variance_pct, 2),
        "fraud_safety_score":  safety_score,
        "circular_trading_flag": variance_pct > 35,
        "reason":              reason,
    }
