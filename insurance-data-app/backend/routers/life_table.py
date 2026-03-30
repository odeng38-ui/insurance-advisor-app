from fastapi import APIRouter, HTTPException, Query
import httpx
import os
from cachetools import TTLCache, cached
from typing import Literal
from pydantic import BaseModel

router = APIRouter(prefix="/api/life-table", tags=["life-table"])

# 24-hour cache (max size 1000 items)
cache = TTLCache(maxsize=1000, ttl=24 * 60 * 60)

class LifeTableResponse(BaseModel):
    life_expectancy: float
    death_prob_10y: float
    age: int
    gender: str
    is_mock: bool = False

@router.get("", response_model=LifeTableResponse)
@cached(cache)
def get_life_table(
    age: int = Query(..., ge=0, le=100),
    gender: Literal["M", "F"] = Query(...)
):
    def get_mock_data():
        return LifeTableResponse(
            life_expectancy=round(85.0 - age, 1),
            death_prob_10y=round(0.1 * (age / 10), 2),
            age=age,
            gender=gender,
            is_mock=True
        )

    api_key = os.getenv("KOSIS_API_KEY")
    if not api_key:
        return get_mock_data()

    # KOSIS API parameters
    gender_code = "1" if gender == "M" else "2"
    target_ages = [str(age), str(min(age + 10, 100))]
    
    try:
        url = "https://kosis.kr/openapi/Param/statisticsParameterData.do"
        params = {
            "method": "getList",
            "apiKey": api_key,
            "itmId": "T2+T3+", 
            "objL1": gender_code,
            "objL2": ",".join(target_ages),
            "format": "json",
            "jsonVD": "Y",
            "prdSe": "A",
            "newPrdList": "2023",
            "orgId": "101",
            "tblId": "DT_1B80001"
        }
        
        response = httpx.get(url, params=params, timeout=5.0)
        data = response.json()
        
        if not isinstance(data, list) or len(data) == 0:
            return get_mock_data()

        # Parsing logic
        lx_now = None
        lx_future = None
        ex_now = None
        
        for item in data:
            item_age = int(item["C2"])
            item_id = item["ITM_ID"]
            value = float(item["DT"])
            
            if item_age == age:
                if item_id == "T2": # lx
                    lx_now = value
                elif item_id == "T3": # ex
                    ex_now = value
            elif item_age == min(age + 10, 100):
                if item_id == "T2": # lx
                    lx_future = value

        if lx_now is None or ex_now is None:
            return get_mock_data()
            
        death_prob = 0.0
        if lx_future is not None and lx_now > 0:
            death_prob = ((lx_now - lx_future) / lx_now) * 100
        
        return LifeTableResponse(
            life_expectancy=round(ex_now, 1),
            death_prob_10y=round(death_prob, 2),
            age=age,
            gender=gender,
            is_mock=False
        )

    except Exception as e:
        print(f"Error fetching KOSIS data: {e}")
        return get_mock_data()
