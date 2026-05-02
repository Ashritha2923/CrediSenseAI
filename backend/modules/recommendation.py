"""
Module 7: Loan Recommendation Engine
Decision logic with transparent conditions
"""


def recommend(
    final_score:      int,
    loan_requested:   float,
    revenue:          float,
    debt:             float,
    collateral:       float,
) -> dict:

    if final_score >= 75:
        decision         = "APPROVED"
        recommended_loan = loan_requested
        interest_rate    = round(9.5 + (100 - final_score) * 0.05, 1)
        conditions       = []

    elif final_score >= 55:
        decision         = "CONDITIONAL APPROVAL"
        recommended_loan = round(loan_requested * 0.7, 1)
        interest_rate    = round(11.5 + (70 - final_score) * 0.1, 1)
        conditions       = [
            "Additional collateral or third-party guarantee required",
            "Quarterly financial monitoring covenant",
            "Escrow account for loan repayments",
        ]

    else:
        decision         = "REJECTED"
        recommended_loan = 0
        interest_rate    = None
        conditions       = [
            "Risk score below minimum threshold (55)",
            "Recommend reapplication after 12 months",
            "Improve financial metrics and resolve litigations first",
        ]

    ltv = round(recommended_loan / max(collateral, 0.001) * 100, 1)
    max_eligible = round(min(loan_requested * 1.2, revenue * 0.6), 1)

    return {
        "decision":            decision,
        "recommended_loan_cr": recommended_loan,
        "interest_rate_pct":   interest_rate,
        "max_eligible_cr":     max_eligible,
        "ltv_pct":             ltv,
        "conditions":          conditions,
    }
