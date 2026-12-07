"""One function, complete(), that talks to the configured AI provider.

LLM_PROVIDER=anthropic   uses the Anthropic Messages API (ANTHROPIC_API_KEY)
LLM_PROVIDER=openai      uses any OpenAI-compatible chat endpoint, for example Groq,
                         Google Gemini or OpenRouter (LLM_API_KEY, LLM_BASE_URL, LLM_MODEL)
"""
import os

import httpx

PROVIDER = os.getenv("LLM_PROVIDER", "anthropic").lower()
MAX_TOKENS = int(os.getenv("LLM_MAX_TOKENS", "400"))
TIMEOUT = float(os.getenv("LLM_TIMEOUT", "40"))


class LLMError(Exception):
    def __init__(self, status: int, message: str):
        super().__init__(message)
        self.status = status
        self.message = message


async def complete(system: str, messages: list[dict]) -> str:
    if PROVIDER == "openai":
        return await _openai(system, messages)
    return await _anthropic(system, messages)


async def _anthropic(system: str, messages: list[dict]) -> str:
    key = os.getenv("ANTHROPIC_API_KEY", "")
    if not key:
        raise LLMError(500, "ANTHROPIC_API_KEY is not set on the server")
    model = os.getenv("ANTHROPIC_MODEL", "claude-haiku-5-5")
    async with httpx.AsyncClient(timeout=TIMEOUT) as client:
        r = await client.post(
            "https://api.anthropic.com/v1/messages",
            headers={
                "x-api-key": key,
                "anthropic-version": "2023-06-01",
                "content-type": "application/json",
            },
            json={"model": model, "max_tokens": MAX_TOKENS, "system": system, "messages": messages},
        )
    if r.status_code != 200:
        raise LLMError(r.status_code, _short(r))
    data = r.json()
    text = "".join(b.get("text", "") for b in data.get("content", []) if b.get("type") == "text")
    if not text.strip():
        raise LLMError(502, "The AI returned an empty reply")
    return text


async def _openai(system: str, messages: list[dict]) -> str:
    key = os.getenv("LLM_API_KEY", "")
    if not key:
        raise LLMError(500, "LLM_API_KEY is not set on the server")
    base = os.getenv("LLM_BASE_URL", "https://api.groq.com/openai/v1").rstrip("/")
    model = os.getenv("LLM_MODEL", "llama-3.3-70b-versatile")
    async with httpx.AsyncClient(timeout=TIMEOUT) as client:
        r = await client.post(
            f"{base}/chat/completions",
            headers={"authorization": f"Bearer {key}", "content-type": "application/json"},
            json={
                "model": model,
                "max_tokens": MAX_TOKENS,
                "temperature": 0.8,
                "messages": [{"role": "system", "content": system}, *messages],
            },
        )
    if r.status_code != 200:
        raise LLMError(r.status_code, _short(r))
    data = r.json()
    try:
        text = data["choices"][0]["message"]["content"] or ""
    except (KeyError, IndexError, TypeError):
        text = ""
    if not text.strip():
        raise LLMError(502, "The AI returned an empty reply")
    return text


def _short(r: httpx.Response) -> str:
    try:
        body = r.json()
        err = body.get("error", body)
        msg = err.get("message") if isinstance(err, dict) else str(err)
    except Exception:
        msg = r.text[:200]
    return f"AI provider error {r.status_code}: {msg}"
