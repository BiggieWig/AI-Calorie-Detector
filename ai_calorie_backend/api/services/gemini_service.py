import requests
import json
import base64
import time
import os

# PASTE YOUR GOOGLE API KEY HERE
GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")

def analyze_meal(image_bytes):
    if not GOOGLE_API_KEY:
        print("CRITICAL ERROR: GOOGLE_API_KEY not found in .env")
        return {"total_calories": 0, "food_items": []}
    # List of models to try in order.
    # If the first is "Overloaded" (503), we try the next.
    # Based on the list you provided earlier:
    candidate_models = [
        "models/gemini-flash-latest",  # Best balance
        "models/gemini-2.0-flash-exp",  # Newer, faster
        "models/gemini-1.5-pro-latest",  # Slower but smarter
        "models/gemini-pro-vision"  # Old reliable
    ]

    # Encode Image once
    b64_image = base64.b64encode(image_bytes).decode('utf-8')

    payload = {
        "contents": [{
            "parts": [
                {"text": """
                You are an expert nutritionist. Analyze this food image.
                1. Identify food items.
                2. Visually estimate portion size (grams).
                   - Burger/Sandwich: Combine ingredients into one entry (e.g. "Cheeseburger").
                   - Banana/Fruit: Estimate based on size (Small~100g, Large~150g).
                3. Calculate calories for that portion.

                Return ONLY raw JSON in this format:
                {
                    "total_calories": 0,
                    "food_items": [
                        { "food": "Name", "grams": 0, "calories": 0 }
                    ]
                }
                """},
                {
                    "inline_data": {
                        "mime_type": "image/jpeg",
                        "data": b64_image
                    }
                }
            ]
        }]
    }
    headers = {'Content-Type': 'application/json'}

    # Loop through models until one works
    for model_name in candidate_models:
        url = f"https://generativelanguage.googleapis.com/v1beta/{model_name}:generateContent?key={GOOGLE_API_KEY}"

        try:
            print(f"DEBUG: Trying {model_name}...")
            response = requests.post(url, headers=headers, json=payload, timeout=30)

            # If successful, parse and return immediately
            if response.status_code == 200:
                result = response.json()
                try:
                    text_content = result['candidates'][0]['content']['parts'][0]['text']
                    clean_text = text_content.replace("```json", "").replace("```", "").strip()
                    print(f"SUCCESS: Used {model_name}")
                    return json.loads(clean_text)
                except Exception:
                    # JSON parse error, try next model
                    print(f"Parse Error on {model_name}, trying next...")
                    continue

            # If Overloaded (503), print and loop to next model
            if response.status_code == 503:
                print(f"WARNING: {model_name} is Overloaded (503). Switching model...")
                time.sleep(1)  # Wait 1 sec before trying next
                continue

            # If 429 (Too Many Requests), we are actually hitting a limit
            if response.status_code == 429:
                print("CRITICAL: Rate Limit Exceeded (429).")
                return {"total_calories": 0, "food_items": [{"food": "Rate Limit Hit", "grams": 0, "calories": 0}]}

            # Other errors (400, 403) are usually fatal configuration errors
            print(f"API Error {response.status_code}: {response.text}")

        except Exception as e:
            print(f"Network Error on {model_name}: {e}")
            continue

    # If we finish the loop and nothing worked
    return {
        "total_calories": 0,
        "food_items": [{"food": "Service Busy", "grams": 0, "calories": 0}]
    }