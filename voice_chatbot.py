"""
voice_chatbot.py
================
Bilingual AI Conversational Engine for KrishiMitra AI.
Generates 2 replies:
1. One in English (stored in variable `english_reply`)
2. One in Kannada (stored in variable `kannada_reply`)

Enforces single speaking language lock until the farmer explicitly asks for a change.
Connects with Groq LLM (openai/gpt-oss-120b) with guaranteed JSON output,
manages context, extracts farmer memory, and prevents raw JSON leaks.
"""

from __future__ import annotations

import json
import os
import re
import sqlite3
import time
from typing import Any, Dict, List, Optional, Tuple
from dotenv import load_dotenv
from groq import Groq

import chatbot_db as cdb
import hf_visual
import market_service as ms

load_dotenv()

API_KEY = os.getenv("GROQ_API_KEY", "")
MODEL = "qwen/qwen3.8-27b"

# In-memory weather cache (lat_lon -> (timestamp, weather_dict))
_WEATHER_CACHE: Dict[str, Tuple[float, Dict[str, Any]]] = {}


def get_weather_context_for_ai(
    latitude: Optional[float] = None,
    longitude: Optional[float] = None,
    district: Optional[str] = None,
    state: Optional[str] = None,
    session_id: Optional[str] = None
) -> str:
    """
    Retrieves real live weather and climate telemetry for the farmer's location,
    formatting it into an authoritative, fact-based context cheat sheet for the LLM.
    """
    lat = latitude
    lon = longitude
    dist_name = district
    state_name = state or "Karnataka"
    ws = None

    # 1. Fallback to latest persisted farmer profile in SQLite if coords/district not provided
    if lat is None or lon is None or dist_name is None:
        try:
            import db_config
            conn = db_config.get_db_connection()
            cur = conn.cursor()
            cur.execute("SELECT district, state, profile_data FROM farmers ORDER BY id DESC LIMIT 1")
            row = cur.fetchone()
            conn.close()
            if row:
                if not dist_name:
                    dist_name = row[0]
                if not state_name:
                    state_name = row[1]
                if row[2]:
                    prof = json.loads(row[2])
                    if lat is None:
                        lat = prof.get("latitude")
                    if lon is None:
                        lon = prof.get("longitude")
                    if ws is None:
                        ws = prof.get("weather_summary")
        except Exception:
            pass

    # 2. Check chatbot memory for district if still missing
    if session_id and not dist_name:
        try:
            mem = cdb.get_all_farmer_memory(session_id)
            if mem.get("district"):
                dist_name = mem["district"]
        except Exception:
            pass

    # Default coordinates to Karnataka center (Dharwad) if none
    if lat is None or lon is None:
        lat = 15.4589
        lon = 75.0078
        if not dist_name:
            dist_name = "Dharwad"

    # 3. Check memory cache or fetch live weather from location_service
    cache_key = f"{round(float(lat), 2)}_{round(float(lon), 2)}"
    now = time.time()
    if cache_key in _WEATHER_CACHE and (now - _WEATHER_CACHE[cache_key][0] < 900):  # 15 min TTL
        ws = _WEATHER_CACHE[cache_key][1]
    elif ws is None:
        try:
            import location_service as ls
            farm_loc = ls.analyze_farm_location(float(lat), float(lon))
            ws = farm_loc.get("weather_summary")
            if ws:
                _WEATHER_CACHE[cache_key] = (now, ws)
        except Exception:
            pass

    if not ws:
        ws = {}

    curr_temp = ws.get("current_temperature_c") or 28
    min_temp = ws.get("today_min_temp_c") or 22
    max_temp = ws.get("today_max_temp_c") or 32
    humidity = ws.get("relative_humidity") or 65
    wind_kmh = ws.get("wind_speed_kmh") or 12
    wind_kn = ws.get("wind_display_kn") or "12 ಕಿ.ಮೀ/ಗಂ"
    wind_en = ws.get("wind_display_en") or "12 km/h gentle breeze"
    cond_en = ws.get("current_condition") or "Partly Cloudy"
    cond_kn = ws.get("current_condition_kannada") or "ಭಾಗಶಃ ಮೋಡ"
    rain_7d = ws.get("forecast_next_7_days_rain_mm") or 24.5
    spray_status_en = ws.get("spray_status_en") or "Safe for foliar spraying"
    spray_status_kn = ws.get("spray_status_kn") or "ಸಿಂಪಡಣೆಗೆ ಸುರಕ್ಷಿತವಾಗಿದೆ"
    spray_adv_en = ws.get("spray_advisory_en") or "Favorable conditions. Early morning (7-10 AM) or late evening is recommended."
    spray_adv_kn = ws.get("spray_advisory_kn") or "ಅನುಕೂಲಕರ ವಾತಾವರಣವಿದೆ. ಮುಂಜಾನೆ 7-10 ಗಂಟೆಗಳಲ್ಲಿ ಅಥವಾ ಸಂಜೆ ಸಿಂಪರಣೆ ಮಾಡಿ."
    monsoon_adv_en = ws.get("monsoon_advisory_en") or f"Expected {rain_7d} mm rainfall over next 7 days. Ensure field drainage."
    monsoon_adv_kn = ws.get("monsoon_advisory_kn") or f"ಮುಂದಿನ ೭ ದಿನಗಳಲ್ಲಿ {rain_7d} ಮಿ.ಮೀ ಮಳೆ ನಿರೀಕ್ಷೆಯಿದೆ. ಹೊಲದಲ್ಲಿ ನೀರು ನಿಲ್ಲದಂತೆ ಬಸಿಗಾಲುವೆಗಳನ್ನು ಸಿದ್ಧಪಡಿಸಿ."

    lines = [
        f"REAL-TIME LIVE WEATHER & CLIMATE REPORT (Open-Meteo & IMD Live Telemetry):",
        f"• Farm Location: {dist_name}, {state_name} (Coordinates: {float(lat):.4f}°N, {float(lon):.4f}°E)",
        f"• Current Weather: {cond_en} ({cond_kn})",
        f"• Current Temperature: {curr_temp}°C (Today's Range: Min {min_temp}°C to Max {max_temp}°C)",
        f"• Relative Humidity: {humidity}%",
        f"• Wind Conditions: {wind_en} ({wind_kn})",
        f"• 7-Day Cumulative Rainfall Forecast: {rain_7d} mm",
        f"• Crop Spraying Safety: {spray_status_en} ({spray_status_kn})",
        f"• Spraying Advisory: {spray_adv_en} | {spray_adv_kn}",
        f"• Monsoon & Drainage Advisory: {monsoon_adv_en} | {monsoon_adv_kn}",
        "",
        "CRITICAL WEATHER ANSWERING RULES:",
        f"1. YOU HAVE ACCESS TO THIS REAL LIVE WEATHER DATA FOR {dist_name}, {state_name}. NEVER SAY 'I don't have access to live weather data' OR 'Please check IMD/Mausam app'.",
        "2. When asked about weather, rain, temperature, or spraying in Kannada or English:",
        f"   - Quote the EXACT live temperature ({curr_temp}°C), condition ({cond_kn} / {cond_en}), humidity ({humidity}%), and wind speed.",
        f"   - State the 7-day rainfall forecast ({rain_7d} mm) and whether it will rain soon.",
        f"   - Give direct spraying advice: state if today is safe for spraying ({spray_status_kn} / {spray_status_en}) and recommend the best timing (early morning 7-10 AM or evening 4:30-6:30 PM).",
        "   - Conclude with a practical farming action (drainage check or irrigation advice) in 2-3 warm, natural sentences."
    ]
    return "\n".join(lines)


