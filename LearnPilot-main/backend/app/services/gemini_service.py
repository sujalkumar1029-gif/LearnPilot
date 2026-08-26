import os
import json
import httpx
from app.config import settings

def call_gemini_api(prompt: str, system_instruction: str = "") -> str:
    """
    Calls Google Gemini API using configured GEMINI_API_KEY.
    Tries valid Gemini models: gemini-2.0-flash, gemini-1.5-flash, gemini-1.5-pro.
    """
    api_key = getattr(settings, "GEMINI_API_KEY", "") or os.getenv("GEMINI_API_KEY", "")
    if not api_key:
        return ""

    # Valid Gemini API model names in Google AI Studio REST v1beta
    models_to_try = [
        "models/gemini-2.0-flash",
        "models/gemini-1.5-flash",
        "models/gemini-1.5-pro"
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

    with httpx.Client(timeout=4.0) as client:
        for model_name in models_to_try:
            url = f"https://generativelanguage.googleapis.com/v1beta/{model_name}:generateContent?key={api_key}"
            try:
                response = client.post(url, json=payload, headers={"User-Agent": "LearnPilot/1.0"})
                if response.status_code == 200:
                    res_body = response.json()
                    candidates = res_body.get("candidates", [])
                    if candidates and "content" in candidates[0]:
                        parts = candidates[0]["content"].get("parts", [])
                        text_parts = [p.get("text", "") for p in parts if isinstance(p, dict) and p.get("text")]
                        if text_parts:
                            text = text_parts[0].strip()
                            if text:
                                print(f"[Gemini API Success] Model {model_name} generated response.")
                                return text
                elif response.status_code in (401, 403):
                    print(f"[Gemini API Auth Error]: HTTP {response.status_code} - Invalid or unauthorized API Key. Falling back to LearnPilot Smart Engine.")
                    break # Don't keep retrying other models if key is unauthorized
            except Exception as e:
                print(f"[Gemini API Exception on {model_name}]: {e}")
                continue

    return ""

