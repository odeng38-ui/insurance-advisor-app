from fastapi import APIRouter
import httpx
import os
from cachetools import TTLCache, cached

router = APIRouter(prefix="/api/disease", tags=["disease"])
cache = TTLCache(maxsize=100, ttl=24 * 60 * 60)

@router.get("")
@cached(cache)
def get_frequent_diseases():
    # Mock data for demonstration - HIRA frequent diseases
    mock_data = [
        {"rank": 1, "name": "본태성 고혈압", "count": 7250000},
        {"rank": 2, "name": "급성 상기도감염(감기)", "count": 6800000},
        {"rank": 3, "name": "치은염 및 치주질환", "count": 6500000},
        {"rank": 4, "name": "혈관운동성 및 알레르기성 비염", "count": 5200000},
        {"rank": 5, "name": "위염 및 십이지장염", "count": 4800000}
    ]
    
    # HIRA API logic as a template (requires HIRA API Key from Public Data Portal)
    # URL will be like http://apis.data.go.kr/B551182/hiraFrequentDiseaseList (Example)
    hira_api_key = os.getenv("HIRA_API_KEY")
    if not hira_api_key:
        return mock_data
        
    return mock_data
