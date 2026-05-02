"""
Module 5: Sector Intelligence Engine
India-specific sector risk profiles
"""

SECTOR_MAP = {
    "Textile Manufacturing": {
        "base_risk": 40,
        "outlook": "Positive — government export incentives boosting demand",
        "headwinds": ["Raw material cost increase", "Global demand slowdown risks"],
    },
    "NBFC": {
        "base_risk": 65,
        "outlook": "Cautious — RBI tightening NBFC regulations in 2024",
        "headwinds": ["RBI NBFC guidelines 2024", "Liquidity constraints", "Rising NPA concerns"],
    },
    "Infrastructure": {
        "base_risk": 55,
        "outlook": "Positive — government capex at record highs",
        "headwinds": ["Project delay risks", "Commodity price volatility"],
    },
    "Pharmaceuticals": {
        "base_risk": 35,
        "outlook": "Stable — domestic demand strong, exports recovering",
        "headwinds": ["USFDA compliance risk", "Pricing pressure in generics"],
    },
    "IT Services": {
        "base_risk": 30,
        "outlook": "Positive — digital transformation demand sustained",
        "headwinds": ["Visa restrictions", "AI disruption risk", "Client budget cuts"],
    },
    "Steel & Metals": {
        "base_risk": 60,
        "outlook": "Mixed — China dumping concerns, domestic demand healthy",
        "headwinds": ["Import competition", "Energy costs", "Global slowdown"],
    },
    "FMCG": {
        "base_risk": 25,
        "outlook": "Stable — rural consumption growing steadily",
        "headwinds": ["Input cost inflation", "Intense competition"],
    },
    "Real Estate": {
        "base_risk": 70,
        "outlook": "Cautious — interest rate sensitive, inventory overhang",
        "headwinds": ["High inventory in metros", "RERA compliance costs", "Rate sensitivity"],
    },
    "Agro Processing": {
        "base_risk": 45,
        "outlook": "Positive — government food processing push",
        "headwinds": ["Monsoon dependency", "Supply chain risks"],
    },
    "Logistics": {
        "base_risk": 40,
        "outlook": "Positive — e-commerce growth driving volumes",
        "headwinds": ["Fuel cost volatility", "Asset depreciation", "Competition from aggregators"],
    },
}


def analyze(sector: str) -> dict:
    config    = SECTOR_MAP.get(sector, {"base_risk": 50, "outlook": "Neutral", "headwinds": ["Market uncertainty"]})
    risk      = config["base_risk"]
    risk_level = "HIGH" if risk > 60 else "MEDIUM" if risk > 40 else "LOW"

    return {
        "sector":             sector,
        "sector_risk_level":  risk_level,
        "sector_risk_score":  risk,
        "sector_health_score": 100 - risk,
        "outlook":            config["outlook"],
        "key_headwinds":      config["headwinds"],
    }