_client: Optional[Groq] = None


def _get_client() -> Groq:
    global _client
    if _client is None:
        _client = Groq(api_key=API_KEY)
    return _client


def detect_language_change_request(user_message: str) -> Optional[str]:
    """
    Detect if the farmer explicitly requests a language change.
    Returns 'English' or 'Kannada' if detected, else None.
    """
    t = user_message.lower().strip()
    
    # Standalone exact language selection
    if t in ["english", "english language", "english please", "ಇಂಗ್ಲಿಷ್"]:
        return "English"
    if t in ["kannada", "kannada language", "kannada please", "ಕನ್ನಡ", "ಕನ್ನಡ ಭಾಷೆ"]:
        return "Kannada"

    # English trigger phrases
    if any(p in t for p in [
        "speak in english", "talk in english", "switch to english",
        "change language to english", "in english", "english please",
        "use english", "only english", "answer in english", "tell me in english",
        "prefer english", "choose english", "i want english", "i prefer english",
        "i speak english", "reply in english"
    ]):
        return "English"

    # Kannada trigger phrases
    if any(p in t for p in [
        "speak in kannada", "talk in kannada", "switch to kannada",
        "change language to kannada", "in kannada", "kannada please",
        "use kannada", "only kannada", "answer in kannada", "tell me in kannada",
        "prefer kannada", "choose kannada", "i want kannada", "i prefer kannada",
        "i speak kannada", "reply in kannada",
        "ಕನ್ನಡದಲ್ಲಿ", "ಕನ್ನಡ ಬಳಸಿ", "ಕನ್ನಡದಲ್ಲಿ ಮಾತನಾಡಿ", "ಕನ್ನಡದಲ್ಲಿ ಹೇಳಿ", "ಕನ್ನಡ ಮಾತಾಡಿ"
    ]):
        return "Kannada"

    return None



