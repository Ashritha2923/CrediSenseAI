// ─────────────────────────────────────────────────────────────────────
// components/AuthPage.jsx
// Login + Register with demo account quick-fill
// ─────────────────────────────────────────────────────────────────────
"use client";
import { useState } from "react";
import { C, GlowCard } from "./ui";

const DEMO_ACCOUNTS = [
  { id: 1, name: "Arjun Mehta",  email: "admin@credisense.ai",   password: "admin123",   role: "Admin",          avatar: "AM", department: "Credit Risk",      color: C.accent1 },
  { id: 2, name: "Priya Sharma", email: "officer@credisense.ai", password: "officer123", role: "Credit Officer", avatar: "PS", department: "Corporate Lending", color: C.accent2 },
  { id: 3, name: "Rohan Verma",  email: "analyst@credisense.ai", password: "analyst123", role: "Analyst",        avatar: "RV", department: "Risk Analytics",    color: C.accent3 },
];

let USERS_DB = [...DEMO_ACCOUNTS];

export default function AuthPage({ onAuth, onGuest }) {
  const [tab,     setTab]     = useState("login");
  const [email,   setEmail]   = useState("");
  const [password,setPassword]= useState("");
  const [confirm, setConfirm] = useState("");
  const [name,    setName]    = useState("");
  const [role,    setRole]    = useState("Credit Officer");
  const [dept,    setDept]    = useState("Corporate Lending");
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");
  const [showPw,  setShowPw]  = useState(false);

  const fill = (u) => { setEmail(u.email); setPassword(u.password); setError(""); };

  const submit = async () => {
    setError("");
    if (tab === "login") {
      if (!email || !password) { setError("Please fill in all fields."); return; }
      setLoading(true);
      await new Promise(r => setTimeout(r, 700));
      const user = USERS_DB.find(u => u.email === email && u.password === password);
      if (!user) { setError("Invalid email or password."); setLoading(false); return; }
      onAuth({ ...user, password: undefined });
    } else {
      if (!name || !email || !password || !confirm) { setError("Please fill in all fields."); return; }
      if (password !== confirm) { setError("Passwords do not match."); return; }
      if (password.length < 6)  { setError("Password must be at least 6 characters."); return; }
      setLoading(true);
      await new Promise(r => setTimeout(r, 700));
      if (USERS_DB.find(u => u.email === email)) { setError("Email already registered."); setLoading(false); return; }
      const initials = name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);
      const newUser  = { id: USERS_DB.length + 1, name, email, password, role, department: dept, avatar: initials, color: C.accent1 };
      USERS_DB.push(newUser);
      onAuth({ ...newUser, password: undefined });
    }
    setLoading(false);
  };

  const iStyle = { width: "100%", padding: "12px 15px", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, color: C.text, fontSize: 13, outline: "none", boxSizing: "border-box" };

  const HOW_IT_WORKS = [
    { icon: "📂", title: "Upload Documents",    desc: "PDF, CSV, Excel, JSON — GST filings, bank statements, annual reports" },
    { icon: "🧠", title: "AI Parses & Extracts", desc: "Revenue, debt, profit, GST data extracted and cross-validated" },
    { icon: "🛡", title: "Fraud Detection",      desc: "GSTR-2A vs 3B mismatch, circular trading pattern detection" },
    { icon: "📊", title: "Risk Scored",          desc: "Weighted across 5 dimensions: Financial, Fraud, Promoter, Sector, Legal" },
    { icon: "📝", title: "Download CAM",         desc: "Full Credit Appraisal Memo as PDF, Excel, CSV or JSON" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: C.bg, color: C.text, fontFamily: "'DM Sans','Segoe UI',sans-serif", display: "flex" }}>
      {/* Left: How it works */}
      <div style={{ flex: "0 0 46%", background: "linear-gradient(155deg,#0C1425,#0A0E1A,#0C0A1E)", display: "flex", flexDirection: "column", justifyContent: "center", padding: "52px", borderRight: `1px solid ${C.border}`, position: "relative", overflow: "hidden" }}>
        {[[C.accent1,"12%","78%",380],[C.accent2,"72%","18%",320],[C.accent3,"42%","56%",240]].map(([col,t,l,sz],i) => (
          <div key={i} style={{ position: "absolute", width: sz, height: sz, borderRadius: "50%", top: t, left: l, background: col, opacity: 0.04, filter: "blur(80px)", transform: "translate(-50%,-50%)" }} />
        ))}
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 40 }}>
          <div style={{ width: 42, height: 42, borderRadius: 11, background: `linear-gradient(135deg,${C.accent1},${C.accent2})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, fontWeight: 900, color: "#000" }}>⚡</div>
          <div>
            <div style={{ fontSize: 20, fontWeight: 900 }}>CrediSense<span style={{ color: C.accent1 }}>AI</span></div>
            <div style={{ fontSize: 9, color: C.muted, letterSpacing: 2 }}>INTELLIGENT CREDIT DECISIONING</div>
          </div>
        </div>
        <h2 style={{ fontSize: 26, fontWeight: 900, margin: "0 0 6px", background: `linear-gradient(135deg,${C.text},${C.accent1})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>How It Works</h2>
        <p style={{ color: C.muted, fontSize: 13, margin: "0 0 28px" }}>Five steps from raw documents to a fully explainable credit decision</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
          {HOW_IT_WORKS.map((s, i) => (
            <div key={i} style={{ display: "flex", gap: 14, paddingBottom: i < HOW_IT_WORKS.length - 1 ? 20 : 0, position: "relative" }}>
              {i < HOW_IT_WORKS.length - 1 && (
                <div style={{ position: "absolute", left: 19, top: 40, width: 2, height: "calc(100% - 20px)", background: `linear-gradient(${C.accent1}60,transparent)`, borderRadius: 2 }} />
              )}
              <div style={{ flexShrink: 0, width: 40, height: 40, borderRadius: "50%", background: `${C.accent1}18`, border: `1.5px solid ${C.accent1}40`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, zIndex: 1 }}>{s.icon}</div>
              <div style={{ paddingTop: 4 }}>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 2 }}>{s.title}</div>
                <div style={{ color: C.muted, fontSize: 12, lineHeight: 1.5 }}>{s.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right: Auth form */}
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "40px" }}>
        <div style={{ width: "100%", maxWidth: 420 }}>
          {/* Tab switcher */}
          <div style={{ display: "flex", background: C.surface, borderRadius: 12, padding: 4, marginBottom: 28, border: `1px solid ${C.border}` }}>
            {["login", "register"].map(t => (
              <button key={t} onClick={() => { setTab(t); setError(""); }} style={{ flex: 1, padding: "10px", borderRadius: 9, border: "none", cursor: "pointer", background: tab === t ? `linear-gradient(135deg,${C.accent1},${C.accent2})` : "transparent", color: tab === t ? "#000" : C.muted, fontSize: 13, fontWeight: 700, transition: "all .2s" }}>
                {t === "login" ? "Sign In" : "Register"}
              </button>
            ))}
          </div>

          <GlowCard glow={C.accent1} style={{ padding: 28 }}>
            <h3 style={{ margin: "0 0 20px", fontSize: 20, fontWeight: 800 }}>{tab === "login" ? "Welcome back" : "Create account"}</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {tab === "register" && (
                <div>
                  <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: C.muted, letterSpacing: 1.2, marginBottom: 8 }}>FULL NAME</label>
                  <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Rajesh Kumar" style={iStyle} />
                </div>
              )}
              <div>
                <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: C.muted, letterSpacing: 1.2, marginBottom: 8 }}>EMAIL</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@credisense.ai" style={iStyle} />
              </div>
              <div>
                <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: C.muted, letterSpacing: 1.2, marginBottom: 8 }}>PASSWORD</label>
                <div style={{ position: "relative" }}>
                  <input type={showPw ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === "Enter" && submit()} placeholder="••••••••" style={{ ...iStyle, paddingRight: 44 }} />
                  <button onClick={() => setShowPw(!showPw)} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: C.muted, cursor: "pointer", fontSize: 16 }}>{showPw ? "🙈" : "👁"}</button>
                </div>
              </div>
              {tab === "register" && (
                <>
                  <div>
                    <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: C.muted, letterSpacing: 1.2, marginBottom: 8 }}>CONFIRM PASSWORD</label>
                    <input type="password" value={confirm} onChange={e => setConfirm(e.target.value)} placeholder="••••••••" style={iStyle} />
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    <div>
                      <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: C.muted, letterSpacing: 1.2, marginBottom: 8 }}>ROLE</label>
                      <select value={role} onChange={e => setRole(e.target.value)} style={{ ...iStyle }}>
                        {["Credit Officer", "Analyst", "Risk Manager", "Admin"].map(r => <option key={r}>{r}</option>)}
                      </select>
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: C.muted, letterSpacing: 1.2, marginBottom: 8 }}>DEPARTMENT</label>
                      <select value={dept} onChange={e => setDept(e.target.value)} style={{ ...iStyle }}>
                        {["Corporate Lending", "Credit Risk", "Risk Analytics", "Retail Lending"].map(d => <option key={d}>{d}</option>)}
                      </select>
                    </div>
                  </div>
                </>
              )}
              {error && <div style={{ padding: "10px 14px", background: `${C.danger}15`, border: `1px solid ${C.danger}40`, borderRadius: 8, color: C.danger, fontSize: 12 }}>{error}</div>}
              <button onClick={submit} disabled={loading} style={{ width: "100%", padding: "14px", borderRadius: 11, border: "none", cursor: loading ? "not-allowed" : "pointer", background: loading ? C.border : `linear-gradient(135deg,${C.accent1},${C.accent2})`, color: "#000", fontSize: 14, fontWeight: 800, boxShadow: loading ? "none" : `0 0 28px ${C.accent1}40` }}>
                {loading ? "⏳ Please wait…" : tab === "login" ? "Sign In →" : "Create Account →"}
              </button>
            </div>
          </GlowCard>

          {/* Demo accounts */}
          {tab === "login" && (
            <div style={{ marginTop: 18, padding: 18, background: C.surface, borderRadius: 13, border: `1px solid ${C.border}` }}>
              <div style={{ fontSize: 10, color: C.muted, fontWeight: 700, letterSpacing: 1.2, marginBottom: 12 }}>DEMO ACCOUNTS — click to autofill</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                {DEMO_ACCOUNTS.map(u => (
                  <button key={u.id} onClick={() => fill(u)} style={{ display: "flex", alignItems: "center", gap: 11, padding: "9px 13px", background: C.card, borderRadius: 9, border: `1px solid ${C.border}`, cursor: "pointer", textAlign: "left", transition: "border-color .2s" }}
                    onMouseEnter={e => e.currentTarget.style.borderColor = C.accent1}
                    onMouseLeave={e => e.currentTarget.style.borderColor = C.border}>
                    <div style={{ width: 32, height: 32, borderRadius: "50%", flexShrink: 0, background: `linear-gradient(135deg,${u.color},${C.accent2})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 800, color: "#000" }}>{u.avatar}</div>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 700, color: C.text }}>{u.name}</div>
                      <div style={{ fontSize: 10, color: C.muted }}>{u.role} · {u.email}</div>
                    </div>
                    <div style={{ marginLeft: "auto", fontSize: 11, color: C.accent1 }}>↗</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Guest mode */}
          <div style={{ marginTop: 16, textAlign: "center" }}>
            <div style={{ fontSize: 11, color: C.muted, marginBottom: 10 }}>Just browsing? No account needed.</div>
            <button onClick={onGuest}
              style={{ width: "100%", padding: "11px", borderRadius: 10, border: `1px solid ${C.border}`, background: "transparent", color: C.muted, fontSize: 13, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, transition: "all .2s" }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = C.muted; e.currentTarget.style.color = C.text; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.color = C.muted; }}>
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
                <circle cx="8" cy="5.5" r="3" stroke="currentColor" strokeWidth="1.4"/>
                <path d="M2 14c0-3.3 2.7-6 6-6s6 2.7 6 6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
              </svg>
              Continue as Guest
              <span style={{ fontSize: 10, padding: "2px 7px", borderRadius: 10, background: `${C.warn}20`, color: C.warn, fontWeight: 700 }}>Limited</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
