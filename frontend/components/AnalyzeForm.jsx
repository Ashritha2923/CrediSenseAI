// ─────────────────────────────────────────────────────────────────────
// components/AnalyzeForm.jsx
// New analysis form — with demo presets and fixed file upload
// ─────────────────────────────────────────────────────────────────────
"use client";
import { useState, useRef } from "react";
import { C, GlowCard } from "./ui";
import { DEMO_COMPANIES, SECTOR_OPTIONS } from "../lib/analysis";
import { parseFiles } from "../lib/parsers";
import { GlowTick } from "./ui";

const CrossIcon = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0 }}>
    <circle cx="8" cy="8" r="7" fill="#FF4D6D20" stroke="#FF4D6D" strokeWidth="1.2"/>
    <path d="M5.5 5.5 L10.5 10.5 M10.5 5.5 L5.5 10.5" stroke="#FF4D6D" strokeWidth="1.6" strokeLinecap="round"/>
  </svg>
);

const WarnIcon = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0 }}>
    <path d="M8 2 L14.5 13.5 H1.5 Z" fill="#FF9B0020" stroke="#FF9B00" strokeWidth="1.2" strokeLinejoin="round"/>
    <path d="M8 6.5 V9.5" stroke="#FF9B00" strokeWidth="1.6" strokeLinecap="round"/>
    <circle cx="8" cy="11.5" r="0.8" fill="#FF9B00"/>
  </svg>
);

