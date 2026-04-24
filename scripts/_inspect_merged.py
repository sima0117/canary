"""Compare per-page extracted rows vs number of dates in extracted cells."""
import re
from pathlib import Path
import pdfplumber

PDF = Path(__file__).resolve().parent.parent / "data/pdf/mhlw_labor_20260331.pdf"
DATE_RE = re.compile(r"[RrＲ]\s*\d{1,2}[.．・]\s*\d{1,2}[.．・]\s*\d{1,2}")

with pdfplumber.open(PDF) as pdf:
    for i, page in enumerate(pdf.pages):
        rows_extracted = 0
        dates_in_date_col = 0
        for t in page.extract_tables() or []:
            for row in t:
                if not row or not row[0]: continue
                first = row[0]
                if "企業" in first or "労働基準関係" in first: continue
                other = [c for c in row[1:] if c]
                if not other and "労働局" in first: continue
                rows_extracted += 1
                dates_in_date_col += len(DATE_RE.findall(row[2] or ""))
        # count dates in full page text (each record appears twice: 公表日 + 送検日)
        txt = page.extract_text() or ""
        total_dates = len(DATE_RE.findall(txt))
        expected_records = total_dates // 2
        if expected_records > rows_extracted and expected_records > 0:
            print(f"p{i+1}: extracted={rows_extracted} expected≈{expected_records} (total dates in text={total_dates}, in date-col={dates_in_date_col})")
