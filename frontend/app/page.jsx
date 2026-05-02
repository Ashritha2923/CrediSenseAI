// ─────────────────────────────────────────────────────────────────────
// app/page.jsx
// Main app shell — routes between pages, wires all components
// ─────────────────────────────────────────────────────────────────────
"use client";
import { useState } from "react";
import { C } from "../components/ui";
import { GlowTick } from "../components/ui";
import AuthPage   from "../components/AuthPage";
import HomePage   from "../components/HomePage";
import AnalyzeForm from "../components/AnalyzeForm";
import Dashboard  from "../components/Dashboard";
import Sidebar    from "../components/Sidebar";
import { generateAnalysis, DEMO_COMPANIES } from "../lib/analysis";

const LOADING_STEPS = [
  "📄 Parsing financial documents...",
  "🔍 Extracting GST & bank data...",
  "🕵️ Running fraud detection...",
  "🌐 Researching promoter background...",
  "📊 Analysing sector intelligence...",
  "⚖️ Scoring litigation risk...",
  "🧠 Computing credit risk model...",
  "📝 Generating CAM report...",
];

export default function CrediSenseAI() {
  const [appPage,   setAppPage]   = useState("landing");  // landing | auth | app
  const [user,      setUser]      = useState(null);
  const [page,      setPage]      = useState("home");      // home | analyze | loading | dashboard
  const [analysis,  setAnalysis]  = useState(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [collapsed, setCollapsed] = useState(false);
  const [loadStep,  setLoadStep]  = useState(0);

  // ── Auth ──────────────────────────────────────────────────────────
  const handleAuth   = (u)  => { setUser(u); setAppPage("app"); setPage("home"); };
  const handleLogout = ()   => { setUser(null); setAppPage("landing"); setAnalysis(null); };

  // ── Run analysis ──────────────────────────────────────────────────
  const runAnalysis = async ({ company, sector, loan, collateral, notes, overrides = {} }) => {
    setLoadStep(0);
    setPage("loading");
    for (let i = 0; i < LOADING_STEPS.length; i++) {
      await new Promise(r => setTimeout(r, 560));
      setLoadStep(i);
    }
    const result = generateAnalysis(company, loan, collateral, sector, notes, overrides);
    setAnalysis(result);
    setActiveTab("overview");
    await new Promise(r => setTimeout(r, 200));
    setPage("dashboard");
  };

  // ── Load demo company ─────────────────────────────────────────────
  const loadDemo = (demo) => {
    setPage("analyze");
    // AnalyzeForm will receive this as initialData
    setAnalysis(null);
    setPendingDemo(demo);
  };
  const [pendingDemo, setPendingDemo] = useState(null);

  // ── Landing page ──────────────────────────────────────────────────
  if (appPage === "landing") {
    const kf = `
      @keyframes pulse-ring { 0%,100%{opacity:.18;transform:scale(1)} 50%{opacity:.32;transform:scale(1.08)} }
      @keyframes drift1 { 0%,100%{transform:translate(-50%,-50%) scale(1)} 50%{transform:translate(-52%,-48%) scale(1.06)} }
      @keyframes drift2 { 0%,100%{transform:translate(-50%,-50%) scale(1)} 50%{transform:translate(-47%,-53%) scale(1.04)} }
      @keyframes drift3 { 0%,100%{transform:translate(-50%,-50%) scale(1)} 50%{transform:translate(-53%,-51%) scale(1.07)} }
      @keyframes fadeUp { from{opacity:0;transform:translateY(28px)} to{opacity:1;transform:translateY(0)} }
      @keyframes shimmer { 0%{background-position:200% center} 100%{background-position:-200% center} }
      @keyframes spin-slow { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
      @keyframes glow-pulse { 0%,100%{box-shadow:0 0 24px #00D4FF40,0 0 60px #00D4FF18} 50%{box-shadow:0 0 40px #00D4FF70,0 0 90px #00D4FF30} }
      @keyframes badge-in { from{opacity:0;transform:scale(.85) translateY(-6px)} to{opacity:1;transform:scale(1) translateY(0)} }
      @keyframes line-scan { 0%{transform:translateY(-100%)} 100%{transform:translateY(800%)} }
      @keyframes ticker { 0%{transform:translateX(0)} 100%{transform:translateX(-50%)} }
      @keyframes card-hover { from{transform:translateY(0)} to{transform:translateY(-4px)} }
    `;

    const FEATURES = [
      { symbol: (
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <rect x="4" y="3" width="14" height="18" rx="2" stroke="#00D4FF" strokeWidth="1.5"/>
            <path d="M8 8h6M8 11h6M8 14h4" stroke="#00D4FF" strokeWidth="1.3" strokeLinecap="round"/>
            <circle cx="20" cy="20" r="5" stroke="#7B61FF" strokeWidth="1.5"/>
            <path d="M23.5 23.5L26 26" stroke="#7B61FF" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        ), title: "Document AI Parser", desc: "PDF · CSV · Excel · JSON — GST filings, bank statements, annual reports extracted in seconds", color: C.accent1 },
      { symbol: (
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <path d="M14 3L24 8V14C24 19.5 19.5 24.2 14 25.5C8.5 24.2 4 19.5 4 14V8L14 3Z" stroke="#FF4D6D" strokeWidth="1.5" strokeLinejoin="round"/>
            <path d="M10 14l3 3 5-5" stroke="#FF4D6D" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        ), title: "Fraud Detection", desc: "GSTR-2A vs 3B mismatch, circular trading pattern and shell entity detection", color: C.danger },
      { symbol: (
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <circle cx="14" cy="14" r="4" stroke="#7B61FF" strokeWidth="1.5"/>
            <circle cx="4"  cy="6"  r="2.5" stroke="#7B61FF" strokeWidth="1.2"/>
            <circle cx="24" cy="6"  r="2.5" stroke="#7B61FF" strokeWidth="1.2"/>
            <circle cx="4"  cy="22" r="2.5" stroke="#7B61FF" strokeWidth="1.2"/>
            <circle cx="24" cy="22" r="2.5" stroke="#7B61FF" strokeWidth="1.2"/>
            <path d="M6.5 7.5L10.5 11M17.5 11L21.5 7.5M6.5 20.5L10.5 17M17.5 17L21.5 20.5" stroke="#7B61FF" strokeWidth="1.2" strokeLinecap="round"/>
          </svg>
        ), title: "Promoter Network", desc: "Director relationship graph across linked entities — spot hidden connections instantly", color: C.accent2 },
      { symbol: (
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <polyline points="3,20 8,14 12,17 17,9 22,12 25,7" stroke="#FFB800" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <circle cx="8"  cy="14" r="2" fill="#FFB800"/>
            <circle cx="17" cy="9"  r="2" fill="#FFB800"/>
            <circle cx="25" cy="7"  r="2" fill="#FFB800"/>
          </svg>
        ), title: "Risk Timeline", desc: "5-year credit risk trend with predictive early-warning signals and scenario simulation", color: C.gold },
      { symbol: (
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <circle cx="14" cy="10" r="4" stroke="#00FFB3" strokeWidth="1.5"/>
            <path d="M6 24c0-4.4 3.6-8 8-8s8 3.6 8 8" stroke="#00FFB3" strokeWidth="1.5" strokeLinecap="round"/>
            <circle cx="22" cy="8" r="2.5" stroke="#00FFB3" strokeWidth="1.2"/>
            <path d="M22 11c2 1 3.5 3 3.5 5.5" stroke="#00FFB3" strokeWidth="1.2" strokeLinecap="round"/>
          </svg>
        ), title: "Promoter Background", desc: "Automated CIBIL, MCA, PMLA, RBI watchlist and litigation search across all forums", color: C.accent3 },
      { symbol: (
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <rect x="3" y="6" width="22" height="16" rx="3" stroke="#00D4FF" strokeWidth="1.5"/>
            <path d="M8 13h4M8 17h8" stroke="#00D4FF" strokeWidth="1.3" strokeLinecap="round"/>
            <circle cx="19" cy="13" r="3" stroke="#00D4FF" strokeWidth="1.2"/>
            <path d="M21.2 15.2L23 17" stroke="#00D4FF" strokeWidth="1.3" strokeLinecap="round"/>
          </svg>
        ), title: "AI Credit Assistant", desc: "Ask anything — natural language Q&A on every dimension of the credit analysis", color: C.accent1 },
    ];

    const STATS = [
      { val: "₹23L Cr", label: "Credit Market Served" },
      { val: "12 min",  label: "Avg. Decision Time"  },
      { val: "99.2%",   label: "Parser Accuracy"     },
      { val: "5 Dims",  label: "Risk Dimensions"     },
    ];

    return (
      <div style={{ minHeight: "100vh", background: C.bg, color: C.text, fontFamily: "'DM Sans','Segoe UI',sans-serif", overflowX: "hidden" }}>
        <style>{kf}</style>

        {/* ── Ambient background ── */}
        <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", overflow: "hidden" }}>
          {/* Large gradient orbs */}
          <div style={{ position:"absolute", width:600, height:600, borderRadius:"50%", top:"8%", left:"60%", background:C.accent1, opacity:.045, filter:"blur(120px)", animation:"drift1 12s ease-in-out infinite" }} />
          <div style={{ position:"absolute", width:500, height:500, borderRadius:"50%", top:"55%", left:"10%", background:C.accent2, opacity:.05, filter:"blur(100px)", animation:"drift2 15s ease-in-out infinite" }} />
          <div style={{ position:"absolute", width:380, height:380, borderRadius:"50%", top:"30%", left:"40%", background:C.accent3, opacity:.03, filter:"blur(90px)", animation:"drift3 18s ease-in-out infinite" }} />
          {/* Subtle grid */}
          <div style={{ position:"absolute", inset:0, backgroundImage:`linear-gradient(${C.border}22 1px,transparent 1px),linear-gradient(90deg,${C.border}22 1px,transparent 1px)`, backgroundSize:"60px 60px", opacity:.4 }} />
          {/* Scan line */}
          <div style={{ position:"absolute", left:0, right:0, height:120, background:`linear-gradient(transparent,${C.accent1}06,transparent)`, animation:"line-scan 8s linear infinite" }} />
        </div>

        {/* ── NAV ── */}
        <nav style={{ position:"relative", zIndex:10, maxWidth:1200, margin:"0 auto", padding:"22px 40px", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          {/* Logo */}
          <div style={{ display:"flex", alignItems:"center", gap:14 }}>
            {/* Animated logo mark */}
            <div style={{ position:"relative", width:46, height:46 }}>
              <div style={{ position:"absolute", inset:-4, borderRadius:14, border:`1.5px solid ${C.accent1}40`, animation:"pulse-ring 3s ease-in-out infinite" }} />
              <div style={{ width:46, height:46, borderRadius:12, background:`linear-gradient(135deg,${C.accent1},${C.accent2})`, display:"flex", alignItems:"center", justifyContent:"center", boxShadow:`0 0 28px ${C.accent1}50`, animation:"glow-pulse 3s ease-in-out infinite" }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M12 2L4 6V12C4 16.8 7.6 21.2 12 22.5C16.4 21.2 20 16.8 20 12V6L12 2Z" fill="none" stroke="#000" strokeWidth="1.6" strokeLinejoin="round"/>
                  <circle cx="12" cy="12" r="3" fill="#000"/>
                  <path d="M12 6V9M12 15V18M6 12H9M15 12H18" stroke="#000" strokeWidth="1.4" strokeLinecap="round"/>
                </svg>
              </div>
            </div>
            <div>
              <div style={{ fontSize:20, fontWeight:900, letterSpacing:-0.5, lineHeight:1 }}>
                <span style={{ color:C.text }}>Credi</span>
                <span style={{ background:`linear-gradient(90deg,${C.accent1},${C.accent2})`, WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>Sense</span>
                <span style={{ background:`linear-gradient(90deg,${C.accent2},${C.accent3})`, WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", fontSize:13, verticalAlign:"super", fontWeight:900, marginLeft:2 }}>AI</span>
              </div>
              <div style={{ fontSize:8.5, color:C.muted, letterSpacing:2.5, marginTop:2 }}>INTELLIGENT CREDIT DECISIONING</div>
            </div>
          </div>
          {/* Nav buttons */}
          <div style={{ display:"flex", gap:10, alignItems:"center" }}>
            <button onClick={() => { const u={id:0,name:"Guest",email:"guest@credisense.ai",role:"Guest",department:"Guest Access",avatar:"G",color:C.muted,isGuest:true}; setUser(u); setAppPage("app"); setPage("home"); }}
              style={{ padding:"9px 20px", borderRadius:9, border:`1px solid ${C.border}`, background:"transparent", color:C.muted, fontSize:12, fontWeight:700, cursor:"pointer", letterSpacing:.3, transition:"all .2s" }}
              onMouseEnter={e=>{e.currentTarget.style.borderColor=C.accent1;e.currentTarget.style.color=C.accent1}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor=C.border;e.currentTarget.style.color=C.muted}}>
              Guest Mode
            </button>
            <button onClick={() => setAppPage("auth")}
              style={{ padding:"9px 24px", borderRadius:9, border:"none", cursor:"pointer", background:`linear-gradient(135deg,${C.accent1},${C.accent2})`, color:"#000", fontSize:13, fontWeight:800, boxShadow:`0 0 24px ${C.accent1}40`, letterSpacing:.2 }}>
              Get Started →
            </button>
          </div>
        </nav>

        {/* ── HERO ── */}
        <div style={{ position:"relative", zIndex:1, maxWidth:1100, margin:"0 auto", padding:"60px 40px 50px", textAlign:"center" }}>

          {/* Badge */}
          <div style={{ display:"inline-flex", alignItems:"center", gap:8, background:`${C.accent1}10`, border:`1px solid ${C.accent1}30`, borderRadius:24, padding:"6px 18px", marginBottom:32, fontSize:11.5, color:C.accent1, letterSpacing:.8, animation:"badge-in .7s ease forwards", fontWeight:600 }}>
            <span style={{ width:6, height:6, borderRadius:"50%", background:C.accent1, display:"inline-block", boxShadow:`0 0 8px ${C.accent1}` }} />
            AI-Powered Credit Appraisal · Indian Banking
          </div>

          {/* Main title */}
          <div style={{ marginBottom:24, animation:"fadeUp .8s ease .1s both" }}>
            {/* "CrediSense AI" as large display text */}
            <div style={{ fontSize:"clamp(18px,3vw,26px)", fontWeight:700, color:C.muted, letterSpacing:4, textTransform:"uppercase", marginBottom:10 }}>
              Presenting
            </div>
            <div style={{ display:"inline-block", position:"relative" }}>
              {/* Glow behind title */}
              <div style={{ position:"absolute", inset:"-10px -20px", background:`radial-gradient(ellipse,${C.accent1}15 0%,transparent 70%)`, borderRadius:24, pointerEvents:"none" }} />
              <h1 style={{ fontSize:"clamp(44px,7vw,86px)", fontWeight:900, lineHeight:.95, margin:0, letterSpacing:-3, position:"relative" }}>
                <span style={{ background:`linear-gradient(120deg,#fff 0%,${C.accent1} 40%,${C.accent2} 70%,${C.accent3} 100%)`, WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", backgroundSize:"200% auto", animation:"shimmer 4s linear infinite" }}>
                  CrediSense
                </span>
                {/* AI badge */}
                <span style={{ display:"inline-flex", alignItems:"center", justifyContent:"center", background:`linear-gradient(135deg,${C.accent2},${C.accent3})`, WebkitBackgroundClip:"unset", WebkitTextFillColor:"unset", color:"#000", fontSize:"clamp(14px,2vw,22px)", fontWeight:900, padding:"4px 12px", borderRadius:8, verticalAlign:"super", marginLeft:8, letterSpacing:1, boxShadow:`0 0 20px ${C.accent2}60` }}>
                  AI
                </span>
              </h1>
            </div>
            <div style={{ fontSize:"clamp(15px,2.2vw,22px)", fontWeight:600, color:C.muted, marginTop:14, letterSpacing:.5 }}>
              Corporate Credit Intelligence Platform
            </div>
          </div>

          {/* Subtext */}
          <p style={{ fontSize:16, color:C.muted, maxWidth:520, margin:"0 auto 44px", lineHeight:1.8, animation:"fadeUp .8s ease .25s both" }}>
            From raw documents to a fully explainable credit decision in&nbsp;
            <span style={{ color:C.accent1, fontWeight:700 }}>12 minutes</span> — AI-driven fraud detection, risk scoring and CAM generation for Indian banks.
          </p>

          {/* CTA buttons */}
          <div style={{ display:"flex", gap:14, justifyContent:"center", flexWrap:"wrap", marginBottom:56, animation:"fadeUp .8s ease .35s both" }}>
            <button onClick={() => setAppPage("auth")}
              style={{ padding:"14px 38px", borderRadius:12, border:"none", cursor:"pointer", background:`linear-gradient(135deg,${C.accent1},${C.accent2})`, color:"#000", fontSize:15, fontWeight:800, boxShadow:`0 0 36px ${C.accent1}50`, letterSpacing:.3, transition:"transform .2s,box-shadow .2s" }}
              onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-2px)";e.currentTarget.style.boxShadow=`0 0 50px ${C.accent1}70`}}
              onMouseLeave={e=>{e.currentTarget.style.transform="translateY(0)";e.currentTarget.style.boxShadow=`0 0 36px ${C.accent1}50`}}>
              Get Started →
            </button>
            <button onClick={() => setAppPage("auth")}
              style={{ padding:"14px 38px", borderRadius:12, border:`1.5px solid ${C.accent1}50`, background:`${C.accent1}08`, color:C.accent1, fontSize:15, fontWeight:700, cursor:"pointer", letterSpacing:.3, backdropFilter:"blur(8px)", transition:"all .2s" }}
              onMouseEnter={e=>{e.currentTarget.style.background=`${C.accent1}18`;e.currentTarget.style.borderColor=C.accent1}}
              onMouseLeave={e=>{e.currentTarget.style.background=`${C.accent1}08`;e.currentTarget.style.borderColor=`${C.accent1}50`}}>
              Try Demo
            </button>
            <button onClick={() => { const u={id:0,name:"Guest",email:"guest@credisense.ai",role:"Guest",department:"Guest Access",avatar:"G",color:C.muted,isGuest:true}; setUser(u); setAppPage("app"); setPage("home"); }}
              style={{ padding:"14px 38px", borderRadius:12, border:`1.5px solid ${C.border}`, background:"transparent", color:C.muted, fontSize:15, fontWeight:600, cursor:"pointer", letterSpacing:.3, transition:"all .2s" }}
              onMouseEnter={e=>{e.currentTarget.style.borderColor=C.muted;e.currentTarget.style.color=C.text}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor=C.border;e.currentTarget.style.color=C.muted}}>
              👁 Guest Mode
            </button>
          </div>

          {/* Stats row */}
          <div style={{ display:"flex", justifyContent:"center", gap:0, flexWrap:"wrap", marginBottom:64, animation:"fadeUp .8s ease .45s both" }}>
            {STATS.map((s, i) => (
              <div key={i} style={{ padding:"18px 36px", position:"relative" }}>
                {i < STATS.length-1 && <div style={{ position:"absolute", right:0, top:"20%", height:"60%", width:1, background:C.border }} />}
                <div style={{ fontSize:"clamp(20px,3vw,30px)", fontWeight:900, color:C.accent1, lineHeight:1 }}>{s.val}</div>
                <div style={{ fontSize:11, color:C.muted, marginTop:4, letterSpacing:.5 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* ── FEATURE GRID ── */}
        <div style={{ position:"relative", zIndex:1, maxWidth:1100, margin:"0 auto 80px", padding:"0 40px" }}>
          <div style={{ textAlign:"center", marginBottom:36, animation:"fadeUp .8s ease .5s both" }}>
            <div style={{ fontSize:11, fontWeight:700, color:C.accent1, letterSpacing:3, textTransform:"uppercase", marginBottom:10 }}>Platform Capabilities</div>
            <div style={{ fontSize:"clamp(20px,2.5vw,28px)", fontWeight:800, color:C.text }}>Everything your credit team needs</div>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14, animation:"fadeUp .8s ease .6s both" }}>
            {FEATURES.map((f, i) => (
              <div key={f.title}
                style={{ background:`linear-gradient(145deg,${C.card},${C.surface})`, border:`1px solid ${C.border}`, borderRadius:16, padding:"24px 22px", cursor:"default", transition:"all .25s", position:"relative", overflow:"hidden" }}
                onMouseEnter={e=>{ e.currentTarget.style.borderColor=f.color+"60"; e.currentTarget.style.boxShadow=`0 0 32px ${f.color}18`; e.currentTarget.style.transform="translateY(-3px)"; }}
                onMouseLeave={e=>{ e.currentTarget.style.borderColor=C.border; e.currentTarget.style.boxShadow="none"; e.currentTarget.style.transform="translateY(0)"; }}>
                {/* Top accent line */}
                <div style={{ position:"absolute", top:0, left:0, right:0, height:2, background:`linear-gradient(90deg,transparent,${f.color}60,transparent)` }} />
                <div style={{ width:48, height:48, borderRadius:12, background:`${f.color}12`, border:`1px solid ${f.color}25`, display:"flex", alignItems:"center", justifyContent:"center", marginBottom:14 }}>
                  {f.symbol}
                </div>
                <div style={{ fontWeight:700, fontSize:14, marginBottom:6, color:C.text }}>{f.title}</div>
                <div style={{ color:C.muted, fontSize:12, lineHeight:1.6 }}>{f.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* ── FOOTER STRIP ── */}
        <div style={{ position:"relative", zIndex:1, borderTop:`1px solid ${C.border}`, padding:"20px 40px", display:"flex", justifyContent:"center", alignItems:"center", gap:8 }}>
          <div style={{ width:20, height:20, borderRadius:5, background:`linear-gradient(135deg,${C.accent1},${C.accent2})`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, color:"#000", fontWeight:900 }}>C</div>
          <span style={{ fontSize:12, color:C.muted }}>CrediSenseAI · Built for Indian Banking · © 2024</span>
        </div>
      </div>
    );
  }

  // ── Auth page ─────────────────────────────────────────────────────
  const guestLogin = () => { setUser({id:0,name:"Guest",email:"guest@credisense.ai",role:"Guest",department:"Guest Access",avatar:"G",color:C.muted,isGuest:true}); setAppPage("app"); setPage("home"); };
  if (appPage === "auth") return <AuthPage onAuth={handleAuth} onGuest={guestLogin} />;

  // ── App (authenticated) ───────────────────────────────────────────
  const isGuest = user?.isGuest;
  const Layout = ({ children }) => (
    <div style={{ display: "flex", minHeight: "100vh", background: C.bg, color: C.text, fontFamily: "'DM Sans','Segoe UI',sans-serif" }}>
      <Sidebar
        user={user} page={page} setPage={setPage}
        analysis={analysis} activeTab={activeTab} setActiveTab={setActiveTab}
        onLogout={handleLogout} collapsed={collapsed} setCollapsed={setCollapsed}
      />
      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        {/* Guest banner */}
        {isGuest && (
          <div style={{ background: `linear-gradient(90deg,${C.warn}18,${C.warn}08)`, borderBottom: `1px solid ${C.warn}30`, padding: "8px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexShrink: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: C.warn, fontWeight: 600 }}>
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M8 2L14.5 13.5H1.5Z" stroke="#FF9B00" strokeWidth="1.3" strokeLinejoin="round"/><path d="M8 6.5V9.5" stroke="#FF9B00" strokeWidth="1.4" strokeLinecap="round"/><circle cx="8" cy="11.5" r=".8" fill="#FF9B00"/></svg>
              Guest Mode — Downloads disabled · File upload limited to 1 file
            </div>
            <button onClick={() => setAppPage("auth")} style={{ padding: "4px 14px", borderRadius: 7, border: `1px solid ${C.warn}50`, background: `${C.warn}15`, color: C.warn, fontSize: 11, fontWeight: 700, cursor: "pointer" }}>
              Sign In for Full Access
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  );

  // Home
  if (page === "home") return (
    <Layout>
      <HomePage
        user={user}
        onNewAnalysis={() => { setPendingDemo(null); setPage("analyze"); }}
        onLoadDemo={(demo) => { setPendingDemo(demo); setPage("analyze"); }}
      />
    </Layout>
  );

  // Analyze form
  if (page === "analyze") return (
    <Layout>
      <AnalyzeForm
        key={pendingDemo?.id ?? "manual"}
        initialData={pendingDemo}
        onSubmit={runAnalysis}
        isGuest={isGuest}
      />
    </Layout>
  );

  // Loading screen
  if (page === "loading") return (
    <Layout>
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ textAlign: "center", maxWidth: 420 }}>
          <div style={{ fontSize: 48, marginBottom: 20 }}>🧠</div>
          <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 6 }}>Analysing Credit Profile</div>
          <div style={{ color: C.muted, marginBottom: 32, fontSize: 14 }}>Running all 8 modules simultaneously</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {LOADING_STEPS.map((step, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 16px", background: i <= loadStep ? `${C.accent1}12` : C.surface, borderRadius: 10, border: `1px solid ${i <= loadStep ? C.accent1 + "40" : C.border}`, transition: "all .3s" }}>
                <span style={{ fontSize: 18, display: "flex", alignItems: "center" }}>
                  {i < loadStep ? <GlowTick size={20} color={C.accent1} /> : i === loadStep ? "⏳" : "○"}
                </span>
                <span style={{ fontSize: 13, color: i <= loadStep ? C.text : C.muted }}>{step}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );

  // Dashboard
  if (page === "dashboard" && analysis) return (
    <Layout>
      <Dashboard analysis={analysis} activeTab={activeTab} setActiveTab={setActiveTab} isGuest={isGuest} />
    </Layout>
  );

  return null;
}
