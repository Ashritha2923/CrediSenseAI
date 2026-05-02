// ─────────────────────────────────────────────────────────────────────
// lib/parsers.js
// Client-side file parsing for CSV, JSON, Excel
// ─────────────────────────────────────────────────────────────────────
import * as XLSX from "xlsx";

const readText   = (file) => new Promise((res, rej) => { const r = new FileReader(); r.onload = e => res(e.target.result); r.onerror = rej; r.readAsText(file); });
const readBuffer = (file) => new Promise((res, rej) => { const r = new FileReader(); r.onload = e => res(e.target.result); r.onerror = rej; r.readAsArrayBuffer(file); });

function findInRows(rows, keywords) {
  for (const row of rows) {
    for (const [k, v] of Object.entries(row)) {
      if (keywords.some(kw => String(k).toLowerCase().includes(kw))) {
        const num = parseFloat(String(v).replace(/[,₹\s]/g, ""));
        if (!isNaN(num) && num > 0) return parseFloat(num.toFixed(2));
      }
    }
  }
  return null;
}

function rowsToFinancials(rows) {
  return {
    revenue: findInRows(rows, ["revenue", "turnover", "sales"]),
    profit:  findInRows(rows, ["profit", "pat", "net income"]),
    debt:    findInRows(rows, ["debt", "borrowing", "loan"]),
    gstr3b:  findInRows(rows, ["gstr3b", "gstr-3b", "3b"]),
    gstr2a:  findInRows(rows, ["gstr2a", "gstr-2a", "2a"]),
  };
}

function parseCSVText(text) {
  const lines   = text.trim().split("\n");
  const headers = lines[0].split(",").map(h => h.trim().toLowerCase());
  const rows    = lines.slice(1).map(line => {
    const vals = line.split(",");
    return Object.fromEntries(headers.map((h, i) => [h, vals[i]?.trim() ?? ""]));
  });
  return rowsToFinancials(rows);
}

// ── Main export — always receives an array of File objects ──────────
export async function parseFiles(files) {
  // Defensive: ensure we always have an array
  const fileArray = Array.isArray(files)
    ? files
    : files instanceof FileList
    ? Array.from(files)
    : [];

  const extracted = {};

  for (const file of fileArray) {
    const ext = file.name.split(".").pop().toLowerCase();
    try {
      if (ext === "csv") {
        const text   = await readText(file);
        const parsed = parseCSVText(text);
        Object.assign(extracted, Object.fromEntries(Object.entries(parsed).filter(([, v]) => v !== null)));
      } else if (ext === "json") {
        const text = await readText(file);
        const data = JSON.parse(text);
        const rows = Array.isArray(data) ? data : [data];
        const parsed = rowsToFinancials(rows);
        Object.assign(extracted, Object.fromEntries(Object.entries(parsed).filter(([, v]) => v !== null)));
      } else if (ext === "xlsx" || ext === "xls") {
        const buf  = await readBuffer(file);
        const wb   = XLSX.read(buf, { type: "array" });
        const ws   = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(ws);
        const parsed = rowsToFinancials(rows);
        Object.assign(extracted, Object.fromEntries(Object.entries(parsed).filter(([, v]) => v !== null)));
      }
      // PDF: handled by backend only
    } catch (err) {
      console.warn(`Could not parse ${file.name}:`, err);
    }
  }

  return extracted;
}
