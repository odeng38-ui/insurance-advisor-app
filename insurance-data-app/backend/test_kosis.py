import httpx
import os
import base64
from dotenv import load_dotenv

# Load .env from the backend directory
dotenv_path = os.path.join("c:\\Users\\HP\\.gemini\\보험상담용앱\\insurance-data-app\\backend", ".env")
load_dotenv(dotenv_path)

api_key = os.getenv("KOSIS_API_KEY")
print(f"Using API Key: {api_key}")

def call_kosis(key):
    url = "https://kosis.kr/openapi/Param/statisticsParameterData.do"
    params = {
        "method": "getList",
        "apiKey": key,
        "itmId": "T2+T3+", # Survival count, Life expectancy
        "objL1": "1", # Male
        "objL2": "40,50",
        "format": "json",
        "jsonVD": "Y",
        "prdSe": "A",
        "newPrdList": "2022",
        "orgId": "101",
        "tblId": "DT_1B80001"
    }
    try:
        response = httpx.get(url, params=params)
        print(f"Key: {key[:10]}... Status: {response.status_code} Response: {response.text[:200]}")
    except Exception as e:
        print(f"Error with key {key[:10]}: {e}")

# Try as is
call_kosis(api_key)

# Try decoded if it looks like base64
if api_key.endswith("="):
    try:
        decoded_key = base64.b64decode(api_key).decode('utf-8')
        print(f"Decoded Key: {decoded_key}")
        call_kosis(decoded_key)
    except:
        print("Could not decode key as base64 utf-8")
