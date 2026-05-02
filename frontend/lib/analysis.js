// ─────────────────────────────────────────────────────────────────────
// lib/analysis.js
// Core analysis engine + demo company presets
// ─────────────────────────────────────────────────────────────────────

export const SECTOR_OPTIONS = [
  "Textile Manufacturing", "NBFC", "Infrastructure", "Pharmaceuticals",
  "IT Services", "Steel & Metals", "FMCG", "Real Estate", "Agro Processing", "Logistics",
];

// ── Demo Company Presets (real Indian companies) ──────────────────────
export const DEMO_COMPANIES = [
  {
    id: 1,
    company:    "Welspun India Ltd",
    sector:     "Textile Manufacturing",
    loan:       12,
    collateral: 18,
    notes:      "Leading home textile exporter. Strong US and EU client base. ISO certified. Factory at 90% capacity.",
    tag:        "APPROVED",
    tagColor:   "#00E676",
    description: "India's largest home textile company, major US retailer contracts",
  },
  {
    id: 2,
    company:    "IRB Infrastructure Developers",
    sector:     "Infrastructure",
    loan:       50,
    collateral: 60,
    notes:      "Toll road BOT operator. Multiple NHAI projects. Some project delays reported in Q3.",
    tag:        "CONDITIONAL",
    tagColor:   "#FF9B00",
    description: "BOT toll road operator, NHAI backed projects across India",
  },
  {
    id: 3,
    company:    "Muthoot Finance Ltd",
    sector:     "NBFC",
    loan:       30,
    collateral: 25,
    notes:      "Gold loan NBFC. RBI inspection flagged minor KYC issues. High NPA in unsecured segment.",
    tag:        "REJECTED",
    tagColor:   "#FF4D6D",
    description: "India's largest gold loan NBFC, pan-India operations",
  },
  {
    id: 4,
    company:    "Sun Pharmaceutical Industries",
    sector:     "Pharmaceuticals",
    loan:       20,
    collateral: 35,
    notes:      "US FDA approved facilities. Strong branded generics portfolio. Export growth at 18% YoY.",
    tag:        "APPROVED",
    tagColor:   "#00E676",
    description: "India's largest pharma company, strong US generics business",
  },
  {
    id: 5,
    company:    "Adani Logistics Ltd",
    sector:     "Logistics",
    loan:       25,
    collateral: 30,
    notes:      "Integrated logistics with port assets. Growing e-commerce volumes. Expansion in tier-2 cities.",
    tag:        "CONDITIONAL",
    tagColor:   "#FF9B00",
    description: "Port-based logistics arm of Adani Group, pan-India warehousing",
  },
];

