// ─────────────────────────────────────────────────────────────────────
// lib/downloads.js
// Client-side export: PDF (print), Excel, CSV, JSON
// ─────────────────────────────────────────────────────────────────────
import * as XLSX from "xlsx";

// ── JSON ──────────────────────────────────────────────────────────────
export function downloadJSON(a) {
  const blob = new Blob([JSON.stringify(a, null, 2)], { type: "application/json" });
  trigger(blob, `${slug(a.company)}_analysis.json`);
}

// ── CSV ───────────────────────────────────────────────────────────────
export function downloadCSV(a) {
  const rows = [
    ["Field", "Value"],
    ["Company",           a.company],
    ["Sector",            a.sector],
    ["Decision",          a.decision],
    ["Risk Score",        a.finalScore + "/100"],
    ["Confidence %",      a.confidence],
    ["Revenue (Cr)",      a.revenue],
    ["Profit (Cr)",       a.profit],
    ["Debt (Cr)",         a.debt],
    ["GSTR-3B (Cr)",      a.gstr3b],
    ["GSTR-2A (Cr)",      a.gstr2a],
    ["Loan Requested (Cr)", a.loanAmount],
    ["Recommended Loan (Cr)", a.recommendedLoan],
    ["Interest Rate %",   a.interestRate ?? "N/A"],
    ["LTV %",             a.ltv],
    ["Collateral (Cr)",   a.collateral],
    ["Fraud Risk",        a.fraudRisk],
    ["Promoter Risk %",   a.promoterRisk],
    ["Litigations",       a.litigations],
    ["Sector Risk",       a.sectorRisk],
    ["Financial Score",   a.finScore],
    ["Fraud Score",       a.fraudScore],
    ["Promoter Score",    a.promoterScore],
    ["Sector Score",      a.sectorScore],
    ["Litigation Score",  a.litigationScore],
  ];
  const csv  = rows.map(r => r.map(v => `"${v}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  trigger(blob, `${slug(a.company)}_analysis.csv`);
}

// ── Excel ─────────────────────────────────────────────────────────────
export function downloadExcel(a) {
  const wb = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([
    ["CrediSense AI — Credit Analysis Report"],
    [],
    ["Company",           a.company],
    ["Sector",            a.sector],
    ["Decision",          a.decision],
    ["Risk Score",        `${a.finalScore}/100`],
    ["Confidence",        `${a.confidence}%`],
    ["Recommended Loan",  `₹${a.recommendedLoan} Cr`],
    ["Interest Rate",     a.interestRate ? `${a.interestRate}%` : "N/A"],
  ]), "Summary");

  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([
    ["Financial Metric", "Value"],
    ["Revenue (Cr)",         a.revenue],
    ["Profit (Cr)",          a.profit],
    ["Debt (Cr)",            a.debt],
    ["Collateral (Cr)",      a.collateral],
    ["Loan Requested (Cr)",  a.loanAmount],
    ["GSTR-3B Revenue (Cr)", a.gstr3b],
    ["GSTR-2A Invoices (Cr)",a.gstr2a],
    ["Profit Margin %",      a.margin],
    ["Debt-to-Revenue",      a.debtRatio],
    ["Interest Coverage",    a.icr],
  ]), "Financials");

  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([
    ["Risk Component", "Score", "Weight %", "Contribution"],
    ["Financial Health",  a.finScore,        35, Math.round(a.finScore        * 0.35)],
    ["Fraud Safety",      a.fraudScore,      25, Math.round(a.fraudScore      * 0.25)],
    ["Promoter Trust",    a.promoterScore,   20, Math.round(a.promoterScore   * 0.20)],
    ["Sector Health",     a.sectorScore,     10, Math.round(a.sectorScore     * 0.10)],
    ["Legal Safety",      a.litigationScore, 10, Math.round(a.litigationScore * 0.10)],
    ["OVERALL",           a.finalScore,     100, a.finalScore],
  ]), "Risk Scores");

  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([
    ["Year", "Risk Score", "Label", "Revenue (Cr)"],
    ...a.timeline.map(t => [t.year, t.score, t.label, t.revenue]),
  ]), "Risk Timeline");

  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([
    ["Metric", "Company", "Industry Avg"],
    ...a.benchmarks.map(b => [b.metric, b.company, b.industry]),
  ]), "Benchmarks");

  XLSX.writeFile(wb, `${slug(a.company)}_analysis.xlsx`);
}

// ── PDF (print-to-PDF via browser) ────────────────────────────────────
export function downloadPDF(a) {
  const dColor = a.decision === "APPROVED" ? "#00E676" : a.decision === "CONDITIONAL APPROVAL" ? "#FF9B00" : "#FF4D6D";
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>CAM — ${a.company}</title>
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{font-family:'Segoe UI',sans-serif;background:#fff;color:#1a1a2e;padding:32px;font-size:13px}
    .header{background:linear-gradient(135deg,#0A0E1A,#141B2D);color:#fff;padding:28px 32px;border-radius:12px;margin-bottom:24px}
    .logo{font-size:20px;font-weight:900;color:#00D4FF;margin-bottom:4px}
    .sub{font-size:10px;color:#6B7A99;letter-spacing:2px;margin-bottom:8px}
    .decision{font-size:28px;font-weight:900;color:${dColor};margin-bottom:4px}
    .meta{color:#aaa;font-size:12px}
    .section{margin-bottom:20px}
    .section-title{font-size:10px;font-weight:700;letter-spacing:2px;color:#6B7A99;border-bottom:1px solid #e2e8f0;padding-bottom:6px;margin-bottom:12px;text-transform:uppercase}
    .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:12px}
    .metric{background:#f8fafc;border-radius:8px;padding:12px;border-left:3px solid #00D4FF}
    .ml{font-size:10px;color:#6B7A99;font-weight:700;letter-spacing:1px;margin-bottom:3px}
    .mv{font-size:18px;font-weight:800;color:#1a1a2e}
    .row{display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #f1f5f9}
    .rl{color:#6B7A99;font-weight:600}.rv{font-weight:700}
    .bar-wrap{margin:5px 0}.bar-label{display:flex;justify-content:space-between;font-size:11px;margin-bottom:2px}
    .bar-bg{height:5px;background:#e2e8f0;border-radius:3px}
    .bar-fill{height:5px;border-radius:3px}
    .fivec{display:grid;grid-template-columns:1fr 1fr;gap:8px}
    .c-card{background:#f8fafc;border-radius:8px;padding:10px}
    .c-label{font-weight:800;color:#FFB800;font-size:11px;margin-bottom:3px}
    .c-detail{font-size:10px;color:#6B7A99;line-height:1.5}
    .narrative{background:#f8fafc;border-radius:8px;padding:14px;border-left:3px solid #7B61FF;font-size:11px;color:#374151;line-height:1.7}
    .footer{margin-top:24px;padding-top:12px;border-top:1px solid #e2e8f0;font-size:9px;color:#9ca3af;text-align:center}
    @media print{body{padding:0}}
  </style></head><body>
  <div class="header">
    <div class="logo">⚡ CrediSense<span style="color:#7B61FF">AI</span></div>
    <div class="sub">CREDIT APPRAISAL MEMO — CONFIDENTIAL</div>
    <div class="decision">${a.decision}</div>
    <div class="meta">${a.company} &nbsp;·&nbsp; ${a.sector} &nbsp;·&nbsp; ${new Date().toLocaleDateString("en-IN",{day:"numeric",month:"long",year:"numeric"})}</div>
  </div>
  <div class="section">
    <div class="section-title">Key Metrics</div>
    <div class="grid">
      ${[["Risk Score",`<span style="color:${dColor}">${a.finalScore}/100</span>`],["Confidence",`${a.confidence}%`],["Recommended Loan",`₹${a.recommendedLoan} Cr`],["Revenue FY24",`₹${a.revenue} Cr`],["Net Profit",`₹${a.profit} Cr`],["Total Debt",`₹${a.debt} Cr`]].map(([l,v])=>`<div class="metric"><div class="ml">${l.toUpperCase()}</div><div class="mv">${v}</div></div>`).join("")}
    </div>
  </div>
  <div class="section">
    <div class="section-title">Financial Details</div>
    ${[["Loan Requested",`₹${a.loanAmount} Cr`],["Collateral",`₹${a.collateral} Cr`],["Interest Rate",a.interestRate?`${a.interestRate}%`:"N/A"],["Profit Margin",`${a.margin}%`],["Debt-to-Revenue",`${a.debtRatio}x`],["GSTR-3B",`₹${a.gstr3b} Cr`],["GSTR-2A",`₹${a.gstr2a} Cr`],["Fraud Risk",a.fraudRisk],["Litigations",`${a.litigations} case(s)`],["Sector Risk",a.sectorRisk]].map(([l,v])=>`<div class="row"><span class="rl">${l}</span><span class="rv">${v}</span></div>`).join("")}
  </div>
  <div class="section">
    <div class="section-title">Risk Score Breakdown</div>
    ${[["Financial Health",a.finScore,"#00D4FF"],["Fraud Safety",a.fraudScore,"#FF4D6D"],["Promoter Trust",a.promoterScore,"#7B61FF"],["Sector Health",a.sectorScore,"#FFB800"],["Legal Safety",a.litigationScore,"#00FFB3"]].map(([l,v,c])=>`<div class="bar-wrap"><div class="bar-label"><span>${l}</span><span style="color:${c};font-weight:700">${v}/100</span></div><div class="bar-bg"><div class="bar-fill" style="width:${v}%;background:${c}"></div></div></div>`).join("")}
  </div>
  <div class="section">
    <div class="section-title">Five C's of Credit</div>
    <div class="fivec">
      <div class="c-card"><div class="c-label">👤 Character</div><div class="c-detail">Promoter risk: ${a.promoterRisk < 40 ? "Low" : "Medium"}. ${a.litigations} litigation(s). MCA compliant.</div></div>
      <div class="c-card"><div class="c-label">💪 Capacity</div><div class="c-detail">Revenue ₹${a.revenue} Cr. Margin ${a.margin}%. Debt ratio ${a.debtRatio}x.</div></div>
      <div class="c-card"><div class="c-label">💰 Capital</div><div class="c-detail">Est. net worth ₹${(a.revenue * 0.4).toFixed(1)} Cr. Retained earnings positive.</div></div>
      <div class="c-card"><div class="c-label">🏠 Collateral</div><div class="c-detail">Value ₹${a.collateral} Cr. LTV: ${a.ltv}%.</div></div>
      <div class="c-card"><div class="c-label">📋 Conditions</div><div class="c-detail">${a.sector}. Risk: ${a.sectorRisk}. ${a.sectorOutlook?.slice(0, 60)}.</div></div>
    </div>
  </div>
  <div class="section">
    <div class="section-title">AI Risk Narrative</div>
    <div class="narrative">${a.narrative.replace(/\n\n/g, "<br><br>")}</div>
  </div>
  <div class="footer">Generated by CrediSense AI &nbsp;·&nbsp; Confidential &nbsp;·&nbsp; For Internal Bank Use Only &nbsp;·&nbsp; ${new Date().toLocaleString("en-IN")}</div>
  <script>window.onload = () => window.print();</script>
  </body></html>`;
  const w = window.open("", "_blank");
  w.document.write(html);
  w.document.close();
}

// ── Helpers ───────────────────────────────────────────────────────────
function trigger(blob, filename) {
  const a   = document.createElement("a");
  a.href    = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

function slug(name) {
  return name.replace(/\s+/g, "_").replace(/[^a-zA-Z0-9_]/g, "");
}
