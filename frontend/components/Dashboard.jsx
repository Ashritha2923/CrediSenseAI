// ─────────────────────────────────────────────────────────────────────
// components/Dashboard.jsx
// Full analysis dashboard — all 9 tabs
// ─────────────────────────────────────────────────────────────────────
"use client";
import { useState, useRef } from "react";
import { C, GlowCard, ScoreRing, MetricCard, ProgressBar, Badge, decisionColor, GlowTick } from "./ui";

const CrossIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0 }}>
    <circle cx="8" cy="8" r="7" fill="#FF4D6D20" stroke="#FF4D6D" strokeWidth="1.2"/>
    <path d="M5.5 5.5 L10.5 10.5 M10.5 5.5 L5.5 10.5" stroke="#FF4D6D" strokeWidth="1.6" strokeLinecap="round"/>
  </svg>
);

const WarnIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0 }}>
    <path d="M8 2 L14.5 13.5 H1.5 Z" fill="#FF9B0020" stroke="#FF9B00" strokeWidth="1.2" strokeLinejoin="round"/>
    <path d="M8 6.5 V9.5" stroke="#FF9B00" strokeWidth="1.6" strokeLinecap="round"/>
    <circle cx="8" cy="11.5" r="0.8" fill="#FF9B00"/>
  </svg>
);

const AlertIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0 }}>
    <circle cx="8" cy="8" r="7" fill="#FF4D6D20" stroke="#FF4D6D" strokeWidth="1.2"/>
    <path d="M8 5 V9" stroke="#FF4D6D" strokeWidth="1.6" strokeLinecap="round"/>
    <circle cx="8" cy="11.2" r="0.8" fill="#FF4D6D"/>
  </svg>
);

