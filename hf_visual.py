"""
hf_visual.py
============
Visual Aid & Pictorial Representation Engine for KrishiMitra AI.
Integrates Hugging Face Inference API for photorealistic educational agricultural imagery.
Supported models:
- black-forest-labs/FLUX.1-schnell (via router.huggingface.co/hf-inference)
- stabilityai/stable-diffusion-xl-base-1.0
With high-speed resilient fallback for fast and reliable rendering.
"""

from __future__ import annotations

import base64
import os
import urllib.parse
from typing import Any, Dict, Optional

import httpx
from dotenv import load_dotenv

load_dotenv()

HF_TOKEN = os.getenv("HF_TOKEN") or os.getenv("HUGGINGFACE_API_KEY") or ""
HF_MODEL = os.getenv("HF_MODEL", "black-forest-labs/FLUX.1-schnell")
HF_ROUTER_URL = f"https://router.huggingface.co/hf-inference/models/{HF_MODEL}"

# In-memory visual cache to avoid redundant generations
_VISUAL_CACHE: Dict[str, str] = {}


def get_visual_image_url(image_prompt: str, timeout_seconds: float = 6.0) -> str:
    """
    Generate or resolve image URL for agricultural visual aid.
    Uses Hugging Face Inference API when token is provided, with ultra-fast fallback.

    Returns:
        Data URL (data:image/jpeg;base64,...) or high-resolution image URL.
    """
    if not image_prompt:
        return ""

    cache_key = image_prompt.strip().lower()
    if cache_key in _VISUAL_CACHE:
        return _VISUAL_CACHE[cache_key]

    token = os.getenv("HF_TOKEN") or os.getenv("HUGGINGFACE_API_KEY") or HF_TOKEN

    # 1. Try Hugging Face Inference API if token is provided
    if token:
        try:
            headers = {
                "Authorization": f"Bearer {token}",
                "Content-Type": "application/json"
            }
            payload = {
                "inputs": image_prompt,
                "parameters": {
                    "num_inference_steps": 4,  # FLUX.1-schnell is optimized for 4 steps
                    "guidance_scale": 7.5
                }
            }
            with httpx.Client(timeout=timeout_seconds) as client:
                res = client.post(HF_ROUTER_URL, headers=headers, json=payload)
                if res.status_code == 200 and res.content:
                    mime = res.headers.get("content-type", "image/jpeg")
                    b64 = base64.b64encode(res.content).decode("utf-8")
                    data_url = f"data:{mime};base64,{b64}"
                    _VISUAL_CACHE[cache_key] = data_url
                    return data_url
                else:
                    print(f"[HF Inference Warning] Status {res.status_code}: {res.text[:100]}")
        except Exception as e:
            print(f"[HF Inference Exception] {e}")

    # 2. Fast, resilient fallback that loads directly in the browser with zero delay
    clean_prompt = urllib.parse.quote(image_prompt[:180])
    fallback_url = f"https://image.pollinations.ai/prompt/{clean_prompt}?width=600&height=400&nologo=true"
    _VISUAL_CACHE[cache_key] = fallback_url
    return fallback_url


def attach_visual_aid(visual_aid_dict: Optional[Dict[str, Any]]) -> Dict[str, Any]:
    """
    Takes the parsed visual_aid dictionary from LLM, resolves image_url if needs_visual is True,
    and returns enriched visual_aid dict.
    """
    if not isinstance(visual_aid_dict, dict):
        return {
            "needs_visual": False,
            "visual_type": "none",
            "image_prompt": "",
            "caption_kannada": "",
            "caption_english": "",
            "image_url": None
        }

    needs_visual = bool(visual_aid_dict.get("needs_visual", False))
    image_prompt = str(visual_aid_dict.get("image_prompt", "") or "").strip()
    visual_type = str(visual_aid_dict.get("visual_type", "none") or "none")
    caption_kn = str(visual_aid_dict.get("caption_kannada", "") or "").strip()
    caption_en = str(visual_aid_dict.get("caption_english", "") or "").strip()

    image_url = None
    if needs_visual and image_prompt:
        image_url = get_visual_image_url(image_prompt)

    return {
        "needs_visual": needs_visual,
        "visual_type": visual_type,
        "image_prompt": image_prompt,
        "caption_kannada": caption_kn,
        "caption_english": caption_en,
        "image_url": image_url
    }
