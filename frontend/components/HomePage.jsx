// ─────────────────────────────────────────────────────────────────────
// components/HomePage.jsx
// Post-login home — welcome screen with demo company cards
// ─────────────────────────────────────────────────────────────────────
"use client";
import { C, GlowCard, GlowTick, decisionColor } from "./ui";
import { DEMO_COMPANIES } from "../lib/analysis";

const CrossIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0 }}>
    <circle cx="8" cy="8" r="7" fill="#FF4D6D20" stroke="#FF4D6D" strokeWidth="1.2"/>
    <path d="M5.5 5.5 L10.5 10.5 M10.5 5.5 L5.5 10.5" stroke="#FF4D6D" strokeWidth="1.6" strokeLinecap="round"/>
  </svg>
);

const WarnIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0 }}>
    <path d="M8 2 L14.5 13.5 H1.5 Z" fill="#FF9B0020" stroke="#FF9B00" strokeWidth="1.2" strokeLinejoin="round"/>
    <path d="M8 6.5 V9.5" stroke="#FF9B00" strokeWidth="1.6" strokeLinecap="round"/>
    <circle cx="8" cy="11.5" r="0.8" fill="#FF9B00"/>
  </svg>
);

export default function HomePage({ user, onNewAnalysis, onLoadDemo }) {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  const stats = [
    { label: "Companies Analysed", value: "1,284", icon: "🏢",                                        color: C.accent1 },
    { label: "Loans Approved",     value: "623",   icon: <GlowTick size={26} color={C.success} />,    color: C.success },
    { label: "Fraud Detected",     value: "47",    icon: "🛡",                                         color: C.danger  },
    { label: "Avg Decision Time",  value: "12 min",icon: "⚡",                                         color: C.gold   },
  ];

  return (
    <div style={{ flex: 1, overflowY: "auto", padding: 32 }}>
      {/* Welcome */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ fontSize: 26, fontWeight: 900, marginBottom: 4 }}>
          {greeting}, <span style={{ color: C.accent1 }}>{user.name}</span> 👋
        </div>
        <div style={{ color: C.muted, fontSize: 14 }}>
          {user.role} · {user.department} · {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
        </div>
      </div>

      {/* Stats bar */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 32 }}>
        {stats.map(s => (
          <GlowCard key={s.label} glow={s.color} style={{ padding: 20 }}>
            <div style={{ fontSize: 24, marginBottom: 8, display: "flex", alignItems: "center" }}>{s.icon}</div>
            <div style={{ fontSize: 22, fontWeight: 900, color: s.color, marginBottom: 2 }}>{s.value}</div>
            <div style={{ fontSize: 11, color: C.muted, fontWeight: 600, letterSpacing: 0.5 }}>{s.label}</div>
          </GlowCard>
        ))}
      </div>

      {/* Demo companies */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 800, marginBottom: 2 }}>Demo Cases</div>
            <div style={{ fontSize: 12, color: C.muted }}>Click any company to instantly load and run a full credit analysis</div>
          </div>
          <button onClick={onNewAnalysis} style={{ padding: "10px 22px", borderRadius: 10, border: "none", cursor: "pointer", background: `linear-gradient(135deg,${C.accent1},${C.accent2})`, color: "#000", fontWeight: 800, fontSize: 13, boxShadow: `0 0 20px ${C.accent1}30` }}>
            ➕ New Analysis
          </button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14 }}>
          {DEMO_COMPANIES.map(d => {
            const dc = decisionColor(d.tag === "APPROVED" ? "APPROVED" : d.tag === "REJECTED" ? "REJECTED" : "CONDITIONAL APPROVAL");
            return (
              <GlowCard key={d.id} glow={dc} style={{ padding: 20, cursor: "pointer", transition: "transform .2s" }}
                onMouseEnter={e => e.currentTarget.style.transform = "translateY(-3px)"}
                onMouseLeave={e => e.currentTarget.style.transform = "translateY(0)"}>
                {/* Tag */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                  <div style={{ padding: "3px 10px", borderRadius: 20, fontSize: 10, fontWeight: 800, letterSpacing: 1, background: `${dc}20`, color: dc, border: `1px solid ${dc}40` }}>{d.tag}</div>
                  {d.tag === "APPROVED"    && <GlowTick size={22} color={C.success} />}
                  {d.tag === "REJECTED"    && <CrossIcon size={22} />}
                  {d.tag === "CONDITIONAL" && <WarnIcon  size={22} />}
                </div>
                {/* Company info */}
                <div style={{ fontWeight: 800, fontSize: 15, marginBottom: 4, lineHeight: 1.2 }}>{d.company}</div>
                <div style={{ fontSize: 11, color: C.accent1, fontWeight: 600, marginBottom: 8 }}>{d.sector}</div>
                <div style={{ fontSize: 11, color: C.muted, lineHeight: 1.5, marginBottom: 14 }}>{d.description}</div>
                {/* Loan info + Run Analysis button */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderTop: `1px solid ${C.border}` }}>
                  <div style={{ fontSize: 11, color: C.muted }}>Loan<br /><span style={{ color: C.text, fontWeight: 700, fontSize: 13 }}>₹{d.loan} Cr</span></div>
                  <div style={{ fontSize: 11, color: C.muted }}>Collateral<br /><span style={{ color: C.text, fontWeight: 700, fontSize: 13 }}>₹{d.collateral} Cr</span></div>
                  <button
                    onClick={() => onLoadDemo(d)}
                    style={{ padding: "7px 14px", borderRadius: 8, border: `1px solid ${dc}50`, background: `${dc}15`, color: dc, fontWeight: 700, fontSize: 12, cursor: "pointer", whiteSpace: "nowrap" }}
                    onMouseEnter={e => { e.currentTarget.style.background = `${dc}30`; e.currentTarget.style.borderColor = dc; }}
                    onMouseLeave={e => { e.currentTarget.style.background = `${dc}15`; e.currentTarget.style.borderColor = `${dc}50`; }}
                  >
                    Run Analysis →
                  </button>
                </div>
              </GlowCard>
            );
          })}
        </div>
      </div>

      {/* Quick tips */}
      <GlowCard glow={C.accent2} style={{ padding: 20 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: C.muted, letterSpacing: 1.5, marginBottom: 12 }}>QUICK TIPS FOR JUDGES</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
          {[
            { icon: "📁", tip: "Upload CSV/Excel/JSON with financial data to use real numbers" },
            { icon: "💬", tip: "Use the AI Chat tab to ask questions about any part of the analysis" },
            { icon: "⬇",  tip: "Download full CAM report as PDF, Word, Excel, or JSON" },
          ].map((t, i) => (
            <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
              <span style={{ fontSize: 20 }}>{t.icon}</span>
              <span style={{ fontSize: 12, color: C.muted, lineHeight: 1.5 }}>{t.tip}</span>
            </div>
          ))}
        </div>
      </GlowCard>
    </div>
  );
}
