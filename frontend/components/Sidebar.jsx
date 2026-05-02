// ─────────────────────────────────────────────────────────────────────
// components/Sidebar.jsx
// ─────────────────────────────────────────────────────────────────────
"use client";
import { C, decisionColor } from "./ui";

const TABS = [
  { id: "overview",   label: "Overview",     icon: "⬡" },
  { id: "financial",  label: "Financials",   icon: "📊" },
  { id: "fraud",      label: "Fraud Risk",   icon: "🛡" },
  { id: "promoter",   label: "Promoter",     icon: "👤" },
  { id: "timeline",   label: "Timeline",     icon: "📅" },
  { id: "benchmark",  label: "Benchmarks",   icon: "🏭" },
  { id: "simulator",  label: "Simulator",    icon: "🎯" },
  { id: "narrative",  label: "AI Narrative", icon: "📝" },
  { id: "chat",       label: "Assistant",    icon: "💬" },
];

export default function Sidebar({ user, page, setPage, analysis, activeTab, setActiveTab, onLogout, collapsed, setCollapsed }) {
  const dColor = analysis ? decisionColor(analysis.decision) : C.muted;

  const NavBtn = ({ label, icon, onClick, active }) => (
    <button onClick={onClick} style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", padding: collapsed ? "12px 0" : "10px 13px", justifyContent: collapsed ? "center" : "flex-start", background: active ? `${C.accent1}15` : "transparent", border: `1px solid ${active ? C.accent1 + "35" : "transparent"}`, borderRadius: 9, cursor: "pointer", color: active ? C.accent1 : C.muted, fontSize: 13, fontWeight: active ? 700 : 500, transition: "all .15s" }}
      onMouseEnter={e => { if (!active) e.currentTarget.style.background = `${C.accent1}08`; }}
      onMouseLeave={e => { if (!active) e.currentTarget.style.background = "transparent"; }}>
      <span style={{ fontSize: 16, flexShrink: 0 }}>{icon}</span>
      {!collapsed && <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{label}</span>}
    </button>
  );

  return (
    <div style={{ width: collapsed ? 64 : 240, flexShrink: 0, background: C.sidebar, borderRight: `1px solid ${C.border}`, display: "flex", flexDirection: "column", position: "sticky", top: 0, height: "100vh", transition: "width .25s ease", overflow: "hidden", zIndex: 50 }}>
      {/* Logo */}
      <div style={{ padding: collapsed ? "18px 0" : "20px 18px", borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", gap: 10, justifyContent: collapsed ? "center" : "flex-start", flexShrink: 0 }}>
        <div style={{ width: 36, height: 36, borderRadius: 9, flexShrink: 0, background: `linear-gradient(135deg,${C.accent1},${C.accent2})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, fontWeight: 900, color: "#000" }}>⚡</div>
        {!collapsed && <div><div style={{ fontSize: 16, fontWeight: 900 }}>CrediSense<span style={{ color: C.accent1 }}>AI</span></div><div style={{ fontSize: 9, color: C.muted, letterSpacing: 1.5 }}>CREDIT INTELLIGENCE</div></div>}
      </div>

      {/* Nav */}
      <div style={{ flex: 1, overflowY: "auto", overflowX: "hidden", padding: "10px" }}>
        {!collapsed && <div style={{ fontSize: 9, color: C.muted, letterSpacing: 2, fontWeight: 700, padding: "6px 4px 8px" }}>MAIN</div>}
        <div style={{ display: "flex", flexDirection: "column", gap: 3, marginBottom: 8 }}>
          {/* Home goes to logged-in home, not landing page */}
          <NavBtn label="Home"         icon="🏠" onClick={() => setPage("home")}    active={page === "home"} />
          <NavBtn label="New Analysis" icon="➕" onClick={() => setPage("analyze")} active={page === "analyze"} />
        </div>

        {/* Dashboard tabs — only show when on dashboard */}
        {page === "dashboard" && analysis && (
          <>
            <div style={{ height: 1, background: C.border, margin: "8px 2px" }} />
            {!collapsed && <div style={{ fontSize: 9, color: C.muted, letterSpacing: 2, fontWeight: 700, padding: "6px 4px 8px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              ANALYSIS · {analysis.company.length > 16 ? analysis.company.slice(0, 14) + "…" : analysis.company}
            </div>}
            <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
              {TABS.map(t => <NavBtn key={t.id} label={t.label} icon={t.icon} onClick={() => setActiveTab(t.id)} active={activeTab === t.id} />)}
            </div>
          </>
        )}
      </div>

      {/* Footer */}
      <div style={{ borderTop: `1px solid ${C.border}`, padding: collapsed ? "10px 8px" : "10px", flexShrink: 0 }}>
        {/* Active case chip */}
        {analysis && page === "dashboard" && !collapsed && (
          <div style={{ padding: "10px 12px", background: C.card, borderRadius: 10, border: `1px solid ${dColor}30`, marginBottom: 10 }}>
            <div style={{ fontSize: 9, color: C.muted, fontWeight: 700, letterSpacing: 1, marginBottom: 4 }}>ACTIVE CASE</div>
            <div style={{ fontSize: 12, fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", marginBottom: 4 }}>{analysis.company}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{ width: 6, height: 6, borderRadius: "50%", background: dColor }} />
              <span style={{ fontSize: 11, color: dColor, fontWeight: 700 }}>{analysis.decision}</span>
              <span style={{ fontSize: 11, color: C.muted, marginLeft: "auto" }}>{analysis.finalScore}/100</span>
            </div>
          </div>
        )}

        {/* Collapse button */}
        <button onClick={() => setCollapsed(!collapsed)} style={{ width: "100%", padding: "8px", borderRadius: 8, border: `1px solid ${C.border}`, background: "transparent", color: C.muted, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: collapsed ? "center" : "flex-start", gap: 8, fontSize: 12, marginBottom: 8 }}>
          <span style={{ fontSize: 15 }}>{collapsed ? "→" : "←"}</span>
          {!collapsed && <span>Collapse</span>}
        </button>

        {/* User chip */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: collapsed ? "8px 4px" : "10px", background: C.card, borderRadius: 10, border: `1px solid ${C.border}` }}>
          <div style={{ width: 32, height: 32, borderRadius: "50%", flexShrink: 0, background: `linear-gradient(135deg,${C.accent2},${C.accent1})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 800, color: "#000" }}>{user.avatar}</div>
          {!collapsed && (
            <>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user.name}</div>
                <div style={{ fontSize: 10, color: C.muted }}>{user.role}</div>
              </div>
              <button onClick={onLogout} title="Logout" style={{ background: "none", border: `1px solid ${C.border}`, borderRadius: 7, padding: "4px 8px", color: C.muted, cursor: "pointer", fontSize: 12, flexShrink: 0 }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = C.danger; e.currentTarget.style.color = C.danger; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.color = C.muted; }}>↩</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
