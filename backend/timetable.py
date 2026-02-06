#!/usr/bin/env python3
"""
schedule_matcher_timetable.py

Specialized matcher for the exact CSV layout you provided.

Behavior tuned to your CSV:
 - Finds the row whose cell contains "Timings" (case-insensitive) and uses that
   row as the time-slot header (columns after the first column).
 - Rows after that are parsed sequentially. When the first column contains a day
   name (Monday, Tuesday, ... or short forms), that becomes the current day;
   subsequent rows with an empty first column are treated as continuing rows for
   the same day.
 - Each non-empty cell under a time column is split heuristically and the first
   5 characters (left-trimmed, uppercased) of each token are compared against
   the provided course list (also truncated to first 5 chars).
 - Output JSON groups matches by weekday -> normalized time-slot -> list of codes.

Usage:
    python schedule_matcher_timetable.py --csv timetable.csv \
        --courses PH101,MA102,CS201 \
        --out result.json
"""

from __future__ import annotations
import argparse
import json
import re
from pathlib import Path
from typing import Dict, List, Iterable

import pandas as pd

DAYS_FULL = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
DAYS_SHORT = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]


# ---------- Helpers ----------

def first_five_key(s: str) -> str:
    if s is None:
        return ""
    t = str(s).lstrip()
    return t[:5].upper()


def normalize_day_name(raw: str) -> str:
    if raw is None:
        return ""
    t = str(raw).strip()
    if not t:
        return ""
    low = t.lower()
    for d in DAYS_FULL:
        if low.startswith(d.lower()[:3]) or d.lower() in low:
            return d
    # fallback: return raw trimmed (but we will ignore unknown days later)
    return t


_time_re = re.compile(r"(\d{1,2})[.: ]?(\d{0,2})\s*[-–]\s*(\d{1,2})[.: ]?(\d{0,2})")


def normalize_time_label(raw: str) -> str:
    """
    Normalize time header to form "HH:MM - HH:MM" where possible.
    Handles input like "8.00 - 8.50", "9.00 - 9.50", "8:00 - 8:50", "8.00-8.50".
    If it can't parse, returns trimmed raw string.
    """
    if raw is None:
        return ""
    s = str(raw).strip()
    if not s:
        return s
    # replace unicode dashes with normal dash
    s = s.replace("–", "-").replace("—", "-")
    # if it already contains a dash, try regex
    m = _time_re.search(s)
    if m:
        sh, sm, eh, em = m.groups()
        sm = sm if sm else "00"
        em = em if em else "00"
        try:
            si = f"{int(sh):02d}:{int(sm):02d}"
            ei = f"{int(eh):02d}:{int(em):02d}"
            return f"{si} - {ei}"
        except Exception:
            pass
    # try if it's a single time like "8.00" => produce "08:00 - 08:50" heuristic
    single = re.match(r"^\s*(\d{1,2})[.: ]?(\d{0,2})\s*$", s)
    if single:
        hh, mm = single.groups()
        mm = mm if mm else "00"
        try:
            start_h = int(hh)
            start_m = int(mm)
            # heuristic: end at :50 if minutes are 00 or 50 -> produce start:00 - start:50
            if start_m in (0, 50):
                return f"{start_h:02d}:{0:02d} - {start_h:02d}:50"
            # else produce start - start:50 (best effort)
            return f"{start_h:02d}:{start_m:02d} - {start_h:02d}:50"
        except Exception:
            pass
    # fallback: return original trimmed
    return s


def split_cell_tokens(cell_text: str) -> List[str]:
    """
    Heuristic splitting of a cell into tokens that likely represent course entries.
    Splits on commas, semicolons, slashes, pipes, newlines.
    """
    if cell_text is None:
        return []
    t = str(cell_text).strip()
    if not t:
        return []
    parts = re.split(r"[,\n;/|]+", t)
    out = [p.strip() for p in parts if p.strip()]
    return out


# ---------- Core logic ----------

def parse_timetable_csv(csv_path: Path) -> Dict:
    """
    Reads the CSV (no header assumed) and returns a structure:
      {
        "time_headers": [ <raw header values starting from column 1> ],
        "rows": [ [cell0, cell1, ...], ... ]  # rows after the header
      }
    The header row is located by searching for a cell that contains 'timings' (case-insensitive).
    """
    # read without header to preserve all rows
    df = pd.read_csv(csv_path, header=None, dtype=str, keep_default_na=False, na_values=[""])
    # find row index where any cell contains "Timings" (case-insensitive)
    header_row_idx = None
    for i, row in df.iterrows():
        for cell in row:
            if isinstance(cell, str) and "timings" in cell.lower():
                header_row_idx = i
                break
        if header_row_idx is not None:
            break
    if header_row_idx is None:
        raise ValueError("Could not find a row containing 'Timings' to locate the header. "
                         "Please ensure the CSV contains the header row with 'Timings' text.")
    header_row = df.iloc[header_row_idx].tolist()
    # header_row[0] is the leftmost column header (likely "Timings" or blank); time headers start from index 1
    time_headers_raw = header_row[1:]  # may include trailing empty cells
    # Rows after header_row_idx are the timetable content
    content_rows = df.iloc[header_row_idx + 1 :].reset_index(drop=True).fillna("")
    return {"time_headers_raw": time_headers_raw, "rows": content_rows}


