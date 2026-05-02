"""
Module 2: Financial Analysis Engine
Calculates ratios and financial stability score
"""


def analyze(revenue: float, profit: float, debt: float) -> dict:
    if not revenue or revenue == 0:
        return {"error": "Revenue cannot be zero"}

    debt_ratio        = round(debt / revenue, 3)
    profit_margin     = round((profit / revenue) * 100, 2)
    interest_coverage = round(profit / max(debt * 0.09, 0.001), 2)

    score = 0

    # Profit margin scoring
    if profit_margin > 15:   score += 30
    elif profit_margin > 10: score += 22
    elif profit_margin > 5:  score += 14
    else:                    score += 5

    # Debt ratio scoring
    if debt_ratio < 0.3:   score += 30
    elif debt_ratio < 0.5: score += 20
    elif debt_ratio < 0.7: score += 10
    else:                  score += 2

    # Revenue size scoring
    if revenue > 20:   score += 20
    elif revenue > 10: score += 14
    elif revenue > 5:  score += 8
    else:              score += 4

    # Interest coverage scoring
    if interest_coverage > 3:   score += 20
    elif interest_coverage > 1.5: score += 12
    else:                         score += 4

    final = min(100, score)

    return {
        "debt_ratio":              debt_ratio,
        "profit_margin_pct":       profit_margin,
        "interest_coverage":       interest_coverage,
        "financial_stability_score": final,
        "assessment":              "Strong" if final > 70 else "Moderate" if final > 50 else "Weak",
    }
