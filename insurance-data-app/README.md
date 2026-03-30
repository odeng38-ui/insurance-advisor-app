# 🎨 아틀리에 보험 (Atelier Insurance) - 데이터 기반 보장 분석 솔루션

대한민국의 공공 데이터(KOSIS, HIRA)를 기반으로 고액 자산가 및 정밀 분석을 원하는 고객을 위한 **프리미엄 보험 리스크 진단 대시보드**입니다.

## 🌟 프로젝트 아키텍처

본 솔루션은 데이터 시각화와 통계적 모델링을 결합하여 고객의 재무 리스크를 과학적으로 분석합니다.

### 1. 주요 기능 (Key Features)

| 기능 | 데이터 소스 | 설명 |
|---|---|---|
| **수명 프로필 분석** | 통계청(KOSIS) 간이생명표 | 나이/성별에 따른 예상 잔여 수명 및 10년 내 사망 확률 산출 |
| **주요 사망원인 통계** | 통계청(KOSIS) 사망원인통계 | 한국인 주요 사망 원인 Top 5를 인구 10만 명당 비율로 시각화 |
| **다빈도 질병 현황** | 심평원(HIRA) 질병 통계 | 건강보험심사평가원의 실제 진료 데이터를 기반으로 다빈도 질병 분석 |
| **3대 질환 상세 리스크** | HIRA 질병별 진료 현황 | 암, 뇌혈관, 허혈성 심장질환의 연령별 위험도를 레이더 차트로 비교 |
| **9개 항목 정밀 분석** | 시스템 내부 통계 엔진 | 9개 세부 보험 항목과 통계 기반 최소 필요액을 비교하여 **보장 공백(Deficit)** 도출 |

### 2. 기술 스택 (Tech Stack)

#### **프론트엔드 (Frontend)**
- **Framework**: Vite + React + TypeScript
- **Styling**: Tailwind CSS v4 (@tailwindcss/postcss)
- **Data Visualization**: Recharts (Bento Grid 레이아웃 최적화)
- **State Management**: TanStack Query (React Query)
- **Design System**: Stitch 기반 디지털 아틀리에(아이보리/사파이어/골드) 스타일 적용

#### **백엔드 (Backend)**
- **Framework**: FastAPI (Python)
- **Server**: Uvicorn (StatReload 적용)
- **Data Source**: KOSIS OpenAPI, HIRA OpenAPI 통합 연동
- **Caching**: TTLCache (API 응답 속도 최적화 및 토큰 소모 감소)
- **Validation**: Pydantic v2 (엄격한 데이터 스키마 관리)

### 3. 프로젝트 구조 (Project Structure)

```text
insurance-data-app/
├── backend/                # FastAPI 서버
│   ├── main.py             # 서버 진입점 및 라우터 등록
│   ├── routers/            # 모듈화된 통계 분석 엔드포인트
│   │   ├── life_table.py   # 수명 프로필 엔진
│   │   ├── major_disease.py # 3대 질병 및 보장 공백 분석 (Phase 9)
│   │   ├── death_cause.py  # 사망 통계
│   │   └── disease.py      # 질병 통계
│   └── requirements.txt    # 백엔드 의존성
└── frontend/               # Vite React 앱
    ├── src/
    │   ├── components/     # UI 컴포넌트 (Dashboard, Bento Grid)
    │   ├── hooks/          # React Query 기반 API 통신 훅
    │   ├── App.tsx         # 메인 대시보드 구조 및 상태 관리
    │   └── index.css       # Tailwind v4 디자인 토큰 정의
    └── package.json        # 프론트엔드 의존성
```

## 📈 분석 시나리오

1.  **데이터 입력**: 상담원이 고객의 나이, 성별, 현재 가입된 9개 보험 항목 금액을 입력합니다.
2.  **데이터 연동**: 시스템이 KOSIS/HIRA API를 호출하여 고객군(Age/Gender)의 최신 통계 데이터를 가져옵니다.
3.  **리스크 산출**: 통계적 필요 금액(Required)과 고객 가입액(Current)을 대조하여 **보장 공백(Deficit)**을 계산합니다.
4.  **시각화**: 레이더 차트, 도넛 차트, 바 차트를 통해 고객에게 직관적인 위기 의식을 전달합니다.
5.  **전문가 상담**: 부족액이 발생한 경우, 특정 치료비(표적항암제 등)를 언급하며 전문가 상담(CTA)을 유도합니다.

---
*Developed by Antigravity AI Code Assistant.*