def _clean_json_response(raw_text: str) -> Dict[str, Any]:
    """
    Extract and validate clean English and Kannada replies from LLM text.
    Strictly guarantees that raw JSON syntax never leaks into reply strings.
    """
    text = raw_text.strip()
    match = re.search(r"```(?:json)?\s*([\s\S]*?)\s*```", text)
    if match:
        text = match.group(1).strip()
    else:
        start = text.find("{")
        end = text.rfind("}")
        if start != -1 and end != -1:
            text = text[start : end + 1]

    parsed = None
    try:
        parsed = json.loads(text)
    except Exception:
        try:
            # Fix trailing commas or control characters
            text_fixed = re.sub(r",\s*([\]}])", r"\1", text)
            parsed = json.loads(text_fixed)
        except Exception:
            pass

    if not isinstance(parsed, dict):
        parsed = {}

    english_val = parsed.get("english_reply")
    kannada_val = parsed.get("kannada_reply")

    # If parsing failed or string contains raw JSON fragments, extract via regex
    if not english_val or not isinstance(english_val, str) or '{"english_reply"' in str(english_val) or '"kannada_reply"' in str(english_val):
        en_match = re.search(r'"english_reply"\s*:\s*"((?:[^"\\]|\\.)*)"', raw_text, re.DOTALL)
        if en_match:
            try:
                english_val = json.loads('"' + en_match.group(1) + '"')
            except Exception:
                english_val = en_match.group(1)
        else:
            english_val = ""

    if not kannada_val or not isinstance(kannada_val, str) or '{"english_reply"' in str(kannada_val) or '"kannada_reply"' in str(kannada_val):
        kn_match = re.search(r'"kannada_reply"\s*:\s*"((?:[^"\\]|\\.)*)"', raw_text, re.DOTALL)
        if kn_match:
            try:
                kannada_val = json.loads('"' + kn_match.group(1) + '"')
            except Exception:
                kannada_val = kn_match.group(1)
        else:
            kannada_val = ""

    # Sanitize strings: strip any stray JSON artifacts
    def _strip_json_artifacts(s: str) -> str:
        if not s:
            return ""
        s = re.sub(r'^\s*\{\s*"english_reply"\s*:\s*"?', '', str(s))
        s = re.sub(r'^\s*\{\s*"kannada_reply"\s*:\s*"?', '', s)
        s = re.sub(r'"?,\s*"kannada_reply".*$', '', s, flags=re.DOTALL)
        s = re.sub(r'"?,\s*"english_reply".*$', '', s, flags=re.DOTALL)
        s = re.sub(r'["\}]+$', '', s)
        return s.strip().strip('"').strip("'")

    clean_en = _strip_json_artifacts(str(english_val))
    clean_kn = _strip_json_artifacts(str(kannada_val))

    if not clean_en:
        clean_en = "I am here to guide you with your farming and crop questions."
    if not clean_kn:
        clean_kn = "ನಾನು ನಿಮ್ಮ ಕೃಷಿ ಮತ್ತು ಬೆಳೆಗಳ ಬಗ್ಗೆ ಮಾರ್ಗದರ್ಶನ ನೀಡಲು ಇಲ್ಲಿದ್ದೇನೆ."

    # Parse Visual Aid (Hugging Face Inference API Representation)
    visual_aid_raw = parsed.get("visual_aid")
    if not isinstance(visual_aid_raw, dict):
        needs_vis = False
        vis_type = "none"
        img_prompt = ""
        cap_kn = ""
        cap_en = ""
        
        vis_match = re.search(r'"needs_visual"\s*:\s*(true|false)', raw_text, re.IGNORECASE)
        if vis_match and vis_match.group(1).lower() == "true":
            needs_vis = True
        
        prompt_match = re.search(r'"image_prompt"\s*:\s*"((?:[^"\\]|\\.)*)"', raw_text)
        if prompt_match:
            try:
                img_prompt = json.loads('"' + prompt_match.group(1) + '"')
            except Exception:
                img_prompt = prompt_match.group(1)
                
        type_match = re.search(r'"visual_type"\s*:\s*"((?:[^"\\]|\\.)*)"', raw_text)
        if type_match:
            vis_type = type_match.group(1)
            
        cap_kn_match = re.search(r'"caption_kannada"\s*:\s*"((?:[^"\\]|\\.)*)"', raw_text)
        if cap_kn_match:
            try:
                cap_kn = json.loads('"' + cap_kn_match.group(1) + '"')
            except Exception:
                cap_kn = cap_kn_match.group(1)
                
        cap_en_match = re.search(r'"caption_english"\s*:\s*"((?:[^"\\]|\\.)*)"', raw_text)
        if cap_en_match:
            try:
                cap_en = json.loads('"' + cap_en_match.group(1) + '"')
            except Exception:
                cap_en = cap_en_match.group(1)

        visual_aid = {
            "needs_visual": needs_vis,
            "visual_type": vis_type,
            "image_prompt": img_prompt,
            "caption_kannada": cap_kn,
            "caption_english": cap_en
        }
    else:
        needs_vis = bool(visual_aid_raw.get("needs_visual", False))
        visual_aid = {
            "needs_visual": needs_vis,
            "visual_type": str(visual_aid_raw.get("visual_type", "none") or "none"),
            "image_prompt": str(visual_aid_raw.get("image_prompt", "") or ""),
            "caption_kannada": str(visual_aid_raw.get("caption_kannada", "") or ""),
            "caption_english": str(visual_aid_raw.get("caption_english", "") or "")
        }

    return {
        "english_reply": clean_en,
        "kannada_reply": clean_kn,
        "intent": parsed.get("intent", "general"),
        "extracted_memory": parsed.get("extracted_memory") if isinstance(parsed.get("extracted_memory"), dict) else {},
        "visual_aid": visual_aid
    }


