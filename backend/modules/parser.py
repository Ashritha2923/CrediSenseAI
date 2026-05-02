"""
Module 1: Document AI Parser
Extracts structured financial data from PDF, CSV, Excel, JSON
"""
import re, io, json
import pandas as pd
import pdfplumber


def _normalize(val: float) -> float:
    if val > 10_000_000:
        return round(val / 10_000_000, 2)
    if val > 100_000:
        return round(val / 100_000, 2)
    return round(val, 2)


def _regex_extract(patterns, text):
    for pat in patterns:
        m = re.search(pat, text, re.IGNORECASE)
        if m:
            try:
                return _normalize(float(m.group(1).replace(",", "")))
            except Exception:
                continue
    return None


def parse_pdf(file_bytes: bytes) -> dict:
    result = {"revenue": None, "profit": None, "debt": None, "gstr3b": None, "gstr2a": None}
    try:
        with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
            text = "".join(p.extract_text() or "" for p in pdf.pages)
    except Exception:
        return result

    result["revenue"] = _regex_extract([
        r"(?:total\s+)?revenue\s*[:\-]?\s*(?:₹|Rs\.?|INR)?\s*([\d,]+(?:\.\d+)?)",
        r"turnover\s*[:\-]?\s*(?:₹|Rs\.?|INR)?\s*([\d,]+(?:\.\d+)?)",
        r"net\s+sales\s*[:\-]?\s*(?:₹|Rs\.?|INR)?\s*([\d,]+(?:\.\d+)?)",
    ], text)

    result["profit"] = _regex_extract([
        r"net\s+profit\s*[:\-]?\s*(?:₹|Rs\.?|INR)?\s*([\d,]+(?:\.\d+)?)",
        r"profit\s+after\s+tax\s*[:\-]?\s*(?:₹|Rs\.?|INR)?\s*([\d,]+(?:\.\d+)?)",
        r"\bPAT\b\s*[:\-]?\s*(?:₹|Rs\.?|INR)?\s*([\d,]+(?:\.\d+)?)",
    ], text)

    result["debt"] = _regex_extract([
        r"total\s+(?:debt|borrowings?)\s*[:\-]?\s*(?:₹|Rs\.?|INR)?\s*([\d,]+(?:\.\d+)?)",
        r"long.term\s+(?:debt|loans?)\s*[:\-]?\s*(?:₹|Rs\.?|INR)?\s*([\d,]+(?:\.\d+)?)",
    ], text)

    for key, pat in [("gstr3b", r"GSTR.3B\s*[:\-]?\s*(?:₹|Rs\.?)?\s*([\d,]+(?:\.\d+)?)"),
                     ("gstr2a", r"GSTR.2A\s*[:\-]?\s*(?:₹|Rs\.?)?\s*([\d,]+(?:\.\d+)?)")]:
        m = re.search(pat, text, re.IGNORECASE)
        if m:
            try:
                result[key] = float(m.group(1).replace(",", ""))
            except Exception:
                pass
    return result


def _find_in_rows(rows, keys):
    for row in rows:
        for k, v in row.items():
            if any(kw in str(k).lower() for kw in keys):
                try:
                    val = float(str(v).replace(",", "").replace("₹", "").strip())
                    if val > 0:
                        return round(val, 2)
                except Exception:
                    continue
    return None


def _rows_to_financials(rows):
    return {
        "revenue": _find_in_rows(rows, ["revenue", "turnover", "sales"]),
        "profit":  _find_in_rows(rows, ["profit", "pat", "net income"]),
        "debt":    _find_in_rows(rows, ["debt", "borrowing", "loan"]),
        "gstr3b":  _find_in_rows(rows, ["gstr3b", "gstr-3b", "3b"]),
        "gstr2a":  _find_in_rows(rows, ["gstr2a", "gstr-2a", "2a"]),
    }


def parse_csv(file_bytes: bytes) -> dict:
    try:
        df = pd.read_csv(io.BytesIO(file_bytes))
        df.columns = [str(c).lower().strip() for c in df.columns]
        return _rows_to_financials(df.to_dict("records"))
    except Exception:
        return {}


def parse_excel(file_bytes: bytes) -> dict:
    try:
        df = pd.read_excel(io.BytesIO(file_bytes))
        df.columns = [str(c).lower().strip() for c in df.columns]
        return _rows_to_financials(df.to_dict("records"))
    except Exception:
        return {}


def parse_json(file_bytes: bytes) -> dict:
    try:
        data = json.loads(file_bytes.decode("utf-8"))
        rows = data if isinstance(data, list) else [data]
        return _rows_to_financials(rows)
    except Exception:
        return {}
