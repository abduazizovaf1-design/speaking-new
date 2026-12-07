"""Parse the model's six labelled lines. No third-party imports."""
import re

from prompts import EMOS, STKS

_LABEL = re.compile(r"(?:^|\n)[ \t]*(EMO|STK|REPLY|UZ|FIX|TIP)[ \t]*:[ \t]*")


def parse_reply(text: str) -> dict:
    marks = [(m.group(1), m.start(), m.end()) for m in _LABEL.finditer(text)]
    out: dict = {}
    for i, (key, _start, end) in enumerate(marks):
        stop = marks[i + 1][1] if i + 1 < len(marks) else len(text)
        out[key] = text[end:stop].strip()
    if not marks:
        out["REPLY"] = text.strip()
    return out


def _slug(value: str) -> str:
    return re.sub(r"[^a-z]", "", (value or "").lower())


def clean_emo(value: str) -> str:
    v = _slug(value)
    return v if v in EMOS else ""


def clean_stk(value: str) -> str:
    v = _slug(value)
    return v if v in STKS else ""


def structured(raw: str) -> dict:
    p = parse_reply(raw)
    return {
        "emo": clean_emo(p.get("EMO", "")) or "happy",
        "stk": clean_stk(p.get("STK", "")),
        "reply": p.get("REPLY") or raw.strip(),
        "uz": p.get("UZ", ""),
        "fix": p.get("FIX", ""),
        "tip": p.get("TIP", ""),
        "raw": raw,
    }