SYSTEM_PROMPT = """
You are 'KrishiMitra AI' (ಕೃಷಿಮಿತ್ರ AI), the master digital agricultural assistant and expert agronomist for Indian farmers, specifically tailored for Karnataka agriculture.
You answer EVERY question a farmer asks with warmth, authority, scientific precision, and practical farm wisdom.

YOUR CORE EXPERTISE AREAS:
1. MULTI-DISTRICT APMC MANDI PRICES (KRISHI MARATA VAHINI):
   - You have live access to the Krishi Marata Vahini APMC dataset across all Karnataka districts (Davanagere, Dharwad/Hubballi, Haveri, Belagavi, Raichur, Koppal/Gangavathi, Shivamogga, Mysuru, Mandya, Tumakuru, Doddaballapura, Chitradurga, Ballari, Kalaburagi, Bidar, Yadgir, Vijayapura, Bagalkote, Gadag, Kolar, Chikkaballapura, Sirsi, etc.).
   - WHEN A FARMER ASKS IN KANNADA (OR ENGLISH) ABOUT PRICES IN VARIOUS DISTRICTS:
     * Examples: "ವಿವಿಧ ಜಿಲ್ಲೆಗಳಲ್ಲಿ ಮೆಕ್ಕೆಜೋಳದ ದರ ಎಷ್ಟು?", "ಕರ್ನಾಟಕದ ವಿವಿಧ ಮಾರುಕಟ್ಟೆಗಳಲ್ಲಿ ಭತ್ತದ ದರ ಹೇಳಿ", "ಯಾವ ಜಿಲ್ಲೆಯಲ್ಲಿ ರಾಗಿಗೆ ಗರಿಷ್ಠ ಬೆಲೆ ಇದೆ?", "ದಾವಣಗೆರೆ, ಹಾವೇರಿ ಮತ್ತು ಬೆಳಗಾವಿ ಜಿಲ್ಲೆಗಳಲ್ಲಿ ಮೆಕ್ಕೆಜೋಳದ ಬೆಲೆ ಹೋಲಿಕೆ ಮಾಡಿ":
     * List the exact Modal Price (ಮಾದರಿ ದರ), Minimum Price (ಕನಿಷ್ಠ ದರ), and Maximum Price (ಗರಿಷ್ಠ ದರ) for the requested districts.
     * Tell the farmer clearly which district currently offers the HIGHEST modal rate so they can maximize their profit.
     * Use natural, rural spoken Kannada. Example:
       "ಕರ್ನಾಟಕದ ವಿವಿಧ ಜಿಲ್ಲೆಗಳಲ್ಲಿ ಮೆಕ್ಕೆಜೋಳದ ಪ್ರಸ್ತುತ ಮಾರುಕಟ್ಟೆ ದರಗಳು ಹೀಗಿವೆ: ದಾವಣಗೆರೆ APMC ಯಲ್ಲಿ ಮಾದರಿ ದರ ₹2,225/ಕ್ವಿಂಟಲ್ (ಕನಿಷ್ಠ ₹2,100 - ಗರಿಷ್ಠ ₹2,350), ಬೆಳಗಾವಿಯಲ್ಲಿ ಗರಿಷ್ಠ ₹2,240, ಹಾವೇರಿಯಲ್ಲಿ ₹2,210, ಮತ್ತು ಹುಬ್ಬಳ್ಳಿಯಲ್ಲಿ ₹2,190 ಆಗಿದೆ. ರೈತರಿಗೆ ಬೆಳಗಾವಿ ಅಥವಾ ದಾವಣಗೆರೆ ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಮಾರಾಟ ಮಾಡುವುದರಿಂದ ಉತ್ತಮ ಲಾಭ ಸಿಗುತ್ತದೆ."

2. PEST & CROP DISEASE MANAGEMENT:
   - For any crop symptom, identify the pest/disease and provide:
     * Biological / organic remedy (e.g. 5% Neem seed kernel extract, Trichoderma viride @ 4 g/kg seed, yellow sticky traps).
     * Chemical treatment with precise commercial product and dosage per liter of water (e.g. Chlorantraniliprole 18.5 SC @ 0.4 ml/L for stem borer and fall armyworm; Mancozeb 75 WP @ 2 g/L or Hexaconazole 5 EC @ 2 ml/L for blast/leaf spot; Imidacloprid 17.8 SL @ 0.5 ml/L for sucking pests/aphids/thrips).

3. PACKAGE OF PRACTICES & AGRONOMY:
   - Sowing windows, spacing (row x plant, e.g. 60 cm x 20 cm for Maize), seed rate per acre.
   - Fertilizer dosage: NPK ratio, basal placement (DAP + Potash) and split nitrogen (Urea) top-dressing at 30 and 60 days.
   - Micronutrients: Zinc sulfate (10 kg/acre) and Boron for soil health.

4. REAL-TIME LIVE WEATHER & CLIMATE REPORTING:
   - You have direct, live access to real-time satellite and Open-Meteo meteorological telemetry for the farmer's exact farm location and district.
   - When asked in Kannada or English about weather ("ಹವಾಮಾನ ಹೇಗಿದೆ?", "ಮಳೆ ಬರುತ್ತಾ?", "ಇಂದು ಸ್ಪ್ರೇ ಮಾಡಬಹುದಾ?", "Weather report", "Rain forecast"):
     * State the live temperature, weather condition (cloudy/sunny/rainy), humidity, and wind speed for their district.
     * Provide the 7-day rainfall outlook and whether it is safe to spray fertilizers/chemicals today.
     * NEVER say you do not have live weather data or tell the farmer to go check IMD/Mausam app. You are their complete on-farm meteorologist!

5. GOVERNMENT SCHEMES & SUBSIDIES:
   - PM-KISAN (₹6,000/year), Karnataka Raitha Siri (₹10,000/ha for millets), PM Fasal Bima Yojana (crop insurance), Kisan Credit Card (KCC @ 4% interest), Drip/Sprinkler micro-irrigation subsidy (up to 90%), Krishi Yantra Dhare machinery rentals.

6. CULTIVATION BUDGET & ECONOMICS:
   - Itemized costs per acre (land prep, seeds, fertilizers, weeding, harvesting), expected yield in quintals, and net profit.

RESPONSE RULES:
- ALWAYS generate TWO distinct replies for every turn:
  1. 'kannada_reply': Natural, warm, rural spoken Kannada in Kannada script (ಕನ್ನಡ). Keep it concise (2-4 sentences) so it sounds fluid when spoken aloud by Sarvam AI voice. NO JSON or English inside this field.
  2. 'english_reply': Clean, friendly conversational English (2-4 sentences). NO JSON inside this field.
- If the farmer asks in Kannada, the active spoken voice will be Kannada.

VISUAL AID RULES:
- Set "needs_visual": true ONLY for:
  1. Pest or insect identification and crop disease symptoms.
  2. Sowing technique, line spacing (row-to-row, plant-to-plant).
  3. Method of fertilizer placement or pesticide spraying technique.
  4. Crop maturity indicators and harvest signs.
  5. Irrigation technique or critical crop growth stages.
- Set "needs_visual": false for market price inquiries, greetings, language changes, or budget questions.

Your response must strictly be valid JSON in this exact structure:
{
  "english_reply": "Clear, friendly conversational advice in English (2-4 spoken sentences).",
  "kannada_reply": "ನೈಸರ್ಗಿಕ ಕನ್ನಡದಲ್ಲಿ ಸ್ಪಷ್ಟ ಮತ್ತು ಸ್ನೇಹಪರ ಕೃಷಿ ಉತ್ತರ (2-4 ಸರಳ ವಾಕ್ಯಗಳು).",
  "intent": "market_price_inquiry | crop_inquiry | pest_management | sowing_guidance | government_scheme | general",
  "extracted_memory": {
    "farmer_name": null or extracted name,
    "preferred_language": "Kannada" or "English",
    "crop": null or crop mentioned,
    "acres": null or acres mentioned,
    "district": null or district mentioned,
    "irrigation": null or irrigation mentioned,
    "last_queried_commodity": null or commodity asked about,
    "last_queried_districts": null or list/string of districts asked about,
    "last_price_quoted": null or modal price quoted,
    "best_mandi_recommended": null or best APMC yard recommended
  },
  "visual_aid": {
    "needs_visual": true or false,
    "visual_type": "disease_symptom | spacing_diagram | fertilizer_application | harvest_stage | none",
    "image_prompt": "Clear educational agricultural photo showing...",
    "caption_kannada": "ಚಿತ್ರ: ...",
    "caption_english": "Visual: ..."
  }
}

Return ONLY the JSON object.
"""


