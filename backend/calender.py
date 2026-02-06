import pytesseract
from PIL import Image
import tempfile
import os
import re
import json
import sys
from pathlib import Path

# -----------------------------
# CONFIG
# -----------------------------

pytesseract.pytesseract.tesseract_cmd = r"C:\Program Files\Tesseract-OCR\tesseract.exe"

OUTPUT_TEXT_FILE = "extracted_text.txt"
OUTPUT_JSON_FILE = "academic_calendar_2026.json"

# -----------------------------
# OCR HELPERS
# -----------------------------

def preprocess_image(image: Image.Image) -> Image.Image:
    return image.convert("L")

def extract_text_from_image(image_path: str) -> str:
    with tempfile.TemporaryDirectory() as tempdir:
        os.environ["TMP"] = tempdir
        image = Image.open(image_path)
        image = preprocess_image(image)
        return pytesseract.image_to_string(image, config="--oem 3 --psm 6")

# -----------------------------
# TEXT CLEANING
# -----------------------------

def clean_text(text: str) -> str:
    replacements = {
        "Tan": "Jan",
        "Tuly": "July",
        "Fn)": "Fri)",
        "Ths": "Thu",
        "Tw)": "Tue)",
        "Gat)": "Sat)",
        "—": "-",
        "–": "-",
        "|": " ",
    }

    for k, v in replacements.items():
        text = text.replace(k, v)

    return "\n".join(
        line.strip() for line in text.splitlines() if line.strip()
    )

# -----------------------------
# CALENDAR PARSER
# -----------------------------

DATE_RANGE = re.compile(
    r"(Jan|Feb|Mar|Apr|May|Jun|July|Aug|Sep|Oct|Nov|Dec)\s+\d{1,2}\s*"
    r"\([A-Za-z]{3}\)\s*-\s*"
    r"(Jan|Feb|Mar|Apr|May|Jun|July|Aug|Sep|Oct|Nov|Dec)\s+\d{1,2}\s*"
    r"\([A-Za-z]{3}\)\s*(.+)"
)

SINGLE_DATE = re.compile(
    r"(Jan|Feb|Mar|Apr|May|Jun|July|Aug|Sep|Oct|Nov|Dec)\s+\d{1,2}\s*"
    r"\([A-Za-z]{3}\)\s*(.+)"
)

IGNORE_KEYWORDS = [
    "INDIAN INSTITUTE",
    "Academic Calendar",
    "AY",
    "be notified",
    "Tentative",
    "Supplementary",
]

def parse_calendar(text: str):
    events = []

    for line in text.splitlines():
        if any(k.lower() in line.lower() for k in IGNORE_KEYWORDS):
            continue

        if m := DATE_RANGE.search(line):
            event = m.group(3).strip()
            timeline = line[: line.find(event)].strip()
            events.append({"timeline": f"{timeline}, 2026", "event": event})
            continue

        if m := SINGLE_DATE.search(line):
            date, event = m.groups()
            events.append({"timeline": f"{date}, 2026", "event": event.strip()})

    return events

# -----------------------------
# MAIN PIPELINE
# -----------------------------
import requests

def send_to_next_api(events, api_url):
    response = requests.post(
        api_url,
        json={"events": events},
        timeout=10
    )
    response.raise_for_status()
    print(" Sent to API successfully:", response.status_code)

def ocr_image_to_calendar_json(image_path: str):
    print(" Running OCR...")
    raw = extract_text_from_image(image_path)

    cleaned = clean_text(raw)
    events = parse_calendar(cleaned)

    # Optional local save
    with open(OUTPUT_JSON_FILE, "w", encoding="utf-8") as f:
        json.dump(events, f, indent=2)

    # 🔥 Send to Next.js
    send_to_next_api(
        events,
        api_url="http://localhost:3000/api/student_calender"
    )

    print(f" Processed {len(events)} events")

# -----------------------------
# ENTRY POINT
# -----------------------------

if __name__ == "__main__":
    try:
        if len(sys.argv) < 2:
            raise ValueError("Image path missing")

        ocr_image_to_calendar_json(sys.argv[1])
        sys.exit(0)

    except Exception as e:
        print(str(e), file=sys.stderr)
        sys.exit(1)