export default function AnalyzeForm({ onSubmit, initialData = null, isGuest = false }) {
  const [company,    setCompany]    = useState(initialData?.company    ?? "");
  const [sector,     setSector]     = useState(initialData?.sector     ?? "Textile Manufacturing");
  const [loan,       setLoan]       = useState(initialData?.loan       ?? "");
  const [collateral, setCollateral] = useState(initialData?.collateral ?? "");
  const [notes,      setNotes]      = useState(initialData?.notes      ?? "");
  const [files,      setFiles]      = useState([]);
  const [extracted,  setExtracted]  = useState({});
  const [parsing,    setParsing]    = useState(false);
  const inputRef = useRef(null);

  const EXT_COLOR = { pdf: C.danger, csv: C.accent3, xlsx: C.success, xls: C.success, json: C.accent2 };

  const loadDemo = (d) => {
    setCompany(d.company);
    setSector(d.sector);
    setLoan(String(d.loan));
    setCollateral(String(d.collateral));
    setNotes(d.notes);
    setFiles([]);
    setExtracted({});
  };

  const handleFileDrop = async (newFiles) => {
    // newFiles must always be an array
    const arr = Array.isArray(newFiles) ? newFiles : Array.from(newFiles);
    setFiles(prev => [...prev, ...arr]);
    setParsing(true);
    const result = await parseFiles(arr);
    setParsing(false);
    setExtracted(prev => ({ ...prev, ...result }));
  };

  const handleInputChange = async (e) => {
    // e.target.files is a FileList — convert to array immediately
    const arr = Array.from(e.target.files || []);
    if (arr.length > 0) await handleFileDrop(arr);
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    const arr = Array.from(e.dataTransfer.files || []);
    if (arr.length > 0) await handleFileDrop(arr);
  };

  const removeFile = (i) => setFiles(prev => prev.filter((_, j) => j !== i));

  const canSubmit = company.trim() && loan && collateral;

  const submit = () => {
    if (!canSubmit) return;
    onSubmit({
      company: company.trim(),
      sector,
      loan:       parseFloat(loan),
      collateral: parseFloat(collateral),
      notes:      notes.trim(),
      overrides:  extracted,
    });
  };

  const iStyle = { width: "100%", padding: "12px 15px", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, color: C.text, fontSize: 14, outline: "none", boxSizing: "border-box" };

  return (
    <div style={{ flex: 1, overflowY: "auto", padding: 32 }}>
      <div style={{ maxWidth: 700, margin: "0 auto" }}>
        {/* Demo presets */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: C.muted, letterSpacing: 1.5, marginBottom: 12 }}>LOAD DEMO COMPANY</div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {DEMO_COMPANIES.map(d => {
              const col = d.tag === "APPROVED" ? C.success : d.tag === "REJECTED" ? C.danger : C.warn;
              return (
                <button key={d.id} onClick={() => loadDemo(d)} style={{ padding: "8px 16px", borderRadius: 20, border: `1px solid ${col}40`, background: `${col}10`, color: col, fontSize: 12, cursor: "pointer", fontWeight: 600, transition: "all .2s", display: "flex", alignItems: "center", gap: 6 }}
                  onMouseEnter={e => { e.currentTarget.style.background = `${col}20`; e.currentTarget.style.borderColor = col; }}
                  onMouseLeave={e => { e.currentTarget.style.background = `${col}10`; e.currentTarget.style.borderColor = `${col}40`; }}>
                  {d.tag === "APPROVED"    && <GlowTick size={14} color={col} />}
                  {d.tag === "REJECTED"    && <CrossIcon size={14} />}
                  {d.tag === "CONDITIONAL" && <WarnIcon  size={14} />}
                  <span>{d.company.split(" ").slice(0, 2).join(" ")}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main form */}
        <GlowCard glow={C.accent1}>
          <h2 style={{ margin: "0 0 6px", fontSize: 22, fontWeight: 800 }}>New Credit Analysis</h2>
          <p style={{ color: C.muted, margin: "0 0 24px", fontSize: 13 }}>Enter company details or upload financial documents to generate a full credit appraisal</p>

          <div style={{ display: "grid", gap: 16 }}>
            {/* Company name */}
            <div>
              <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: C.muted, letterSpacing: 1.2, marginBottom: 8 }}>🏢 COMPANY NAME *</label>
              <input value={company} onChange={e => setCompany(e.target.value)} placeholder="e.g. Welspun India Ltd" style={iStyle} />
            </div>

            {/* Sector + Loan */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <div>
                <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: C.muted, letterSpacing: 1.2, marginBottom: 8 }}>🏭 SECTOR *</label>
                <select value={sector} onChange={e => setSector(e.target.value)} style={iStyle}>
                  {SECTOR_OPTIONS.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: C.muted, letterSpacing: 1.2, marginBottom: 8 }}>💰 LOAN AMOUNT (₹ Cr) *</label>
                <input type="number" value={loan} onChange={e => setLoan(e.target.value)} placeholder="e.g. 5" style={iStyle} />
              </div>
            </div>

            {/* Collateral */}
            <div>
              <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: C.muted, letterSpacing: 1.2, marginBottom: 8 }}>🏠 COLLATERAL VALUE (₹ Cr) *</label>
              <input type="number" value={collateral} onChange={e => setCollateral(e.target.value)} placeholder="e.g. 7" style={iStyle} />
            </div>

            {/* Notes */}
            <div>
              <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: C.muted, letterSpacing: 1.2, marginBottom: 8 }}>📋 QUALITATIVE NOTES (optional)</label>
              <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={2} placeholder="e.g. Factory at 85% capacity. Strong management team. Export contract with Germany."
                style={{ ...iStyle, resize: "vertical" }} />
            </div>

            {/* File upload */}
            <div>
              <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: C.muted, letterSpacing: 1.2, marginBottom: 8 }}>📁 UPLOAD DOCUMENTS (optional)</label>
              <div onDrop={handleDrop} onDragOver={e => e.preventDefault()} onClick={() => inputRef.current?.click()}
                style={{ border: `2px dashed ${C.border}`, borderRadius: 12, padding: 20, textAlign: "center", background: `${C.accent1}05`, cursor: "pointer", transition: "border-color .2s" }}
                onMouseEnter={e => e.currentTarget.style.borderColor = C.accent1}
                onMouseLeave={e => e.currentTarget.style.borderColor = C.border}>
                <input ref={inputRef} type="file" multiple={!isGuest} accept=".pdf,.csv,.xlsx,.xls,.json" style={{ display: "none" }} onChange={handleInputChange} />
                <div style={{ fontSize: 28, marginBottom: 6 }}>📂</div>
                <div style={{ fontWeight: 600, marginBottom: 4, fontSize: 13 }}>Drag & drop or click to browse</div>
                <div style={{ display: "flex", justifyContent: "center", gap: 6, flexWrap: "wrap" }}>
                  {["PDF", "CSV", "Excel", "JSON"].map(f => (
                    <span key={f} style={{ padding: "2px 8px", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 20, fontSize: 10, color: C.muted, fontWeight: 700 }}>{f}</span>
                  ))}
                </div>
              </div>

              {/* File list */}
              {files.length > 0 && (
                <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 6 }}>
                  {files.map((f, i) => {
                    const ext = f.name.split(".").pop().toLowerCase();
                    return (
                      <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", background: C.surface, borderRadius: 9, border: `1px solid ${C.border}` }}>
                        <span style={{ padding: "2px 7px", fontSize: 10, fontWeight: 800, background: `${EXT_COLOR[ext] || C.muted}20`, color: EXT_COLOR[ext] || C.muted, borderRadius: 5, border: `1px solid ${EXT_COLOR[ext] || C.muted}40` }}>{ext.toUpperCase()}</span>
                        <span style={{ flex: 1, fontSize: 12, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{f.name}</span>
                        <span style={{ fontSize: 11, color: C.muted }}>{(f.size / 1024).toFixed(0)} KB</span>
                        <button onClick={() => removeFile(i)} style={{ background: "none", border: "none", color: C.muted, cursor: "pointer", fontSize: 14 }}>✕</button>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Extracted data preview */}
              {Object.values(extracted).some(v => v) && (
                <div style={{ marginTop: 10, padding: "10px 14px", background: `${C.accent3}10`, border: `1px solid ${C.accent3}30`, borderRadius: 9 }}>
                  <div style={{ fontSize: 11, color: C.accent3, fontWeight: 700, marginBottom: 6, display: "flex", alignItems: "center", gap: 6 }}>
                    {parsing ? "⏳ Parsing files..." : <><GlowTick size={14} color={C.accent3} /> Data extracted from files:</>}
                  </div>
                  <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
                    {Object.entries(extracted).filter(([, v]) => v).map(([k, v]) => (
                      <span key={k} style={{ fontSize: 11, color: C.muted }}><span style={{ color: C.text, fontWeight: 600 }}>{k}</span>: {v} Cr</span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Submit */}
            <button onClick={submit} disabled={!canSubmit} style={{ width: "100%", padding: "15px", borderRadius: 12, border: "none", cursor: canSubmit ? "pointer" : "not-allowed", background: canSubmit ? `linear-gradient(135deg,${C.accent1},${C.accent2})` : C.border, color: "#000", fontSize: 15, fontWeight: 800, boxShadow: canSubmit ? `0 0 30px ${C.accent1}40` : "none", transition: "all .2s" }}>
              🧠 Run AI Credit Analysis
            </button>
          </div>
        </GlowCard>
      </div>
    </div>
  );
}