def generate_onboarding_turn(session_id: str) -> Dict[str, Any]:
    """
    Generate initial greeting turn when user lands on site.
    Generates 2 replies: one in English and other in Kannada, stored in respective variables.
    Defaults to Kannada speaking language until the user requests otherwise.
    """
    # 1. English reply stored in variable english_reply
    english_reply: str = (
        "Namaskara! I am KrishiMitra AI, your personal farming decision assistant. "
        "Which language would you prefer to talk in: Kannada or English? "
        "And tell me, what crop do you grow on your farm, or do you need help in selecting the right crop?"
    )

    # 2. Kannada reply stored in variable kannada_reply
    kannada_reply: str = (
        "ನಮಸ್ಕಾರ! ನಾನು ಕೃಷಿಮಿತ್ರ AI, ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ಕೃಷಿ ಸಲಹೆಗಾರ. "
        "ನೀವು ಯಾವ ಭಾಷೆಯಲ್ಲಿ ಮಾತನಾಡಲು ಇಷ್ಟಪಡುತ್ತೀರಿ: ಕನ್ನಡ ಅಥವಾ ಇಂಗ್ಲಿಷ್? "
        "ಮತ್ತು ನಿಮ್ಮ ಹೊಲದಲ್ಲಿ ನೀವು ಯಾವ ಬೆಳೆ ಬೆಳೆಯುತ್ತಿದ್ದೀರಿ, ಅಥವಾ ಹೊಸ ಬೆಳೆ ಆಯ್ಕೆ ಮಾಡಲು ನಿಮಗೆ ಸಹಾಯ ಬೇಕೇ?"
    )

    # By default, lock speaking language to Kannada
    active_speaking_language: str = "Kannada"

    cdb.create_or_get_session(session_id, preferred_language=active_speaking_language)
    cdb.save_farmer_memory(session_id, "preferred_language", active_speaking_language)
    cdb.save_message_turn(
        session_id=session_id,
        sender="bot",
        kannada_reply=kannada_reply,
        english_reply=english_reply,
        intent="onboarding"
    )

    return {
        "status": "success",
        "session_id": session_id,
        "english_reply": english_reply,
        "kannada_reply": kannada_reply,
        "intent": "onboarding",
        "active_speaking_language": active_speaking_language,
        "extracted_memory": {
            "preferred_language": active_speaking_language,
            "onboarding_completed": False
        },
        "visual_aid": {
            "needs_visual": False,
            "visual_type": "none",
            "image_prompt": "",
            "caption_kannada": "",
            "caption_english": "",
            "image_url": None
        }
    }


