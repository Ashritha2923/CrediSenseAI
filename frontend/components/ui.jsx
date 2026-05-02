// ─────────────────────────────────────────────────────────────────────
// components/ui.jsx
// Design tokens + reusable UI primitives
// ─────────────────────────────────────────────────────────────────────
"use client";

export const Tick = ({ size = 16, color = "#00E676" }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0 }}>
    <circle cx="8" cy="8" r="7" fill={`${color}20`} stroke={color} strokeWidth="1.2"/>
    <path d="M4.5 8.5 L7 11 L11.5 5.5" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

export const GlowTick = ({ size = 16, color = "#00E676" }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0, filter: `drop-shadow(0 0 4px ${color})` }}>
    <circle cx="8" cy="8" r="7" fill={`${color}20`} stroke={color} strokeWidth="1.2"/>
    <path d="M4.5 8.5 L7 11 L11.5 5.5" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

export const C = {
  bg:      "#0A0E1A",
  surface: "#0F1629",
  card:    "#141B2D",
  sidebar: "#0C1120",
  border:  "#1E2D4A",
  accent1: "#00D4FF",
  accent2: "#7B61FF",
  accent3: "#00FFB3",
  gold:    "#FFB800",
  danger:  "#FF4D6D",
  warn:    "#FF9B00",
  success: "#00E676",
  text:    "#E8EDF5",
  muted:   "#6B7A99",
};

export const decisionColor = (d) =>
  d === "APPROVED" ? C.success : d === "CONDITIONAL APPROVAL" ? C.warn : C.danger;

export function GlowCard({ children, style = {}, glow = C.accent1 }) {
  return (
    <div style={{
      background: C.card,
      border: `1px solid ${C.border}`,
      borderRadius: 16,
      padding: 24,
      position: "relative",
      overflow: "hidden",
      boxShadow: `0 0 40px ${glow}10, 0 4px 24px #00000060`,
      ...style,
    }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg,transparent,${glow},transparent)` }} />
      {children}
    </div>
  );
}

export function Badge({ label, color }) {
  return (
    <span style={{
      display: "inline-block", padding: "3px 10px", borderRadius: 20,
      fontSize: 11, fontWeight: 700, letterSpacing: 1,
      background: `${color}20`, color, border: `1px solid ${color}40`,
    }}>{label}</span>
  );
}

export function ScoreRing({ score, size = 120, label }) {
  const rad   = size / 2 - 12;
  const circ  = 2 * Math.PI * rad;
  const color = score >= 75 ? C.success : score >= 55 ? C.warn : C.danger;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size/2} cy={size/2} r={rad} fill="none" stroke={`${color}20`} strokeWidth={8} />
        <circle cx={size/2} cy={size/2} r={rad} fill="none" stroke={color} strokeWidth={8}
          strokeDasharray={circ} strokeDashoffset={circ * (1 - score / 100)}
          strokeLinecap="round" style={{ transition: "stroke-dashoffset 1.5s ease" }} />
        <text x={size/2} y={size/2 + 2} textAnchor="middle" dominantBaseline="middle"
          fill={color} fontSize={size * 0.22} fontWeight="800"
          style={{ transform: `rotate(90deg) translate(0,-${size}px)` }}>
          <tspan style={{ transform: "none" }}>{score}</tspan>
        </text>
      </svg>
      {label && <span style={{ color: C.muted, fontSize: 11, fontWeight: 600, letterSpacing: 1 }}>{label}</span>}
    </div>
  );
}

export function MetricCard({ label, value, sub, color = C.accent1, icon }) {
  return (
    <GlowCard glow={color} style={{ padding: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ color: C.muted, fontSize: 11, fontWeight: 700, letterSpacing: 1.5, marginBottom: 8 }}>{label}</div>
          <div style={{ color, fontSize: 26, fontWeight: 800, lineHeight: 1 }}>{value}</div>
          {sub && <div style={{ color: C.muted, fontSize: 12, marginTop: 4 }}>{sub}</div>}
        </div>
        {icon && <div style={{ fontSize: 28, opacity: 0.7 }}>{icon}</div>}
      </div>
    </GlowCard>
  );
}

export function ProgressBar({ value, max = 100, color, label, sublabel }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
        <span style={{ color: C.text, fontSize: 13, fontWeight: 600 }}>{label}</span>
        <span style={{ color, fontSize: 13, fontWeight: 700 }}>{sublabel || value}</span>
      </div>
      <div style={{ height: 6, background: `${color}20`, borderRadius: 3, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${(value / max) * 100}%`, borderRadius: 3, background: `linear-gradient(90deg,${color}80,${color})`, transition: "width 1s ease", boxShadow: `0 0 10px ${color}60` }} />
      </div>
    </div>
  );
}

export function SectionLabel({ children }) {
  return (
    <div style={{ fontSize: 11, fontWeight: 700, color: C.muted, letterSpacing: 2, marginBottom: 14, textTransform: "uppercase" }}>
      {children}
    </div>
  );
}

export function Input({ label, ...props }) {
  return (
    <div>
      {label && <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: C.muted, letterSpacing: 1.2, marginBottom: 8 }}>{label}</label>}
      <input {...props} style={{ width: "100%", padding: "12px 15px", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, color: C.text, fontSize: 14, outline: "none", boxSizing: "border-box", ...props.style }} />
    </div>
  );
}

export function Btn({ children, variant = "primary", ...props }) {
  const base = { padding: "12px 24px", borderRadius: 10, border: "none", cursor: "pointer", fontSize: 14, fontWeight: 700, transition: "all .2s" };
  const styles = {
    primary:  { ...base, background: `linear-gradient(135deg,${C.accent1},${C.accent2})`, color: "#000", boxShadow: `0 0 20px ${C.accent1}40` },
    ghost:    { ...base, background: "transparent", border: `1px solid ${C.border}`, color: C.text },
    danger:   { ...base, background: `${C.danger}20`, border: `1px solid ${C.danger}40`, color: C.danger },
    success:  { ...base, background: `${C.success}20`, border: `1px solid ${C.success}40`, color: C.success },
  };
  return <button {...props} style={{ ...styles[variant], ...props.style }}>{children}</button>;
}
