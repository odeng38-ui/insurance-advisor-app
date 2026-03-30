from fastapi import APIRouter
from pydantic import BaseModel
from cachetools import TTLCache
import httpx
import os

router = APIRouter()

# 24시간 TTL 캐시
_cache: TTLCache = TTLCache(maxsize=100, ttl=86400)

class AgeRisk(BaseModel):
    disease: str
    risk_level: str  # '보통', '주의', '심각'
    description: str

class MajorDiseaseResponse(BaseModel):
    cancer_incidence: float
    stroke_count: int
    heart_count: int
    cancer_treatment_cost: int
    stroke_treatment_cost: int
    heart_treatment_cost: int
    non_covered_cost_avg: int
    proton_therapy_cost: int
    robotic_surgery_cost: int
    stent_procedure_cost: int
    # ── 추가된 개인화 데이터 ──
    occupation_risk_factor: float      # 직업군별 리스크 가중치
    age_group_risks: list[AgeRisk]    # 해당 연령대 주요 발생 질병 로드맵
    # ────────────────────────
    estimated_critical_cost: int
    age: int
    gender: str

# 직업군별 리스크 가중치 (임의 통계 모델)
# 사무직(1.0), 전문직(1.1), 현장직(1.3), 경영/고위관리(1.2 - 고부하/스트레스)
OCCUPATION_FACTORS = {
    "OFFICE": 1.0,
    "PROFESSIONAL": 1.1,
    "FIELD": 1.3,
    "MANAGEMENT": 1.2
}

# 연령대별 주요 질병 로드맵 (통계청/심평원 다빈도 상병 기반)
AGE_ROADMAP = {
    "20": [
        {"disease": "갑상선암", "risk_level": "주의", "description": "청년층 암 발생률 1위, 초기 발견 생존율 매우 높음"},
        {"disease": "위염/장염", "risk_level": "보통", "description": "불안정한 식습관으로 인한 다빈도 질환"}
    ],
    "30": [
        {"disease": "갑상선암/유방암", "risk_level": "주의", "description": "여성 30대 주요 발생 암, 조기 검진 필수"},
        {"disease": "근골격계 질환", "risk_level": "보통", "description": "거북목, 허리디스크 등 초기 증상 빈발"}
    ],
    "40": [
        {"disease": "위암/간암", "risk_level": "심각", "description": "가장 활발한 사회활동기, 사망 원인 상위 암종"},
        {"disease": "고혈압/고지혈증", "risk_level": "주의", "description": "대사 증후군 시작, 뇌/심혈관 질환의 전조"}
    ],
    "50": [
        {"disease": "대장암/폐암", "risk_level": "심각", "description": "암 발생률 급증 구간, 정밀 검진 필수"},
        {"disease": "허혈성 심장질환", "risk_level": "심각", "description": "협심증, 심근경색 등 급성 증상 대비 필요"}
    ],
    "60": [
        {"disease": "뇌졸중/심근경색", "risk_level": "심각", "description": "장기 요양 및 큰 후유증 동반 리스크 최고조"},
        {"disease": "췌장암/폐암", "risk_level": "심각", "description": "치명률 높은 암종 발생 빈도 증가"}
    ],
    "70": [
        {"disease": "심부전/부정맥", "risk_level": "심각", "description": "심장 기능 저하로 인한 만성 관리 필요"},
        {"disease": "치매/신경성 질환", "risk_level": "주의", "description": "간병 및 장기 치료비 리스크 핵심"}
    ]
}

