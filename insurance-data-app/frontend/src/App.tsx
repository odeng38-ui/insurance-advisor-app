import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import LifeExpect from './components/LifeExpect';
import DeathCauses from './components/DeathCauses';
import DiseaseTop from './components/DiseaseTop';
import MajorDiseaseRisk from './components/MajorDiseaseRisk';
import InputForm from './components/InputForm';
import InsightBox from './components/InsightBox';
import TreatmentCostGrid from './components/TreatmentCostGrid';
import { useMajorDisease } from './hooks/useMajorDisease';
import type { CoverageAnalysisResult } from './hooks/useCoverageAnalysis';

const queryClient = new QueryClient();

// ── App 내부 - 상태를 가지는 내부 컴포넌트 ──
function Dashboard() {
  const [age, setAge] = useState(40);
  const [gender, setGender] = useState<'M' | 'F'>('M');
  const [coverageResult, setCoverageResult] = useState<CoverageAnalysisResult | null>(null);

  const { data: majorDiseaseData } = useMajorDisease(age, gender);

  return (
    <div className="bg-background text-on-surface min-h-screen pb-32 font-body">

      {/* ── 상단 앱바 ── */}
      <header className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-xl shadow-sm">
        <div className="flex justify-between items-center px-6 py-4 w-full max-w-7xl mx-auto">
          <div className="flex items-center gap-4">
            <span className="material-symbols-outlined text-on-surface cursor-pointer">menu</span>
            <h1 className="font-headline font-extrabold tracking-tighter text-xl text-primary">
              아틀리에 보험
            </h1>
          </div>
          <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center overflow-hidden">
            <span className="material-symbols-outlined text-secondary" style={{ fontSize: '20px' }}>account_circle</span>
          </div>
        </div>
      </header>

      {/* ── 메인 ── */}
      <main className="pt-24 px-6 max-w-7xl mx-auto space-y-12">

        {/* 히어로 섹션 */}
        <section className="pt-6">
          <span className="text-tertiary font-bold text-xs tracking-widest uppercase mb-2 block">
            데이터 기반 보험 설계
          </span>
          <h2 className="text-4xl md:text-5xl font-headline font-extrabold text-primary leading-[1.1] tracking-tight mb-4 text-glow">
            재무 생존을 위한 <br />
            <span className="text-on-primary-container/60">리스크 시뮬레이션.</span>
          </h2>
          <p className="text-secondary max-w-2xl text-base font-body leading-relaxed">
            미래를 우연에 맡기지 마십시오. 대한민국 최신 리스크 통계를 기반으로 한
            고액 자산가 전용 보장 공백 분석 엔진입니다.
          </p>
        </section>

        {/* ── 핵심 통계 배너 ── */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-surface-container-lowest border-l-4 border-error p-6 rounded-xl shadow-sm">
            <div className="flex items-start gap-4">
              <div className="text-error font-headline font-extrabold text-5xl leading-none">33%</div>
              <div>
                <h4 className="text-xs font-bold text-secondary uppercase tracking-widest mb-1">중증질환 발생 현실</h4>
                <p className="text-sm text-on-surface leading-relaxed font-medium">
                  한국인 3명 중 1명은 암에 걸립니다. 진짜 위협은 질병 자체가 아닌,
                  <span className="text-error font-bold"> 표적 치료제의 천문학적 비용</span>입니다.
                </p>
              </div>
            </div>
          </div>
          <div className="bg-surface-container-lowest border-l-4 border-primary p-6 rounded-xl shadow-sm">
            <div className="flex items-start gap-4">
              <div className="text-primary font-headline font-extrabold text-5xl leading-none">50%</div>
              <div>
                <h4 className="text-xs font-bold text-secondary uppercase tracking-widest mb-1">장수 리스크</h4>
                <p className="text-sm text-on-surface leading-relaxed font-medium">
                  평생 의료비의 절반이 65세 이후에 발생합니다.
                  당신의 노후 자금은 <span className="text-primary font-bold">'생활비'인가요, '의료비'인가요?</span>
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ── 벤토 그리드: 기대여명 + 분석 요약 ── */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">

          {/* 나이/성별 입력 + 기대여명 */}
          <div className="md:col-span-7 bg-surface-container-lowest rounded-xl p-8 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-lg bg-primary-container flex items-center justify-center">
                <span className="material-symbols-outlined text-on-primary" style={{ fontSize: '20px' }}>timeline</span>
              </div>
              <h3 className="text-xl font-headline font-bold text-primary">나의 수명 프로필</h3>
            </div>
            {/* LifeExpect가 age/gender를 내부 관리하므로 부모 state와 동기화 */}
            <LifeExpect onProfileChange={(a, g) => { setAge(a); setGender(g); }} />
          </div>

          {/* 분석 요약 카드 */}
          <div className="md:col-span-5 bg-primary p-8 rounded-xl text-on-primary shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary-container rounded-full -mr-16 -mt-16 opacity-50"></div>
            <h4 className="font-headline font-bold text-xl mb-4 relative z-10 flex items-center gap-2">
              <span className="material-symbols-outlined text-tertiary-fixed-dim" style={{ fontSize: '20px' }}>query_stats</span>
              분석 요약
            </h4>
            <p className="text-on-primary-container text-sm leading-relaxed mb-6 relative z-10">
              중증질환 치료비와 장수 리스크가 교차하는 지점에서 '완벽한 폭풍'이
              발생합니다. 맞춤형 보장 없이는 노후 자산이 의료비로 소진될 수 있습니다.
            </p>
            <div className="grid grid-cols-2 gap-4 relative z-10">
              <div className="bg-on-primary-fixed-variant/20 hover:bg-on-primary-fixed-variant/40 transition-all border border-white/10 p-4 rounded-xl text-center">
                <span className="material-symbols-outlined text-3xl mb-1">medical_services</span>
                <div className="text-[10px] font-bold uppercase tracking-widest">의료비 영향</div>
                <div className="text-2xl font-extrabold font-headline">1.4배</div>
              </div>
              <div className="bg-on-primary-fixed-variant/20 hover:bg-on-primary-fixed-variant/40 transition-all border border-white/10 p-4 rounded-xl text-center">
                <span className="material-symbols-outlined text-3xl mb-1">savings</span>
                <div className="text-[10px] font-bold uppercase tracking-widest">자산 감소율</div>
                <div className="text-2xl font-extrabold font-headline">22%</div>
              </div>
            </div>
            <div className="mt-4 relative z-10">
              <div className="bg-tertiary px-3 py-1 rounded-md inline-block">
                <span className="text-[10px] font-bold text-on-tertiary uppercase tracking-wider italic font-headline">최우선 검토 필요</span>
              </div>
            </div>
          </div>

          {/* 사망원인 차트 */}
          <div className="md:col-span-7 bg-surface-container-lowest rounded-xl p-8 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-surface-container flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>bar_chart</span>
                </div>
                <div>
                  <p className="text-tertiary font-semibold tracking-widest text-[10px] uppercase">통계청 2023</p>
                  <h3 className="text-lg font-headline font-bold text-primary">주요 사망원인 Top 5</h3>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary"></span>
                <span className="text-xs font-semibold text-secondary tracking-tighter">인구 10만명당</span>
              </div>
            </div>
            <DeathCauses />
          </div>

          {/* 다빈도 질병 차트 */}
          <div className="md:col-span-5 bg-surface-container-low rounded-xl p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-lg bg-surface-container flex items-center justify-center text-primary">
                <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>donut_large</span>
              </div>
              <div>
                <p className="text-tertiary font-semibold tracking-widest text-[10px] uppercase">건강보험심사평가원 2023</p>
                <h3 className="text-lg font-headline font-bold text-primary">다빈도 질병 Top 5</h3>
              </div>
            </div>
            <DiseaseTop />
          </div>

          {/* 3대 질환 레이더 차트 */}
          <MajorDiseaseRisk age={age} gender={gender} />

          {/* ── 주요 치료비 상세 영역 (WOW Factor) ── */}
          <TreatmentCostGrid data={majorDiseaseData} />

          {/* ── 보장 공백 분석 섹션 ── */}
          <div className="md:col-span-12 bg-surface-container-lowest rounded-xl p-8 shadow-sm">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-lg bg-error/10 flex items-center justify-center">
                <span className="material-symbols-outlined text-error" style={{ fontSize: '20px' }}>policy</span>
              </div>
              <div>
                <p className="text-tertiary font-semibold tracking-widest text-[10px] uppercase">보장 공백 진단 도구</p>
                <h3 className="text-xl font-headline font-bold text-primary">현재 보험 가입 현황 입력</h3>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              <InputForm age={age} gender={gender} onResult={setCoverageResult} />
              <InsightBox analysisResult={coverageResult} majorDiseaseData={majorDiseaseData} />
            </div>
          </div>
        </div>

        {/* CTA */}
        <section className="mt-8 text-center space-y-6 pb-12">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-tertiary-fixed text-on-tertiary-fixed rounded-full text-xs font-bold tracking-widest uppercase">
            프리미엄 전략 서비스
          </div>
          <h3 className="text-3xl font-headline font-extrabold text-primary">데이터가 분석하고, 전문가가 해결합니다.</h3>
          <p className="text-secondary max-w-xl mx-auto">
            COT급 전문 컨설턴트는 단순히 보험을 판매하지 않습니다.
            재무 요새를 설계합니다. 오늘 바로 1:1 맞춤형 리스크 리포트를 받아보세요.
          </p>
          <button className="bg-gradient-primary text-on-primary px-10 py-4 rounded-xl font-bold shadow-xl hover:scale-[1.02] active:scale-95 transition-all flex items-center gap-3 mx-auto">
            전략 컨설팅 신청하기
            <span className="material-symbols-outlined">calendar_today</span>
          </button>
          <p className="text-outline text-xs">전략 컨설팅에는 종합 자산 평가 및 세금 리스크 분석 보고서가 포함됩니다.</p>
        </section>
      </main>

      {/* ── 하단 내비 ── */}
      <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 pb-6 pt-2 bg-white/80 backdrop-blur-xl border-t border-slate-100/10 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
        <a href="#" className="flex flex-col items-center justify-center text-slate-400 px-6 py-2 hover:text-slate-700 transition-all active:scale-90">
          <span className="material-symbols-outlined">account_circle</span>
          <span className="font-label text-[10px] uppercase tracking-widest font-semibold mt-1">프로필</span>
        </a>
        <a href="#" className="flex flex-col items-center justify-center text-slate-900 bg-slate-50 rounded-xl px-6 py-2 active:scale-90 transition-all">
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>insights</span>
          <span className="font-label text-[10px] uppercase tracking-widest font-semibold mt-1">리스크 분석</span>
        </a>
        <a href="#" className="flex flex-col items-center justify-center text-slate-400 px-6 py-2 hover:text-slate-700 transition-all active:scale-90">
          <span className="material-symbols-outlined">verified_user</span>
          <span className="font-label text-[10px] uppercase tracking-widest font-semibold mt-1">솔루션</span>
        </a>
      </nav>

      <div className="hidden md:flex fixed right-10 top-1/2 -translate-y-1/2 flex-col gap-2">
        <div className="w-1 h-8 bg-primary rounded-full"></div>
        <div className="w-1 h-3 bg-surface-container-highest rounded-full"></div>
        <div className="w-1 h-3 bg-surface-container-highest rounded-full"></div>
        <div className="w-1 h-3 bg-surface-container-highest rounded-full"></div>
      </div>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Dashboard />
    </QueryClientProvider>
  );
}

export default App;
