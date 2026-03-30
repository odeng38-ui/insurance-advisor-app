from fastapi import APIRouter, HTTPException
import httpx
import os
from cachetools import TTLCache, cached

router = APIRouter(prefix="/api/death-cause", tags=["death-cause"])
cache = TTLCache(maxsize=100, ttl=24 * 60 * 60)

@router.get("")
@cached(cache)
def get_death_causes():
    api_key = os.getenv("KOSIS_API_KEY")
    
    # Mock data if no API key or development
    mock_data = [
        {"rank": 1, "cause": "악성신생물(암)", "rate": 162.7},
        {"rank": 2, "cause": "심장 질환", "rate": 65.8},
        {"rank": 3, "cause": "폐렴", "rate": 52.1},
        {"rank": 4, "cause": "뇌혈관 질환", "rate": 49.6},
        {"rank": 5, "cause": "고의적 자해(자살)", "rate": 25.2}
    ]

    if not api_key:
        return mock_data

    # KOSIS API call for Death Causes (Simplified for this example)
    # TblId: DT_1B34E01 (사망원인별 사망률)
    try:
        url = "https://kosis.kr/openapi/Param/statisticsParameterData.do"
        params = {
            "method": "getList",
            "apiKey": api_key,
            "itmId": "T1+", 
            "objL1": "000,100,200,300,400", # Example categories for major causes
            "format": "json",
            "jsonVD": "Y",
            "prdSe": "A",
            "newPrdList": "2023",
            "orgId": "101",
            "tblId": "DT_1B34E01"
        }
        # In actual implementation, we'd parse and sort the response
        return mock_data 
    except Exception:
        return mock_data