// Parses promoter finding strings like "✅ No litigation" → icon + text
function FindingRow({ text }) {
  let icon, label;
  if (text.startsWith("✅")) {
    icon  = <GlowTick size={16} color="#00E676" />;
    label = text.replace("✅", "").trim();
  } else if (text.startsWith("⚠️")) {
    icon  = <WarnIcon size={16} />;
    label = text.replace("⚠️", "").trim();
  } else if (text.startsWith("🚨")) {
    icon  = <AlertIcon size={16} />;
    label = text.replace("🚨", "").trim();
  } else {
    icon  = null;
    label = text;
  }
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 0", borderBottom: "var(--fb)" }}>
      {icon}
      <span style={{ fontSize: 13, color: C.text }}>{label}</span>
    </div>
  );
}
import { downloadPDF, downloadExcel, downloadCSV, downloadJSON } from "../lib/downloads";
import {
  LineChart, Line, BarChart, Bar, RadarChart, Radar,
  PolarGrid, PolarAngleAxis, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from "recharts";

// ── Download dropdown ──────────────────────────────────────────────────
function DownloadBtn({ a }) {
  const [open, setOpen] = useState(false);
  const opts = [
    { label: "PDF Report",    icon: "📄", fn: () => downloadPDF(a)   },
    { label: "Excel (.xlsx)", icon: "📗", fn: () => downloadExcel(a) },
    { label: "CSV",           icon: "📊", fn: () => downloadCSV(a)   },
    { label: "JSON",          icon: "🔧", fn: () => downloadJSON(a)  },
  ];
  return (
    <div style={{ position: "relative" }}>
      <button onClick={() => setOpen(!open)} style={{ padding: "7px 16px", borderRadius: 8, border: `1px solid ${C.accent3}40`, background: `${C.accent3}10`, color: C.accent3, fontSize: 12, cursor: "pointer", fontWeight: 700, display: "flex", alignItems: "center", gap: 6 }}>
        ⬇ Download {open ? "▲" : "▼"}
      </button>
      {open && (
        <div style={{ position: "absolute", right: 0, top: "calc(100% + 6px)", background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 8, zIndex: 200, minWidth: 170, boxShadow: "0 8px 32px #00000080" }}>
          {opts.map(o => (
            <button key={o.label} onClick={() => { o.fn(); setOpen(false); }} style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "9px 12px", background: "transparent", border: "none", borderRadius: 8, color: C.text, fontSize: 13, cursor: "pointer", textAlign: "left" }}
              onMouseEnter={e => e.currentTarget.style.background = `${C.accent1}12`}
              onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
              <span style={{ fontSize: 16 }}>{o.icon}</span> {o.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Chat message ──────────────────────────────────────────────────────
function ChatMsg({ msg }) {
  const isUser = msg.role === "user";
  return (
    <div style={{ display: "flex", flexDirection: isUser ? "row-reverse" : "row", gap: 12, marginBottom: 16, alignItems: "flex-start" }}>
      <div style={{ width: 32, height: 32, borderRadius: "50%", flexShrink: 0, background: isUser ? `linear-gradient(135deg,${C.accent2},${C.accent1})` : `linear-gradient(135deg,${C.accent3},${C.accent1})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>{isUser ? "👤" : "🤖"}</div>
      <div style={{ maxWidth: "75%", padding: "12px 16px", borderRadius: 12, background: isUser ? `linear-gradient(135deg,${C.accent2}30,${C.accent1}20)` : C.surface, border: `1px solid ${isUser ? C.accent2 : C.border}40`, color: C.text, fontSize: 13, lineHeight: 1.6, whiteSpace: "pre-line" }}>{msg.content}</div>
    </div>
  );
}

// ── Main Dashboard ────────────────────────────────────────────────────
export default function Dashboard({ analysis: a, activeTab, setActiveTab, isGuest = false }) {
  const [scenarioLoan, setScenarioLoan] = useState(a.loanAmount);
  const [chatMessages, setChatMessages]  = useState([{ role: "assistant", content: `Analysis complete for **${a.company}**.\n\nRisk Score: ${a.finalScore}/100  |  Decision: ${a.decision}  |  Confidence: ${a.confidence}%\n\nAsk me anything about this credit assessment.` }]);
  const [chatInput,    setChatInput]     = useState("");
  const [chatLoading,  setChatLoading]   = useState(false);
  const chatRef = useRef(null);

  const dColor  = decisionColor(a.decision);
  const getDefaultRisk = (loan) => Math.min(95, Math.round((100 - a.finalScore) * (loan / a.loanAmount) * 1.2));

  const handleChat = async () => {
    if (!chatInput.trim()) return;
    const userMsg = chatInput.trim();
    setChatInput("");
    const msgs = [...chatMessages, { role: "user", content: userMsg }];
    setChatMessages(msgs);
    setChatLoading(true);
    await new Promise(r => setTimeout(r, 800));

    const q = userMsg.toLowerCase();
    let reply;
    if (q.includes("reject") || q.includes("why not"))
      reply = a.decision === "REJECTED"
        ? `The loan was REJECTED due to:\n\n• Risk score: ${a.finalScore}/100 (minimum: 55)\n${a.fraudRisk !== "LOW" ? "• Fraud risk detected in GST filings\n" : ""}${a.litigations > 2 ? "• High litigation exposure\n" : ""}${a.sectorRisk === "HIGH" ? "• Adverse sector outlook\n" : ""}• Financial performance below benchmark`
        : `Loan was NOT rejected — decision is ${a.decision} (score: ${a.finalScore}/100).`;
    else if (q.includes("fraud") || q.includes("gst"))
      reply = `GST Fraud Analysis:\n\n• GSTR-3B Revenue: ₹${a.gstr3b} Cr\n• GSTR-2A Invoices: ₹${a.gstr2a} Cr\n• Variance: ${a.variancePct}%\n• Fraud Risk: ${a.fraudRisk}\n\n${a.fraudReason}`;
    else if (q.includes("risk") || q.includes("score") || q.includes("breakdown"))
      reply = `Risk Score Breakdown:\n\n• Financial Health:  ${a.finScore}/100 (35% weight)\n• Fraud Safety:      ${a.fraudScore}/100 (25% weight)\n• Promoter Trust:    ${a.promoterScore}/100 (20% weight)\n• Sector Health:     ${a.sectorScore}/100 (10% weight)\n• Legal Safety:      ${a.litigationScore}/100 (10% weight)\n\n📊 Final Score: ${a.finalScore}/100  |  Confidence: ${a.confidence}%`;
    else if (q.includes("promoter") || q.includes("director"))
      reply = `Promoter Analysis:\n\n• Risk: ${a.promoterRisk}%  |  Trust Score: ${a.promoterScore}/100\n• CIBIL: ${a.cibil}\n• Litigations: ${a.litigations}\n• Linked Companies: ${a.linkedCompanies}\n\n${a.promoterFindings.join("\n")}`;
    else if (q.includes("sector") || q.includes("industry"))
      reply = `Sector: ${a.sector}\n\n• Risk: ${a.sectorRisk}\n• Outlook: ${a.sectorOutlook}\n\nHeadwinds:\n${a.sectorHeadwinds.map(h => `• ${h}`).join("\n")}`;
    else if (q.includes("loan") || q.includes("recommend") || q.includes("approve"))
      reply = `Loan Recommendation:\n\n• Decision: ${a.decision}\n• Requested: ₹${a.loanAmount} Cr\n• Recommended: ₹${a.recommendedLoan} Cr\n• Interest Rate: ${a.interestRate ? a.interestRate + "%" : "N/A"}\n• LTV: ${a.ltv}%${a.conditions.length ? "\n\nConditions:\n" + a.conditions.map(c => `• ${c}`).join("\n") : ""}`;
    else if (q.includes("financial") || q.includes("revenue") || q.includes("profit"))
      reply = `Financials:\n\n• Revenue: ₹${a.revenue} Cr\n• Profit: ₹${a.profit} Cr\n• Debt: ₹${a.debt} Cr\n• Profit Margin: ${a.margin}%\n• Debt Ratio: ${a.debtRatio}\n• Interest Coverage: ${a.icr}x\n• Financial Score: ${a.finScore}/100 (${a.financialAssessment})`;
    else
      reply = `Summary for ${a.company}:\n\n• Risk Score: ${a.finalScore}/100 (${a.interpretation})\n• Confidence: ${a.confidence}%\n• Decision: ${a.decision}\n• Fraud Risk: ${a.fraudRisk}\n• Promoter Trust: ${a.promoterScore}/100\n• Sector Risk: ${a.sectorRisk}\n\nAsk: fraud, risk breakdown, loan recommendation, promoter, sector, or financials.`;

    setChatMessages([...msgs, { role: "assistant", content: reply }]);
    setChatLoading(false);
    setTimeout(() => chatRef.current?.scrollTo({ top: 9999, behavior: "smooth" }), 100);
  };

  const tt = { contentStyle: { background: C.card, border: `1px solid ${C.border}`, borderRadius: 8, color: C.text, fontSize: 12 } };

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
      {/* Header */}
      <div style={{ padding: "18px 28px", borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0, background: C.surface }}>
        <div>
          <div style={{ fontSize: 18, fontWeight: 800 }}>{a.company}</div>
          <div style={{ fontSize: 12, color: C.muted }}>{a.sector} · ₹{a.loanAmount} Cr requested · ₹{a.collateral} Cr collateral</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ padding: "6px 16px", borderRadius: 20, background: `${dColor}20`, border: `1px solid ${dColor}40`, color: dColor, fontWeight: 800, fontSize: 13 }}>{a.decision}</div>
          <div style={{ padding: "6px 14px", borderRadius: 20, background: `${C.accent1}10`, border: `1px solid ${C.accent1}30`, color: C.accent1, fontSize: 12, fontWeight: 600 }}>Score: {a.finalScore}/100</div>
          {isGuest
            ? <div style={{ display:"flex", alignItems:"center", gap:8, padding:"9px 18px", borderRadius:9, border:`1px solid ${C.border}`, background:C.surface, color:C.muted, fontSize:13, fontWeight:600 }}>
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><rect x="4" y="7" width="8" height="8" rx="1.5" stroke="#6B7A99" strokeWidth="1.3"/><path d="M6 7V5a2 2 0 114 0v2" stroke="#6B7A99" strokeWidth="1.3" strokeLinecap="round"/></svg>
                Downloads locked — Sign in
              </div>
            : <DownloadBtn a={a} />}
        </div>
      </div>

      {/* Tab bar */}
      <div style={{ display: "flex", gap: 4, padding: "12px 28px", borderBottom: `1px solid ${C.border}`, background: C.surface, overflowX: "auto", flexShrink: 0 }}>
        {[
          { id: "overview", label: "Overview" }, { id: "financial", label: "Financials" },
          { id: "fraud", label: "Fraud" }, { id: "promoter", label: "Promoter" },
          { id: "timeline", label: "Timeline" }, { id: "benchmark", label: "Benchmarks" },
          { id: "simulator", label: "Simulator" }, { id: "narrative", label: "Narrative" },
          { id: "chat", label: "AI Chat" },
        ].map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)} style={{ padding: "7px 16px", borderRadius: 8, border: `1px solid ${activeTab === t.id ? C.accent1 + "60" : "transparent"}`, background: activeTab === t.id ? `${C.accent1}15` : "transparent", color: activeTab === t.id ? C.accent1 : C.muted, fontSize: 12, fontWeight: activeTab === t.id ? 700 : 500, cursor: "pointer", whiteSpace: "nowrap", transition: "all .15s" }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div style={{ flex: 1, overflowY: "auto", padding: 28 }}>

        {/* ── OVERVIEW ── */}
        {activeTab === "overview" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: 20 }}>
              <GlowCard glow={dColor} style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 32, minWidth: 200 }}>
                <ScoreRing score={a.finalScore} size={140} label="RISK SCORE" />
                <div style={{ marginTop: 16, textAlign: "center" }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: dColor, marginBottom: 4 }}>{a.decision}</div>
                  <div style={{ fontSize: 12, color: C.muted }}>Confidence: {a.confidence}%</div>
                </div>
              </GlowCard>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
                <MetricCard label="REVENUE"     value={`₹${a.revenue} Cr`}   sub="Annual FY2024"      color={C.accent1} icon="💰" />
                <MetricCard label="NET PROFIT"  value={`₹${a.profit} Cr`}    sub={`Margin ${a.margin}%`} color={C.success} icon="📈" />
                <MetricCard label="TOTAL DEBT"  value={`₹${a.debt} Cr`}      sub={`Ratio ${a.debtRatio}`} color={a.debtRatio > 0.5 ? C.warn : C.accent3} icon="🏦" />
                <MetricCard label="FRAUD RISK"  value={a.fraudRisk}           sub={`GST var ${a.variancePct}%`} color={a.fraudRisk === "LOW" ? C.success : a.fraudRisk === "MEDIUM" ? C.warn : C.danger} icon="🛡" />
                <MetricCard label="PROMOTER"    value={`${a.promoterScore}/100`} sub={`${a.litigations} litigation(s)`} color={C.accent2} icon="👤" />
                <MetricCard label="SECTOR RISK" value={a.sectorRisk}          sub={a.sector.slice(0, 16)} color={a.sectorRisk === "LOW" ? C.success : a.sectorRisk === "MEDIUM" ? C.warn : C.danger} icon="🏭" />
              </div>
            </div>
            <GlowCard glow={C.accent2}>
              <div style={{ fontSize: 11, fontWeight: 700, color: C.muted, letterSpacing: 2, marginBottom: 16 }}>RISK SCORE BREAKDOWN</div>
              {a.factors.map(f => (
                <ProgressBar key={f.factor} label={`${f.factor} (${f.weight}%)`} value={f.score} color={f.score >= 70 ? C.success : f.score >= 50 ? C.warn : C.danger} sublabel={`${f.score}/100 → ${f.contribution} pts`} />
              ))}
            </GlowCard>
            <GlowCard glow={C.accent3}>
              <div style={{ fontSize: 11, fontWeight: 700, color: C.muted, letterSpacing: 2, marginBottom: 16 }}>RADAR ANALYSIS</div>
              <ResponsiveContainer width="100%" height={260}>
                <RadarChart data={a.radar}>
                  <PolarGrid stroke={C.border} /><PolarAngleAxis dataKey="metric" tick={{ fill: C.muted, fontSize: 11 }} />
                  <Radar name="Score" dataKey="value" stroke={C.accent1} fill={C.accent1} fillOpacity={0.15} />
                  <Tooltip {...tt} />
                </RadarChart>
              </ResponsiveContainer>
            </GlowCard>
            {a.conditions.length > 0 && (
              <GlowCard glow={C.warn}>
                <div style={{ fontSize: 11, fontWeight: 700, color: C.muted, letterSpacing: 2, marginBottom: 12 }}>CONDITIONS</div>
                {a.conditions.map((c, i) => <div key={i} style={{ display: "flex", gap: 10, marginBottom: 8, fontSize: 13, color: C.text }}><span style={{ color: C.warn }}>•</span>{c}</div>)}
              </GlowCard>
            )}
          </div>
        )}

        {/* ── FINANCIALS ── */}
        {activeTab === "financial" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14 }}>
              <MetricCard label="REVENUE"     value={`₹${a.revenue} Cr`}    color={C.accent1} icon="💰" />
              <MetricCard label="NET PROFIT"  value={`₹${a.profit} Cr`}     color={C.success} icon="📈" />
              <MetricCard label="TOTAL DEBT"  value={`₹${a.debt} Cr`}       color={C.warn}    icon="🏦" />
              <MetricCard label="PROFIT MARGIN" value={`${a.margin}%`}       color={C.accent3} icon="%" />
              <MetricCard label="DEBT RATIO"  value={a.debtRatio}            color={a.debtRatio > 0.5 ? C.danger : C.success} icon="⚖" />
              <MetricCard label="INT. COVERAGE" value={`${a.icr}x`}         color={a.icr > 2 ? C.success : C.warn} icon="🔄" />
            </div>
            <GlowCard glow={C.accent1}>
              <div style={{ fontSize: 11, fontWeight: 700, color: C.muted, letterSpacing: 2, marginBottom: 16 }}>FINANCIAL SCORE ASSESSMENT</div>
              <ProgressBar label="Financial Stability Score" value={a.finScore} color={a.finScore >= 70 ? C.success : a.finScore >= 50 ? C.warn : C.danger} sublabel={`${a.finScore}/100 — ${a.financialAssessment}`} />
              <ProgressBar label="GSTR-3B Revenue Coverage" value={Math.min(100, Math.round(a.gstr3b / a.revenue * 100))} color={C.accent1} sublabel={`₹${a.gstr3b} Cr vs ₹${a.revenue} Cr`} />
              <ProgressBar label="Debt-to-Revenue Safety" value={Math.max(0, 100 - a.debtRatio * 100)} color={a.debtRatio < 0.5 ? C.success : C.warn} sublabel={`Ratio: ${a.debtRatio}`} />
            </GlowCard>
          </div>
        )}

        {/* ── FRAUD ── */}
        {activeTab === "fraud" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <GlowCard glow={a.fraudRisk === "LOW" ? C.success : a.fraudRisk === "MEDIUM" ? C.warn : C.danger}>
              <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 20 }}>
                <div style={{ fontSize: 48, display: "flex", alignItems: "center" }}>
                  {a.fraudRisk === "LOW"    && <GlowTick size={52} color={C.success} />}
                  {a.fraudRisk === "MEDIUM" && <WarnIcon  size={52} />}
                  {a.fraudRisk === "HIGH"   && <AlertIcon size={52} />}
                </div>
                <div>
                  <div style={{ fontSize: 22, fontWeight: 900, color: a.fraudRisk === "LOW" ? C.success : a.fraudRisk === "MEDIUM" ? C.warn : C.danger }}>FRAUD RISK: {a.fraudRisk}</div>
                  <div style={{ color: C.muted, fontSize: 13, marginTop: 4 }}>{a.fraudReason}</div>
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14 }}>
                {[["GSTR-3B Revenue", `₹${a.gstr3b} Cr`, C.accent1], ["GSTR-2A Invoices", `₹${a.gstr2a} Cr`, C.accent3], ["Variance", `${a.variancePct}%`, a.variancePct > 30 ? C.danger : a.variancePct > 15 ? C.warn : C.success]].map(([l, v, c]) => (
                  <div key={l} style={{ padding: 16, background: C.surface, borderRadius: 12, border: `1px solid ${c}30` }}>
                    <div style={{ fontSize: 11, color: C.muted, fontWeight: 700, marginBottom: 6 }}>{l}</div>
                    <div style={{ fontSize: 22, fontWeight: 800, color: c }}>{v}</div>
                  </div>
                ))}
              </div>
            </GlowCard>
            <GlowCard glow={C.accent2}>
              <div style={{ fontSize: 11, fontWeight: 700, color: C.muted, letterSpacing: 2, marginBottom: 16 }}>LITIGATION RISK HEATMAP</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 12 }}>
                {a.litigation.map(l => {
                  const col = l.severity === "high" ? C.danger : l.severity === "medium" ? C.warn : C.success;
                  return (
                    <div key={l.type} style={{ padding: "14px 16px", background: `${col}10`, borderRadius: 10, border: `1px solid ${col}30` }}>
                      <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 4 }}>{l.type}</div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontSize: 24, fontWeight: 900, color: col }}>{l.count}</span>
                        <span style={{ padding: "2px 8px", background: `${col}20`, borderRadius: 20, fontSize: 10, fontWeight: 700, color: col, textTransform: "uppercase" }}>{l.severity}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </GlowCard>
          </div>
        )}

        {/* ── PROMOTER ── */}
        {activeTab === "promoter" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14 }}>
              <MetricCard label="TRUST SCORE"   value={`${a.promoterScore}/100`} color={a.promoterScore > 70 ? C.success : a.promoterScore > 50 ? C.warn : C.danger} icon="🤝" />
              <MetricCard label="CIBIL SCORE"   value={a.cibil} color={a.cibil >= 720 ? C.success : a.cibil >= 650 ? C.warn : C.danger} icon="📊" />
              <MetricCard label="LITIGATIONS"   value={a.litigations} color={a.litigations === 0 ? C.success : a.litigations <= 2 ? C.warn : C.danger} icon="⚖" />
            </div>
            <GlowCard glow={C.accent2}>
              <div style={{ fontSize: 11, fontWeight: 700, color: C.muted, letterSpacing: 2, marginBottom: 16 }}>PROMOTER FINDINGS</div>
              {a.promoterFindings.map((f, i) => (
                <div key={i} style={{ "--fb": i < a.promoterFindings.length - 1 ? `1px solid ${C.border}` : "none" }}>
                  <FindingRow text={f} />
                </div>
              ))}
            </GlowCard>
            <GlowCard glow={C.accent3}>
              <div style={{ fontSize: 11, fontWeight: 700, color: C.muted, letterSpacing: 2, marginBottom: 16 }}>PROMOTER NETWORK — {a.linkedCompanies} linked entities</div>
              <div style={{ position: "relative", height: 280, background: C.surface, borderRadius: 12, overflow: "hidden" }}>
                <svg width="100%" height="100%" viewBox="0 0 600 360">
                  {a.network.slice(1).map(n => (
                    <line key={n.id} x1={300} y1={180} x2={n.x} y2={n.y} stroke={C.border} strokeWidth={1.5} strokeDasharray="4,4" />
                  ))}
                  {a.network.map(n => {
                    const col = n.risk === "High" ? C.danger : n.risk === "Medium" ? C.warn : C.success;
                    const isMain = n.id === 1;
                    return (
                      <g key={n.id}>
                        <circle cx={n.x} cy={n.y} r={isMain ? 44 : 32} fill={`${col}20`} stroke={col} strokeWidth={isMain ? 2.5 : 1.5} />
                        <text x={n.x} y={n.y - 2} textAnchor="middle" fill={col} fontSize={isMain ? 11 : 9} fontWeight="700">{n.name.split(" ").slice(0, 2).join(" ")}</text>
                        <text x={n.x} y={n.y + 12} textAnchor="middle" fill={C.muted} fontSize={8}>{n.type}</text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </GlowCard>
          </div>
        )}

        {/* ── TIMELINE ── */}
        {activeTab === "timeline" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <GlowCard glow={C.gold}>
              <div style={{ fontSize: 11, fontWeight: 700, color: C.muted, letterSpacing: 2, marginBottom: 16 }}>COMPANY RISK TIMELINE (2020–2024)</div>
              <ResponsiveContainer width="100%" height={240}>
                <LineChart data={a.timeline}>
                  <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
                  <XAxis dataKey="year" tick={{ fill: C.muted, fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: C.muted, fontSize: 11 }} />
                  <Tooltip {...tt} formatter={v => [`${v}/100`, "Risk Score"]} />
                  <Line type="monotone" dataKey="score" stroke={C.gold} strokeWidth={3} dot={{ fill: C.gold, r: 6, strokeWidth: 2, stroke: C.bg }} activeDot={{ r: 8 }} />
                </LineChart>
              </ResponsiveContainer>
            </GlowCard>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 12 }}>
              {a.timeline.map(t => {
                const col = t.score >= 75 ? C.success : t.score >= 55 ? C.warn : C.danger;
                return (
                  <GlowCard key={t.year} glow={col} style={{ padding: 16, textAlign: "center" }}>
                    <div style={{ fontSize: 11, color: C.muted, fontWeight: 700, marginBottom: 6 }}>{t.year}</div>
                    <div style={{ fontSize: 28, fontWeight: 900, color: col }}>{t.score}</div>
                    <div style={{ fontSize: 10, color: col, marginTop: 4 }}>{t.label}</div>
                    <div style={{ fontSize: 10, color: C.muted, marginTop: 4 }}>₹{t.revenue} Cr</div>
                  </GlowCard>
                );
              })}
            </div>
          </div>
        )}

        {/* ── BENCHMARKS ── */}
        {activeTab === "benchmark" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <GlowCard glow={C.accent3}>
              <div style={{ fontSize: 11, fontWeight: 700, color: C.muted, letterSpacing: 2, marginBottom: 16 }}>INDUSTRY BENCHMARK — {a.sector}</div>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={a.benchmarks} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
                  <XAxis type="number" tick={{ fill: C.muted, fontSize: 11 }} />
                  <YAxis type="category" dataKey="metric" tick={{ fill: C.muted, fontSize: 11 }} width={130} />
                  <Tooltip {...tt} />
                  <Bar dataKey="company"  name="Company"      fill={C.accent1} radius={[0, 4, 4, 0]} />
                  <Bar dataKey="industry" name="Industry Avg" fill={C.accent3} radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </GlowCard>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 14 }}>
              {a.benchmarks.map(b => {
                const up = b.metric.includes("Debt") ? b.company < b.industry : b.company > b.industry;
                return (
                  <GlowCard key={b.metric} glow={up ? C.success : C.warn} style={{ padding: 20 }}>
                    <div style={{ fontSize: 11, color: C.muted, fontWeight: 700, marginBottom: 10 }}>{b.metric.toUpperCase()}</div>
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <div><div style={{ fontSize: 10, color: C.muted, marginBottom: 2 }}>Company</div><div style={{ fontSize: 22, fontWeight: 800, color: C.accent1 }}>{b.company}</div></div>
                      <div style={{ textAlign: "right" }}><div style={{ fontSize: 10, color: C.muted, marginBottom: 2 }}>Industry Avg</div><div style={{ fontSize: 22, fontWeight: 800, color: C.accent3 }}>{b.industry}</div></div>
                    </div>
                    <div style={{ marginTop: 8, fontSize: 12, color: up ? C.success : C.warn, display: "flex", alignItems: "center", gap: 6 }}>
                      {up ? <GlowTick size={14} color={C.success} /> : <WarnIcon size={14} />}
                      {up ? "Performing above industry average" : "Below industry average"}
                    </div>
                  </GlowCard>
                );
              })}
            </div>
          </div>
        )}

        {/* ── SIMULATOR ── */}
        {activeTab === "simulator" && (
          <GlowCard glow={C.accent1}>
            <div style={{ fontSize: 11, fontWeight: 700, color: C.muted, letterSpacing: 2, marginBottom: 4 }}>WHAT-IF LOAN SIMULATOR</div>
            <p style={{ color: C.muted, fontSize: 13, marginBottom: 20 }}>Adjust loan amount to see how default probability changes</p>
            <div style={{ marginBottom: 24 }}>
              <label style={{ fontSize: 12, color: C.muted, fontWeight: 700, display: "block", marginBottom: 10 }}>LOAN AMOUNT: ₹{scenarioLoan} Cr</label>
              <input type="range" min={1} max={a.loanAmount * 2.5} step={0.5} value={scenarioLoan} onChange={e => setScenarioLoan(parseFloat(e.target.value))} style={{ width: "100%", accentColor: C.accent1 }} />
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: C.muted, marginTop: 6 }}><span>₹1 Cr</span><span>₹{(a.loanAmount * 2.5).toFixed(0)} Cr</span></div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14, marginBottom: 24 }}>
              {[
                { label: "Loan Amount",         value: `₹${scenarioLoan} Cr`,                                  color: C.accent1 },
                { label: "Default Probability",  value: `${getDefaultRisk(scenarioLoan)}%`,                     color: getDefaultRisk(scenarioLoan) > 40 ? C.danger : getDefaultRisk(scenarioLoan) > 20 ? C.warn : C.success },
                { label: "LTV Ratio",            value: `${(scenarioLoan / a.collateral * 100).toFixed(0)}%`,   color: scenarioLoan / a.collateral > 0.85 ? C.danger : C.success },
              ].map(m => (
                <div key={m.label} style={{ padding: 16, background: C.surface, borderRadius: 10 }}>
                  <div style={{ fontSize: 11, color: C.muted, marginBottom: 6 }}>{m.label}</div>
                  <div style={{ fontSize: 24, fontWeight: 800, color: m.color }}>{m.value}</div>
                </div>
              ))}
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={a.scenarios}>
                <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
                <XAxis dataKey="loan" tickFormatter={v => `₹${v}Cr`} tick={{ fill: C.muted, fontSize: 11 }} />
                <YAxis tickFormatter={v => `${v}%`} tick={{ fill: C.muted, fontSize: 11 }} />
                <Tooltip {...tt} formatter={v => [`${v}%`, "Default Prob"]} />
                <Line type="monotone" dataKey="defaultProb" stroke={C.danger} strokeWidth={2.5} dot={{ fill: C.danger, r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </GlowCard>
        )}

        {/* ── NARRATIVE ── */}
        {activeTab === "narrative" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <GlowCard glow={C.accent2}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18 }}>
                <div style={{ fontSize: 36 }}>🤖</div>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 800 }}>AI Risk Narrative</div>
                  <div style={{ fontSize: 12, color: C.muted }}>Generated by CrediSense AI Credit Analyst</div>
                </div>
              </div>
              <div style={{ background: C.surface, borderRadius: 12, padding: 24, borderLeft: `3px solid ${C.accent2}`, lineHeight: 1.8, fontSize: 14 }}>
                {a.narrative.split("\n\n").map((p, i) => <p key={i} style={{ margin: "0 0 14px" }}>{p}</p>)}
              </div>
            </GlowCard>
            <GlowCard glow={C.gold}>
              <div style={{ fontSize: 11, fontWeight: 700, color: C.muted, letterSpacing: 2, marginBottom: 16 }}>FIVE C's OF CREDIT</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                {[
                  { label: "Character",  icon: "👤", detail: `Promoter risk: ${a.promoterRisk < 40 ? "Low" : "Medium"}. ${a.litigations} litigation(s). MCA compliant.` },
                  { label: "Capacity",   icon: "💪", detail: `Revenue ₹${a.revenue} Cr. Margin ${a.margin}%. Debt ${a.debtRatio}x.` },
                  { label: "Capital",    icon: "💰", detail: `Est. net worth ₹${(a.revenue * 0.4).toFixed(1)} Cr. Retained earnings positive.` },
                  { label: "Collateral", icon: "🏠", detail: `Value ₹${a.collateral} Cr. LTV: ${a.ltv}%.` },
                  { label: "Conditions", icon: "📋", detail: `${a.sector}. Risk: ${a.sectorRisk}. ${a.sectorRisk === "LOW" ? "Favorable outlook." : "Warrants monitoring."}` },
                ].map(c => (
                  <div key={c.label} style={{ padding: 14, background: C.surface, borderRadius: 10 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}><span style={{ fontSize: 18 }}>{c.icon}</span><span style={{ fontWeight: 700, color: C.gold }}>{c.label}</span></div>
                    <div style={{ fontSize: 12, color: C.muted, lineHeight: 1.6 }}>{c.detail}</div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 16, padding: 14, background: `${dColor}12`, borderRadius: 10, border: `1px solid ${dColor}30` }}>
                <div style={{ fontWeight: 800, color: dColor, fontSize: 16, marginBottom: 4 }}>FINAL RECOMMENDATION: {a.decision}</div>
                <div style={{ fontSize: 13, color: C.muted }}>{a.decision !== "REJECTED" ? `Loan: ₹${a.recommendedLoan} Cr | Rate: ${a.interestRate}% p.a.` : "Insufficient creditworthiness. Reapply after 12 months."}</div>
              </div>
            </GlowCard>
          </div>
        )}

        {/* ── CHAT ── */}
        {activeTab === "chat" && (
          <GlowCard glow={C.accent1} style={{ height: 580, display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 12, display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 20 }}>💬</span> AI Credit Assistant
              <span style={{ fontSize: 11, color: C.muted, fontWeight: 400 }}>· Ask about any part of this analysis</span>
            </div>
            <div style={{ flex: 1, overflowY: "auto", marginBottom: 12, paddingRight: 4 }} ref={chatRef}>
              {chatMessages.map((m, i) => <ChatMsg key={i} msg={m} />)}
              {chatLoading && (
                <div style={{ display: "flex", gap: 12, marginBottom: 16 }}>
                  <div style={{ width: 32, height: 32, borderRadius: "50%", background: `linear-gradient(135deg,${C.accent3},${C.accent1})`, display: "flex", alignItems: "center", justifyContent: "center" }}>🤖</div>
                  <div style={{ padding: "12px 16px", background: C.surface, borderRadius: 12, border: `1px solid ${C.border}`, display: "flex", gap: 5, alignItems: "center" }}>
                    {[0, 1, 2].map(i => <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: C.accent1, opacity: 0.3 + i * 0.35, animation: "pulse 1s infinite" }} />)}
                  </div>
                </div>
              )}
            </div>
            <div style={{ display: "flex", gap: 6, marginBottom: 10, flexWrap: "wrap" }}>
              {["Why rejected?", "Fraud analysis", "Risk breakdown", "Loan recommendation", "Promoter check", "Sector outlook"].map(q => (
                <button key={q} onClick={() => setChatInput(q)} style={{ padding: "5px 12px", background: `${C.accent1}12`, border: `1px solid ${C.accent1}30`, borderRadius: 20, color: C.accent1, fontSize: 11, cursor: "pointer" }}>{q}</button>
              ))}
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <input value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => e.key === "Enter" && handleChat()} placeholder="Ask about fraud risk, promoter history, sector outlook..."
                style={{ flex: 1, padding: "12px 16px", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, color: C.text, fontSize: 13, outline: "none" }} />
              <button onClick={handleChat} style={{ padding: "12px 20px", borderRadius: 10, border: "none", cursor: "pointer", background: `linear-gradient(135deg,${C.accent1},${C.accent2})`, color: "#000", fontWeight: 800, fontSize: 14 }}>→</button>
            </div>
          </GlowCard>
        )}

      </div>
    </div>
  );
}