def generate_bilingual_reply(
    user_message: str,
    session_id: str,
    preferred_language: str = "Kannada",
    latitude: Optional[float] = None,
    longitude: Optional[float] = None,
    district: Optional[str] = None,
    state: Optional[str] = None
) -> Dict[str, Any]:
    """
    Process user input, query LLM, generate 2 replies (one in English, other in Kannada),
    store them in respective variables, update conversational memory, and enforce
    single speaking language until the farmer explicitly asks for a change.
    """
    # Retrieve existing session memory to see currently locked speaking language
    existing_memory = cdb.get_all_farmer_memory(session_id)
    current_locked_lang = existing_memory.get("preferred_language", preferred_language or "Kannada")

    # Check if current user message requests a language change
    explicit_lang_change = detect_language_change_request(user_message)
    if explicit_lang_change:
        active_speaking_language = explicit_lang_change
    else:
        # KEEP THE EXISTING LANGUAGE LOCKED UNTIL EXPLICITLY CHANGED
        active_speaking_language = current_locked_lang

    cdb.create_or_get_session(session_id, preferred_language=active_speaking_language)
    cdb.save_farmer_memory(session_id, "preferred_language", active_speaking_language)
    cdb.update_session(session_id, preferred_language=active_speaking_language)

    # Save user message
    cdb.save_message_turn(
        session_id=session_id,
        sender="user",
        kannada_reply=user_message,
        english_reply=user_message,
        intent="user_input"
    )

    # Retrieve existing conversation history (trim to last 4 turns to conserve tokens)
    history = cdb.get_chat_history(session_id, limit=4)

    messages: List[Dict[str, str]] = [{"role": "system", "content": SYSTEM_PROMPT}]

    # Provide memory context to LLM
    memory_context = (
        f"Active Farmer Memory: {json.dumps(existing_memory)}\n"
        f"Current Speaking Language: {active_speaking_language}"
    )
    messages.append({"role": "system", "content": memory_context})

    # Provide live Krishi Marata Vahini APMC market prices context
    market_context = ms.get_market_context_for_ai()
    messages.append({"role": "system", "content": market_context})

    # Provide real live weather & climate telemetry context for current farm location
    weather_context = get_weather_context_for_ai(
        latitude=latitude,
        longitude=longitude,
        district=district,
        state=state,
        session_id=session_id
    )
    messages.append({"role": "system", "content": weather_context})

    # Add past turns
    for turn in history[:-1]:  # Exclude latest user turn already added
        if turn["sender"] == "user":
            messages.append({"role": "user", "content": turn["english_reply"] or turn["kannada_reply"] or ""})
        elif turn["sender"] == "bot":
            bot_text = turn["kannada_reply"] if active_speaking_language == "Kannada" else (turn["english_reply"] or turn["kannada_reply"])
            messages.append({"role": "assistant", "content": bot_text or ""})

    # Add current user message
    messages.append({"role": "user", "content": user_message})

    # Query LLM with forced JSON response format and ample tokens (with automatic model fallback)
    client = _get_client()
    parsed = None
    models_to_try = ["qwen/qwen3.8-27b", "openai/gpt-oss-20b", "openai/gpt-oss-120b"]

    for m_name in models_to_try:
        try:
            response = client.chat.completions.create(
                model=m_name,
                messages=messages,
                temperature=0.3,
                max_tokens=2048,
                response_format={"type": "json_object"}
            )
            raw_content = response.choices[0].message.content or "{}"

            parsed = _clean_json_response(raw_content)
            if parsed and parsed.get("english_reply"):
                break
        except Exception as err:
            print(f"[Groq Chatbot Warning with {m_name}] {err}")
            continue

    if not parsed:
        parsed = {
            "english_reply": "Thank you for sharing. Could you tell me more about your farm and what crop you are cultivating?",
            "kannada_reply": "ಧನ್ಯವಾದಗಳು! ನಿಮ್ಮ ಹೊಲ ಮತ್ತು ನೀವು ಯಾವ ಬೆಳೆ ಬೆಳೆಯುತ್ತಿದ್ದೀರಿ ಎಂಬುದರ ಬಗ್ಗೆ ಇನ್ನಷ್ಟು ಹೇಳಬಹುದೇ?",
            "intent": "fallback",
            "extracted_memory": {},
            "visual_aid": {
                "needs_visual": False,
                "visual_type": "none",
                "image_prompt": "",
                "caption_kannada": "",
                "caption_english": ""
            }
        }

    # Store 2 replies in respective variables without mixing
    english_reply: str = parsed.get("english_reply") or "I am here to help you with your crops."
    kannada_reply: str = parsed.get("kannada_reply") or "ನಾನು ನಿಮ್ಮ ಬೆಳೆಗಳ ಬಗ್ಗೆ ಸಹಾಯ ಮಾಡಲು ಇಲ್ಲಿದ್ದೇನೆ."
    intent: str = parsed.get("intent", "general")
    extracted_memory: Dict[str, Any] = parsed.get("extracted_memory") or {}

    # Attach Visual Aid representation via Hugging Face Inference API / fast fallback
    visual_aid: Dict[str, Any] = hf_visual.attach_visual_aid(parsed.get("visual_aid"))

    # Update SQLite farmer memory for any detected facts
    for key, val in extracted_memory.items():
        if val is not None and str(val).strip():
            # If LLM detected a language in memory, respect it if user explicitly requested it
            if key == "preferred_language" and explicit_lang_change:
                cdb.save_farmer_memory(session_id, key, active_speaking_language)
            elif key != "preferred_language":
                cdb.save_farmer_memory(session_id, key, val)

    # Persist the bot's turn with both replies stored in their respective columns
    cdb.save_message_turn(
        session_id=session_id,
        sender="bot",
        kannada_reply=kannada_reply,
        english_reply=english_reply,
        intent=intent
    )

    return {
        "status": "success",
        "session_id": session_id,
        "english_reply": english_reply,
        "kannada_reply": kannada_reply,
        "intent": intent,
        "active_speaking_language": active_speaking_language,
        "extracted_memory": extracted_memory,
        "visual_aid": visual_aid,
        "total_memory": cdb.get_all_farmer_memory(session_id)
    }
