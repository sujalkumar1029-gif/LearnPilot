import os
import json
import urllib.request
import urllib.error
from app.config import settings

def call_gemini_api(prompt: str, system_instruction: str = "") -> str:
    """
    Calls Google Gemini API using the user's configured GEMINI_API_KEY.
    Primary model: gemini-3.6-flash (fallback: gemini-3.5-flash, gemini-2.5-flash).
    """
    api_key = getattr(settings, "GEMINI_API_KEY", "") or os.getenv("GEMINI_API_KEY", "")
    if not api_key:
        return ""

    models_to_try = [
        "models/gemini-3.5-flash",
        "models/gemini-3.6-flash",
        "models/gemini-3.7-flash",
        "models/gemini-2.5-pro",
        "models/gemini-flash-latest"
    ]

    payload = {
        "contents": [
            {
                "role": "user",
                "parts": [{"text": f"{system_instruction}\n\nStudent Query: {prompt}" if system_instruction else prompt}]
            }
        ],
        "generationConfig": {
            "temperature": 0.7,
            "maxOutputTokens": 1000
        }
    }

    data = json.dumps(payload).encode("utf-8")

    for model_name in models_to_try:
        url = f"https://generativelanguage.googleapis.com/v1beta/{model_name}:generateContent?key={api_key}"
        try:
            req = urllib.request.Request(
                url,
                data=data,
                headers={"Content-Type": "application/json", "User-Agent": "Mozilla/5.0"},
                method="POST"
            )
            with urllib.request.urlopen(req, timeout=8) as response:
                res_body = json.loads(response.read().decode("utf-8"))
                candidates = res_body.get("candidates", [])
                if candidates and "content" in candidates[0]:
                    parts = candidates[0]["content"].get("parts", [])
                    if parts:
                        text = parts[0].get("text", "").strip()
                        if text:
                            print(f"[Gemini API Success] Model {model_name} generated response.")
                            return text
        except urllib.error.HTTPError as e:
            print(f"[Gemini API Model {model_name} HTTP {e.code}]: {e.reason}")
            continue
        except Exception as e:
            print(f"[Gemini API Exception on {model_name}]: {e}")
            continue
    
    return ""
