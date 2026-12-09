"""Speaking Do'st API (FastAPI).

Run locally:  uvicorn main:app --reload --port 8000
"""
import os
import time
from collections import defaultdict, deque

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from llm import LLMError, complete
from parsing import structured
from prompts import CHARS, LEVELS, MODES, build_system

app = FastAPI(title="Speaking Do'st API", version="1.0.0")

origins = [o.strip() for o in os.getenv("ALLOWED_ORIGINS", "*").split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins or ["*"],
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

# Simple in-memory rate limit per client IP, so a stranger cannot burn your AI quota.
RATE_LIMIT = int(os.getenv("RATE_LIMIT_PER_MIN", "30"))
_hits: dict[str, deque] = defaultdict(deque)


def _client_ip(request: Request) -> str:
    fwd = request.headers.get("x-forwarded-for", "")
    if fwd:
        return fwd.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


def _check_rate(ip: str) -> None:
    now = time.monotonic()
    q = _hits[ip]
    while q and now - q[0] > 60:
        q.popleft()
    if len(q) >= RATE_LIMIT:
        raise HTTPException(status_code=429, detail="Too many requests. Please wait a moment.")
    q.append(now)
    if len(_hits) > 5000:  # keep memory bounded
        for k in [k for k, v in _hits.items() if not v][:1000]:
            _hits.pop(k, None)


class Turn(BaseModel):
    role: str = Field(pattern="^(user|assistant)$")
    content: str = Field(min_length=1, max_length=2000)


class ChatIn(BaseModel):
    char: str = "mia"
    level: str = "A2"
    mode: str = "free"
    tip_lang: str = "en"
    messages: list[Turn] = Field(min_length=1, max_length=40)


class ChatOut(BaseModel):
    emo: str
    stk: str
    reply: str
    uz: str
    fix: str
    tip: str
    raw: str


def _normalize(turns: list[Turn]) -> list[dict]:
    """Keep the last 14 turns, merge same-role neighbours, start and end on a user turn."""
    merged: list[dict] = []
    for t in turns[-14:]:
        if merged and merged[-1]["role"] == t.role:
            merged[-1]["content"] += "\n" + t.content
        else:
            merged.append({"role": t.role, "content": t.content})
    while merged and merged[0]["role"] != "user":
        merged.pop(0)
    if not merged or merged[-1]["role"] != "user":
        raise HTTPException(status_code=422, detail="The last message must be from the user.")
    return merged


@app.get("/")
def root():
    return {"name": "Speaking Do'st API", "status": "ok"}


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/api/chat", response_model=ChatOut)
async def chat(body: ChatIn, request: Request):
    _check_rate(_client_ip(request))
    char = body.char if body.char in CHARS else "mia"
    level = body.level if body.level in LEVELS else "A2"
    mode = body.mode if body.mode in MODES else "free"
    tip_lang = "uz" if body.tip_lang == "uz" else "en"

    system = build_system(char, level, mode, tip_lang)
    messages = _normalize(body.messages)
    try:
        raw = await complete(system, messages)
    except LLMError as e:
        print(f"[chat] AI error status={e.status}: {e.message}", flush=True)
        code = 429 if e.status == 429 else 502
        if e.status == 500:
            code = 500
        raise HTTPException(status_code=code, detail=e.message)
    except Exception as e:
        print(f"[chat] could not reach the AI provider: {e!r}", flush=True)
        raise HTTPException(status_code=502, detail=f"Could not reach the AI provider ({type(e).__name__}).")
    return structured(raw)
