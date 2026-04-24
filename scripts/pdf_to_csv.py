"""Extract incident rows from the MHLW labor-violations PDF and emit a Canary-shaped CSV.

Usage:
    py scripts/pdf_to_csv.py

Input:  data/pdf/mhlw_labor_20260331.pdf
Output: data/csv/mhlw_labor_20260331.csv
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

import pandas as pd
import pdfplumber

ROOT = Path(__file__).resolve().parent.parent
PDF_PATH = ROOT / "data" / "pdf" / "mhlw_labor_20260331.pdf"
CSV_PATH = ROOT / "data" / "csv" / "mhlw_labor_20260331.csv"

SOURCE_URL = "https://www.mhlw.go.jp/content/001684100.pdf"
CATEGORY = "labor"

CSV_COLUMNS = [
    "id",
    "company_name",
    "corporate_id",
    "address_raw",
    "category",
    "violation_type",
    "description",
    "published_at",
    "source_url",
]

COLUMN_HEADER_KEYS = ("企業", "事業場")
DATE_RE = re.compile(r"[RrＲ]\s*(\d{1,2})[.．・]\s*(\d{1,2})[.．・]\s*(\d{1,2})")
MULTISPACE_RE = re.compile(r"[ \u3000\t]+")
INDIVIDUAL_KEYWORDS = ("個人事業主",)


# --------------------------------------------------------------------------- text cleaning

def collapse_wrap(s: str | None) -> str:
    """Join lines wrapped by PDF layout, then collapse runs of full/half-width spaces."""
    if not s:
        return ""
    joined = re.sub(r"\s*\n\s*", "", s)
    joined = MULTISPACE_RE.sub("", joined)
    return joined.strip()


def wrap_to_space(s: str | None) -> str:
    """Join wrapped lines using a single half-width space (for violation_type)."""
    if not s:
        return ""
    joined = re.sub(r"\s*\n\s*", " ", s)
    joined = MULTISPACE_RE.sub(" ", joined)
    return joined.strip()


def wareki_to_iso(raw: str | None) -> str:
    """Convert Reiwa-era dates ('R7.3.3') to ISO 'YYYY-MM-DD'. '' if unparseable."""
    if not raw:
        return ""
    m = DATE_RE.search(raw)
    if not m:
        return ""
    year_r, month, day = (int(x) for x in m.groups())
    year = 2018 + year_r  # Reiwa 1 == 2019
    return f"{year:04d}-{month:02d}-{day:02d}"


# --------------------------------------------------------------------------- row filtering

def is_data_row(row: list[str | None]) -> bool:
    if not row or not row[0]:
        return False
    first = (row[0] or "").strip()
    if any(k in first for k in COLUMN_HEADER_KEYS):
        return False
    other = [c for c in row[1:] if c]
    if not other and ("労働局" in first or "労働基準関係" in first):
        return False
    if len(row) < 5:
        return False
    return True


# --------------------------------------------------------------------------- explode merged rows

def _even_chunks(lines: list[str], n: int) -> list[str] | None:
    """If len(lines) is a positive multiple of n, split into n equal newline-joined chunks."""
    if not lines or n <= 0 or len(lines) % n != 0:
        return None
    k = len(lines) // n
    return ["\n".join(lines[i * k : (i + 1) * k]) for i in range(n)]


def explode_row(row: list[str | None]) -> list[list[str | None]]:
    """If a single extracted row packs multiple records (multiple dates in col 2), split it.

    This defends against pages where horizontal ruling is missing and pdfplumber
    merges consecutive records into one cell. Strategy:
      - Anchor on the dates in the 公表日 cell (one date == one record).
      - Split company_name and address_raw by their own line breaks, padding if short.
      - For violation_type / description, split evenly only when the line count is a
        clean multiple of the record count; otherwise fall back to duplicating the
        full cell so no information is silently lost.
    """
    date_cell = row[2] or ""
    matches = DATE_RE.findall(date_cell)
    if len(matches) <= 1:
        return [row]

    n = len(matches)
    date_strs = [f"R{y}.{m}.{d}" for y, m, d in matches]

    def lines_of(s: str | None) -> list[str]:
        return [l.strip() for l in (s or "").splitlines() if l.strip()]

    company_parts = lines_of(row[0])
    address_parts = lines_of(row[1])
    company_parts = (company_parts + [""] * n)[:n]
    address_parts = (address_parts + [""] * n)[:n]

    viol_lines = (row[3] or "").splitlines()
    desc_lines = (row[4] or "").splitlines()
    viol_parts = _even_chunks(viol_lines, n) or [row[3] or ""] * n
    desc_parts = _even_chunks(desc_lines, n) or [row[4] or ""] * n

    tail = row[5] if len(row) > 5 else None
    return [
        [company_parts[i], address_parts[i], date_strs[i], viol_parts[i], desc_parts[i], tail]
        for i in range(n)
    ]


# --------------------------------------------------------------------------- extraction

def extract_rows(pdf_path: Path) -> list[list[str | None]]:
    raw: list[list[str | None]] = []
    with pdfplumber.open(pdf_path) as pdf:
        for page in pdf.pages:
            for table in page.extract_tables() or []:
                for row in table:
                    if is_data_row(row):
                        raw.append(row)

    exploded: list[list[str | None]] = []
    split_count = 0
    for r in raw:
        pieces = explode_row(r)
        if len(pieces) > 1:
            split_count += len(pieces) - 1
        exploded.extend(pieces)
    if split_count:
        print(f"[info] exploded merged rows: +{split_count} additional records")
    return exploded


# --------------------------------------------------------------------------- to dataframe

def to_dataframe(rows: list[list[str | None]]) -> pd.DataFrame:
    records: list[dict[str, str]] = []
    dropped_parse = 0
    dropped_individual = 0

    for r in rows:
        padded = (r + [None] * 6)[:6]
        company_name = collapse_wrap(padded[0])
        address_raw = collapse_wrap(padded[1])
        published_at = wareki_to_iso(padded[2])
        violation_type = wrap_to_space(padded[3])
        description = collapse_wrap(padded[4])

        if not company_name or not published_at:
            dropped_parse += 1
            continue

        if any(kw in company_name for kw in INDIVIDUAL_KEYWORDS):
            dropped_individual += 1
            continue

        records.append(
            {
                "id": "",
                "company_name": company_name,
                "corporate_id": "",
                "address_raw": address_raw,
                "category": CATEGORY,
                "violation_type": violation_type,
                "description": description,
                "published_at": published_at,
                "source_url": SOURCE_URL,
            }
        )

    df = pd.DataFrame(records, columns=CSV_COLUMNS)
    if dropped_parse:
        print(f"[warn] dropped {dropped_parse} rows missing company_name or parseable date", file=sys.stderr)
    if dropped_individual:
        print(f"[info] dropped {dropped_individual} rows matching 個人事業主 (privacy)")
    return df


# --------------------------------------------------------------------------- main

def main() -> int:
    if not PDF_PATH.exists():
        print(f"[error] PDF not found: {PDF_PATH}", file=sys.stderr)
        return 1

    CSV_PATH.parent.mkdir(parents=True, exist_ok=True)

    rows = extract_rows(PDF_PATH)
    print(f"extracted (after explode): {len(rows)} candidate rows")

    df = to_dataframe(rows)
    df.to_csv(CSV_PATH, index=False, encoding="utf-8-sig")

    print(f"wrote {len(df)} rows to {CSV_PATH}")
    if not df.empty:
        print("\n--- sample (first 3 rows) ---")
        with pd.option_context("display.max_colwidth", 60):
            print(df.head(3).to_string(index=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