// ── Seeded RNG (deterministic per company name) ───────────────────────
function seededRandom(seed) {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function makeRng(name) {
  const seed = name.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  return seededRandom(seed * 7 + 13);
}

// ── Main Analysis Engine ──────────────────────────────────────────────
export function generateAnalysis(company, loanAmount, collateral, sectorName, notes = "", overrides = {}) {
  const rng = makeRng(company);
  const r   = (min, max) => min + rng() * (max - min);
  const ri  = (min, max) => Math.floor(r(min, max + 1));

  const revenue  = overrides.revenue ?? parseFloat(r(5, 25).toFixed(2));
  const profit   = overrides.profit  ?? parseFloat((revenue * r(0.06, 0.20)).toFixed(2));
  const debt     = overrides.debt    ?? parseFloat((revenue * r(0.18, 0.55)).toFixed(2));
  const gstr3b   = overrides.gstr3b  ?? parseFloat((revenue * r(0.85, 1.10)).toFixed(2));
  const gstr2a   = overrides.gstr2a  ?? parseFloat((gstr3b  * r(0.65, 1.02)).toFixed(2));

  // ── Financial Scoring ──
  const debtRatio   = parseFloat((debt / revenue).toFixed(3));
  const margin      = parseFloat(((profit / revenue) * 100).toFixed(2));
  const icr         = parseFloat((profit / Math.max(debt * 0.09, 0.001)).toFixed(2));

  let finScore = 0;
  if (margin > 15)      finScore += 30;
  else if (margin > 10) finScore += 22;
  else if (margin > 5)  finScore += 14;
  else                  finScore += 5;
  if (debtRatio < 0.3)      finScore += 30;
  else if (debtRatio < 0.5) finScore += 20;
  else if (debtRatio < 0.7) finScore += 10;
  else                      finScore += 2;
  if (revenue > 20)      finScore += 20;
  else if (revenue > 10) finScore += 14;
  else if (revenue > 5)  finScore += 8;
  else                   finScore += 4;
  if (icr > 3)       finScore += 20;
  else if (icr > 1.5) finScore += 12;
  else               finScore += 4;
  finScore = Math.min(100, finScore);

  // ── Fraud Scoring ──
  const variancePct = Math.abs(gstr3b - gstr2a) / Math.max(gstr3b, 0.001) * 100;
  const fraudRisk   = variancePct > 30 ? "HIGH" : variancePct > 15 ? "MEDIUM" : "LOW";
  const fraudScore  = fraudRisk === "LOW" ? 80 : fraudRisk === "MEDIUM" ? 50 : 20;
  const fraudReason = fraudRisk === "LOW"
    ? "GST filings consistent. No material discrepancies detected."
    : fraudRisk === "MEDIUM"
    ? `GSTR variance of ${variancePct.toFixed(1)}% is borderline. Recommend verification.`
    : `GSTR-3B vs GSTR-2A variance of ${variancePct.toFixed(1)}% — possible revenue inflation.`;

  // ── Promoter Scoring ──
  let promoterRisk = ri(15, 65);
  const litigations = ri(0, 4);
  const cibil       = ri(600, 800);
  if (notes) {
    const nl = notes.toLowerCase();
    if (["excellent","strong","reputed","clean","certified"].some(w => nl.includes(w))) promoterRisk = Math.max(10, promoterRisk - 15);
    if (["dispute","fraud","issue","problem","default"].some(w => nl.includes(w)))      promoterRisk = Math.min(90, promoterRisk + 20);
  }
  const promoterScore = 100 - promoterRisk;
  const promoterFindings = [
    litigations === 0 ? "✅ No active litigation cases" : litigations <= 2 ? `⚠️ ${litigations} minor litigation case(s)` : `🚨 ${litigations} litigation cases`,
    cibil >= 720 ? `✅ CIBIL Score: ${cibil} (Good)` : cibil >= 650 ? `⚠️ CIBIL Score: ${cibil} (Fair)` : `🚨 CIBIL Score: ${cibil} (Poor)`,
    "✅ MCA filings: Active & compliant",
    "✅ No PMLA or watchlist matches",
  ];

  // ── Sector Scoring ──
  const SECTOR_MAP = {
    "Textile Manufacturing": { risk: 40, outlook: "Positive — government export incentives", headwinds: ["Raw material costs", "Global demand risks"] },
    "NBFC":                  { risk: 65, outlook: "Cautious — RBI tightening regulations",    headwinds: ["RBI NBFC guidelines 2024", "Rising NPAs"] },
    "Infrastructure":        { risk: 55, outlook: "Positive — record government capex",        headwinds: ["Project delays", "Commodity volatility"] },
    "Pharmaceuticals":       { risk: 35, outlook: "Stable — domestic demand strong",          headwinds: ["USFDA compliance", "Price pressure"] },
    "IT Services":           { risk: 30, outlook: "Positive — digital transformation demand", headwinds: ["Visa restrictions", "AI disruption"] },
    "Steel & Metals":        { risk: 60, outlook: "Mixed — China dumping concerns",            headwinds: ["Import competition", "Energy costs"] },
    "FMCG":                  { risk: 25, outlook: "Stable — rural consumption growing",        headwinds: ["Input inflation", "Competition"] },
    "Real Estate":           { risk: 70, outlook: "Cautious — rate sensitive market",          headwinds: ["High inventory", "RERA compliance"] },
    "Agro Processing":       { risk: 45, outlook: "Positive — food processing push",           headwinds: ["Monsoon dependency", "Supply chain"] },
    "Logistics":             { risk: 40, outlook: "Positive — e-commerce driving volumes",     headwinds: ["Fuel costs", "Asset depreciation"] },
  };
  const sec         = SECTOR_MAP[sectorName] ?? { risk: 50, outlook: "Neutral", headwinds: ["Market uncertainty"] };
  const sectorScore = 100 - sec.risk;
  const sectorRisk  = sec.risk > 60 ? "HIGH" : sec.risk > 40 ? "MEDIUM" : "LOW";

  // ── Litigation Score ──
  const litigationScore = Math.max(0, 100 - litigations * 20);

  // ── Final Credit Score ──
  const collateralRatio = collateral / Math.max(loanAmount, 0.001);
  let base = (
    finScore      * 0.35 +
    fraudScore    * 0.25 +
    promoterScore * 0.20 +
    sectorScore   * 0.10 +
    litigationScore * 0.10
  );
  if (collateralRatio >= 1.5) base = Math.min(100, base + 5);
  else if (collateralRatio < 0.8) base = Math.max(0, base - 8);
  if (notes) {
    const nl  = notes.toLowerCase();
    const pos = ["capacity","export","contract","certified","growth","profitable"].filter(w => nl.includes(w)).length;
    const neg = ["delay","dispute","loss","shutdown","default"].filter(w => nl.includes(w)).length;
    base = Math.min(100, Math.max(0, base + pos * 1.5 - neg * 3));
  }
  const finalScore = Math.round(base);
  const confidence = Math.min(96, Math.max(60, Math.round(72 + (finalScore - 50) * 0.4)));

  // ── Loan Decision ──
  let decision, recommendedLoan, interestRate, conditions;
  if (finalScore >= 75) {
    decision        = "APPROVED";
    recommendedLoan = loanAmount;
    interestRate    = parseFloat((9.5 + (100 - finalScore) * 0.05).toFixed(1));
    conditions      = [];
  } else if (finalScore >= 55) {
    decision        = "CONDITIONAL APPROVAL";
    recommendedLoan = parseFloat((loanAmount * 0.7).toFixed(1));
    interestRate    = parseFloat((11.5 + (70 - finalScore) * 0.1).toFixed(1));
    conditions      = [
      "Additional collateral or third-party guarantee required",
      "Quarterly financial monitoring covenant",
      "Escrow account for loan repayments",
    ];
  } else {
    decision        = "REJECTED";
    recommendedLoan = 0;
    interestRate    = null;
    conditions      = [
      "Risk score below minimum threshold (55)",
      "Reapply after 12 months",
      "Improve financials and resolve litigations first",
    ];
  }

  const ltv = parseFloat((recommendedLoan / Math.max(collateral, 0.001) * 100).toFixed(1));

  // ── Risk Timeline ──
  const rng2 = makeRng(company + "timeline");
  const r2   = (min, max) => min + rng2() * (max - min);
  const ri2  = (min, max) => Math.floor(r2(min, max + 1));
  const timeline = [2020, 2021, 2022, 2023, 2024].map((year, i) => {
    const s = Math.max(15, Math.min(95, finalScore + ri2(-15, -3) + i * ri2(2, 8) - 20));
    return { year, score: s, label: s >= 75 ? "Low Risk" : s >= 55 ? "Medium Risk" : "High Risk", revenue: parseFloat((revenue * (0.6 + i * 0.1)).toFixed(1)) };
  });
  timeline[4].score   = finalScore;
  timeline[4].revenue = revenue;

  // ── Benchmarks ──
  const rng3 = makeRng(company + "bench");
  const r3   = (min, max) => min + rng3() * (max - min);
  const benchmarks = [
    { metric: "Revenue Growth %",  company: parseFloat(r3(4, 18).toFixed(1)),  industry: parseFloat(r3(10, 15).toFixed(1)) },
    { metric: "Debt Ratio",        company: debtRatio,                           industry: parseFloat(r3(0.22, 0.35).toFixed(2)) },
    { metric: "Profit Margin %",   company: parseFloat(margin.toFixed(1)),       industry: parseFloat(r3(8, 16).toFixed(1)) },
    { metric: "Interest Coverage", company: parseFloat(icr.toFixed(1)),          industry: parseFloat(r3(2, 4).toFixed(1)) },
  ];

  // ── Scenarios ──
  const scenarios = [0.5, 0.75, 1.0, 1.25, 1.5, 2.0].map(mult => ({
    loan:        parseFloat((loanAmount * mult).toFixed(1)),
    defaultProb: Math.min(95, Math.round((100 - finalScore) * mult * 1.15)),
  }));

  // ── Promoter Network ──
  const linkedCompanies = ri(2, 6);
  const network = [
    { id: 1, name: company,                              type: "Applicant", risk: "Low",                                      x: 300, y: 180 },
    { id: 2, name: `${company.split(" ")[0]} Holdings`,  type: "Related",   risk: fraudRisk === "HIGH" ? "High" : "Low",      x: 140, y: 80  },
    { id: 3, name: `${company.split(" ")[0]} Exports`,   type: "Sister",    risk: "Low",                                      x: 460, y: 80  },
    { id: 4, name: "Alpha Capital Ventures",             type: "Promoter",  risk: promoterRisk > 50 ? "Medium" : "Low",       x: 140, y: 280 },
    { id: 5, name: "Global Trade Associates",            type: "Associate", risk: "Medium",                                   x: 460, y: 280 },
  ];

  // ── Litigation Heatmap ──
  const litigation = [
    { type: "Contract Disputes", count: litigations > 0 ? litigations - 1 : 0, severity: "medium" },
    { type: "Tax Disputes",      count: litigations > 2 ? 1 : 0,               severity: "high"   },
    { type: "Labor Issues",      count: ri(0, 1),                               severity: "low"    },
    { type: "IP Cases",          count: 0,                                      severity: "low"    },
  ];

  // ── Radar Data ──
  const radar = [
    { metric: "Financial",   value: finScore },
    { metric: "Fraud Safety",value: fraudScore },
    { metric: "Promoter",    value: promoterScore },
    { metric: "Sector",      value: sectorScore },
    { metric: "Legal",       value: litigationScore },
    { metric: "Collateral",  value: Math.min(100, Math.round(collateral / loanAmount * 70)) },
  ];

  // ── AI Narrative ──
  const narrative = `${company} demonstrates ${finalScore > 70 ? "strong" : finalScore > 55 ? "moderate" : "concerning"} financial fundamentals with revenue of ₹${revenue} Cr for FY2024. The debt-to-revenue ratio of ${debtRatio} is ${debtRatio < 0.35 ? "within acceptable limits, reflecting prudent leverage management" : "elevated compared to industry norms, warranting attention"}.

GST compliance analysis reveals ${fraudRisk === "LOW" ? "consistent filings with no material discrepancies between GSTR-3B and GSTR-2A" : `a ${variancePct.toFixed(0)}% variance between GSTR-3B and GSTR-2A, which warrants further scrutiny`}. Promoter background checks identified ${litigations} litigation matter${litigations !== 1 ? "s" : ""}, with ${litigations === 0 ? "no adverse findings on record" : "exposure that should be monitored"}.

The ${sectorName} sector presents ${sectorRisk.toLowerCase()} risk given current market dynamics. ${sec.outlook}.

${finalScore >= 75 ? "Overall credit profile supports loan approval with standard covenants." : finalScore >= 55 ? "Conditional approval recommended with enhanced monitoring and collateral requirements." : "Credit risk exceeds acceptable thresholds. Loan application should be declined pending material improvement in financials and resolution of risk factors."}`;

  // ── Factor Breakdown ──
  const factors = [
    { factor: "Financial Performance", weight: 35, score: finScore,       contribution: Math.round(finScore       * 0.35) },
    { factor: "Fraud Safety (GST)",    weight: 25, score: fraudScore,     contribution: Math.round(fraudScore     * 0.25) },
    { factor: "Promoter Integrity",    weight: 20, score: promoterScore,  contribution: Math.round(promoterScore  * 0.20) },
    { factor: "Sector Outlook",        weight: 10, score: sectorScore,    contribution: Math.round(sectorScore    * 0.10) },
    { factor: "Legal Safety",          weight: 10, score: litigationScore,contribution: Math.round(litigationScore* 0.10) },
  ];

  return {
    // Company info
    company, sector: sectorName, loanAmount, collateral, notes,
    // Financials
    revenue, profit, debt, gstr3b, gstr2a, debtRatio, margin, icr,
    // Risk scores
    finScore, fraudScore, promoterScore, sectorScore, litigationScore,
    finalScore, confidence,
    // Analysis details
    fraudRisk, fraudReason, variancePct: parseFloat(variancePct.toFixed(2)),
    promoterRisk, litigations, cibil, promoterFindings, linkedCompanies,
    sectorRisk, sectorOutlook: sec.outlook, sectorHeadwinds: sec.headwinds,
    // Decision
    decision, recommendedLoan, interestRate, ltv, conditions,
    // Visualizations
    timeline, benchmarks, scenarios, network, litigation, radar, factors,
    // Narrative
    narrative,
    // Metadata
    interpretation: finalScore >= 75 ? "Strong" : finalScore >= 55 ? "Moderate" : "Weak",
    financialAssessment: finScore > 70 ? "Strong" : finScore > 50 ? "Moderate" : "Weak",
  };
}