def match_courses_from_csv(
    csv_path: str | Path,
    course_list: Iterable[str],
    include_days: List[str] | None = None
) -> Dict[str, Dict[str, List[str]]]:
    """
    Main function. Returns mapping:
      { "Monday": { "08:00 - 08:50": ["PH101", ...], ... }, "Tuesday": {...}, ... }
    """
    path = Path(csv_path)
    if not path.exists():
        raise FileNotFoundError(f"CSV not found: {csv_path}")

    parsed = parse_timetable_csv(path)
    raw_time_headers = parsed["time_headers_raw"]
    rows_df = parsed["rows"]

    # Prepare normalized time labels for each time column index (offset by 1 due to day column)
    norm_time_labels = [normalize_time_label(h) for h in raw_time_headers]

    # Normalize input codes to first-5 keys
    input_keys = []
    seen = set()
    for c in course_list:
        k = first_five_key(c)
        if k and k not in seen:
            seen.add(k)
            input_keys.append(k)

    if not input_keys:
        raise ValueError("No valid course codes provided after truncation to 5 chars.")

    # Prepare output for Monday..Friday by default
    if include_days is None:
        include_days = DAYS_FULL[:5]
    out: Dict[str, Dict[str, List[str]]] = {d: {} for d in include_days}

    current_day = None
    # Iterate each row of content_rows; each row is a pandas Series indexed 0..N
    for _, row in rows_df.iterrows():
        # left cell is row[0]
        left = str(row.iat[0]).strip() if 0 in row.index else ""
        # if left contains day name -> set current_day
        potential_day = normalize_day_name(left)
        if potential_day in out:
            current_day = potential_day
            # Additionally, that row itself may contain course entries in other columns.
            # We'll process the rest of the row below as usual (using current_day).
        # If left is empty or not a day, we continue using the current_day (could be None initially)
        if current_day is None:
            # skip until we find the first day
            continue

        # For each time cell (columns 1..), match tokens
        # raw_time_headers length = number of time columns; row.iat[1 + i] corresponds
        for idx_time, tlabel in enumerate(norm_time_labels):
            col_idx = 1 + idx_time
            # ensure col exists in row (pandas may have fewer columns)
            try:
                cell = row.iat[col_idx]
            except Exception:
                cell = ""
            if cell is None:
                continue
            cell_str = str(cell).strip()
            if not cell_str:
                continue
            # split heuristically into tokens, extract first 5 chars of each, and match
            tokens = split_cell_tokens(cell_str)
            matched = []
            for tok in tokens:
                key = first_five_key(tok)
                if key in input_keys:
                    matched.append(key)
            if matched:
                if tlabel not in out[current_day]:
                    out[current_day][tlabel] = matched[0]

    return out


# ---------- CLI ----------

def parse_courses_arg(courses_arg: str | None, courses_file: str | None) -> List[str]:
    out = []
    if courses_arg:
        parts = re.split(r"[,\s]+", courses_arg.strip())
        for p in parts:
            if p:
                out.append(p)
    if courses_file:
        p = Path(courses_file)
        if not p.exists():
            raise FileNotFoundError(f"Courses file not found: {courses_file}")
        for line in p.read_text(encoding="utf-8").splitlines():
            t = line.strip()
            if t:
                out.append(t)
    # deduplicate preserving order
    seen = set()
    result = []
    for c in out:
        if c not in seen:
            seen.add(c)
            result.append(c)
    return result


def main():
    parser = argparse.ArgumentParser(description="Match course codes in the provided timetable CSV.")
    #parser.add_argument("--csv", "-c", required=True, help="Path to the timetable CSV.")
    parser.add_argument("--courses", "-C", default="", help="Comma-or-space-separated course codes (e.g. PH101,MA102).")
    parser.add_argument("--courses-file", "-F", default="", help="Path to newline-separated file of course codes.")
    parser.add_argument("--out", "-o", default="", help="If provided, write JSON output to this path; otherwise print to stdout.")
    parser.add_argument("--include-days", "-d", default="", help="Comma-separated list of days to include (default Mon-Fri).")
    args = parser.parse_args()

    courses = parse_courses_arg(args.courses, args.courses_file)
    if not courses:
        parser.error("No courses provided. Use --courses or --courses-file.")

    include_days = None
    if args.include_days:
        include_days = [d.strip() for d in args.include_days.split(",") if d.strip()]
    csv_path = r"C:\Dev\dep26\tmp\timetable.csv"
    result = match_courses_from_csv(csv_path, courses, include_days)
    json_text = json.dumps(result, indent=2, ensure_ascii=False)

    if args.out:
        Path(args.out).write_text(json_text, encoding="utf-8")
        print(f"Wrote JSON to {args.out}")
    else:
        print(json_text)


if __name__ == "__main__":
    main()