def _get_age_bracket(age: int) -> str:
    """나이를 10년 단위 연령대로 변환"""
    bracket = (age // 10) * 10
    bracket = max(20, min(bracket, 70))
    return str(bracket)

def _get_gender_factor(gender: str) -> float:
    """성별 보정 계수"""
    return 0.88 if gender == "F" else 1.0

async def _fetch_hira_data(age: int, gender: str, occupation: str = "OFFICE") -> MajorDiseaseResponse:
    """HIRA API 호출 및 통계 결합"""
    hira_key = os.getenv("HIRA_API_KEY", "")
    bracket = _get_age_bracket(age)
    gender_factor = _get_gender_factor(gender)
    occ_factor = OCCUPATION_FACTORS.get(occupation, 1.0)
    
    # 기본 통계값 로드
    stats = DETAILED_STATS.get(bracket, DETAILED_STATS["50"])
    (base_cancer, base_stroke, base_heart, c_cost, s_cost, h_cost, nc_cost, p_cost, r_cost, st_cost) = stats
    
    cancer_incidence = round(base_cancer * gender_factor * occ_factor, 1)
    
    actual_stroke = base_stroke
    actual_heart = base_heart

    if hira_key:
        try:
            async with httpx.AsyncClient(timeout=10) as client:
                # 뇌혈관 질환
                stroke_resp = await client.get(
                    "https://openapi.hira.or.kr/opi/opitrfinq.do",
                    params={"ServiceKey": hira_key, "icd_cd": "I60-I69", "dgrslt_dt": "2023", "type": "json"}
                )
                if stroke_resp.status_code == 200:
                    data = stroke_resp.json()
                    actual_stroke = int(data.get("totCnt", base_stroke))

                # 심장 질환
                heart_resp = await client.get(
                    "https://openapi.hira.or.kr/opi/opitrfinq.do",
                    params={"ServiceKey": hira_key, "icd_cd": "I20-I25", "dgrslt_dt": "2023", "type": "json"}
                )
                if heart_resp.status_code == 200:
                    data = heart_resp.json()
                    actual_heart = int(data.get("totCnt", base_heart))
        except Exception as e:
            print(f"HIRA API error: {e}")

    # 리스크 로드맵 추출
    age_group_risks = [AgeRisk(**r) for r in AGE_ROADMAP.get(bracket, AGE_ROADMAP["50"])]
    
    weighted_c_cost = int(c_cost * gender_factor * (1 + (occ_factor - 1)/2)) # 비용은 리스크보다는 완만하게 증가
    
    return MajorDiseaseResponse(
        cancer_incidence=cancer_incidence,
        stroke_count=actual_stroke,
        heart_count=actual_heart,
        cancer_treatment_cost=weighted_c_cost,
        stroke_treatment_cost=s_cost,
        heart_treatment_cost=h_cost,
        non_covered_cost_avg=nc_cost,
        proton_therapy_cost=p_cost,
        robotic_surgery_cost=r_cost,
        stent_procedure_cost=st_cost,
        occupation_risk_factor=occ_factor,
        age_group_risks=age_group_risks,
        estimated_critical_cost=weighted_c_cost + s_cost + h_cost + nc_cost,
        age=age,
        gender=gender,
    )


@router.get("/api/major-disease", response_model=MajorDiseaseResponse)
async def get_major_disease(age: int = 40, gender: str = "M", occupation: str = "OFFICE"):
    """
    연령·성별·직업 기반 주요 질병 리스크 및 발병 로드맵 반환
    """
    cache_key = f"major_disease_{age}_{gender}_{occupation}"
    if cache_key in _cache:
        return _cache[cache_key]

    result = await _fetch_hira_data(age, gender, occupation)
    _cache[cache_key] = result
    return result
    """
    연령·성별 기반 3대 질환(암·뇌·심장) 심화 통계 및 상세 치료비 반환
    """
    cache_key = f"major_disease_{age}_{gender}"
    if cache_key in _cache:
        return _cache[cache_key]

    result = await _fetch_hira_data(age, gender)
    _cache[cache_key] = result
    return result

# ─────────────────────────────────────────────
# Coverage Gap Analysis (Phase 9 — 9-item model)
# ─────────────────────────────────────────────

class CoverageInput(BaseModel):
    """고객 현재 보험 가입 금액 9개 항목 (단위: 원)"""
    age: int
    gender: str
    diag_cancer_general: int
    diag_cancer_high: int
    diag_cancer_similar: int
    diag_cancer_metastatic: int
    diag_neuro_vascular: int
    diag_cardio_ischemic: int
    cov_treatment_major: int
    cov_treatment_non_covered: int
    cov_treatment_covered: int

class CoverageAnalysisResponse(BaseModel):
    required_amount: int
    current_coverage_sum: int
    deficit: int

@router.post("/api/coverage-analysis", response_model=CoverageAnalysisResponse)
async def coverage_analysis(body: CoverageInput):
    """
    고객 보험 가입 금액과 HIRA 통계 기반 권장 치료비를 비교하여 부족액(Deficit) 산출
    """
    bracket = _get_age_bracket(body.age)
    stats = DETAILED_STATS.get(bracket, DETAILED_STATS["50"])
    
    # 통계 기반 권장 필요액 (암치료비 + 뇌치료비 + 심장치료비 + 비급여평균)
    # 실제 상담 시나리오에 맞춰 여유 자금 20% 가산 가이드
    recommended_base = stats[3] + stats[4] + stats[5] + stats[6]
    required_amount = int(recommended_base * 1.2)

    current_coverage_sum = (
        body.diag_cancer_general + body.diag_cancer_high + body.diag_cancer_similar +
        body.diag_cancer_metastatic + body.diag_neuro_vascular + body.diag_cardio_ischemic +
        body.cov_treatment_major + body.cov_treatment_non_covered + body.cov_treatment_covered
    )

    deficit = max(0, required_amount - current_coverage_sum)

    return CoverageAnalysisResponse(
        required_amount=required_amount,
        current_coverage_sum=current_coverage_sum,
        deficit=deficit,
    )

