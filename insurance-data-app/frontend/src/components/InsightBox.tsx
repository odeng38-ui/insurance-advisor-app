import React from 'react';

interface Props {
  analysisResult: {
    required_amount: number;
    current_coverage_sum: number;
    deficit: number;
  } | null;
  majorDiseaseData?: {
    estimated_critical_cost: number;
    cancer_treatment_cost: number;
    stroke_treatment_cost: number;
    heart_treatment_cost: number;
    non_covered_cost_avg: number;
    proton_therapy_cost: number;
    robotic_surgery_cost: number;
    stent_procedure_cost: number;
  };
}

const InsightBox: React.FC<Props> = ({ analysisResult, majorDiseaseData }) => {
  const isDeficit = analysisResult && analysisResult.deficit > 0;

  const formatUnit = (num: number) => {
    if (num >= 100000000) {
      return (num / 100000000).toFixed(1) + '억';
    }
    if (num >= 10000) {
      return (num / 10000).toLocaleString() + '만';
    }
    return num.toLocaleString();
  };

  if (!analysisResult) {
    return (
      <div className="flex flex-col items-center justify-center p-12 bg-surface-container-low rounded-xl text-center border-2 border-dashed border-outline/20">
        <span className="material-symbols-outlined text-outline/40 text-6xl mb-4">analytics</span>
        <h4 className="text-xl font-headline font-bold text-secondary">분석 대기 중</h4>
        <p className="text-sm text-outline mt-2 max-w-xs">
          가입하신 보험의 세부 보장 금액을 입력하고 <br />
          프리미엄 보장 공백 분석을 시작해 보세요.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 분석 결과 상단 배너 */}
      <div className={`p-6 rounded-xl border-l-8 shadow-sm ${isDeficit ? 'bg-error-container border-error text-error' : 'bg-primary-container border-primary text-primary'}`}>
        <div className="flex items-center gap-4">
          <span className="material-symbols-outlined text-4xl">
            {isDeficit ? 'warning' : 'verified'}
          </span>
          <div>
            <h4 className="text-xl font-headline font-black tracking-tight">
              {isDeficit ? '심각한 보장 공백이 발견되었습니다' : '완벽한 보장 구조를 구축하셨습니다'}
            </h4>
            <p className="text-sm font-medium leading-relaxed opacity-90 mt-1">
              통계 기반 최소 필요 보장액 <span className="font-extrabold underline">{formatUnit(analysisResult.required_amount)}원</span> 대비, 9개 항목 총합 보장 수준을 평가한 결과입니다.
            </p>
          </div>
        </div>
      </div>

      {/* 분석 결과 상세 */}
      <div className="bg-surface-container-lowest p-8 rounded-xl shadow-lg border border-surface-container-highest">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
          <div className="space-y-2">
            <span className="text-[10px] font-bold text-secondary uppercase tracking-[0.1em]">최소 필요 목표치</span>
            <div className="text-2xl font-headline font-extrabold text-on-surface">
              {formatUnit(analysisResult.required_amount)}
            </div>
          </div>
          <div className="space-y-2 border-x border-outline-variant/30">
            <span className="text-[10px] font-bold text-secondary uppercase tracking-[0.1em]">현재 가입 총액</span>
            <div className="text-2xl font-headline font-extrabold text-on-surface">
              {formatUnit(analysisResult.current_coverage_sum)}
            </div>
          </div>
          <div className="space-y-2">
            <span className="text-[10px] font-bold text-error uppercase tracking-[0.1em]">예상 부족액</span>
            <div className={`text-2xl font-headline font-extrabold ${isDeficit ? 'text-error animate-pulse' : 'text-primary'}`}>
              {isDeficit ? `- ${formatUnit(analysisResult.deficit)}` : '충분 (0)'}
            </div>
          </div>
        </div>

        <div className="mt-8 p-5 bg-surface-container-low rounded-lg">
          <p className="text-on-surface font-medium leading-relaxed text-sm">
            <span className="material-symbols-outlined align-middle mr-1 text-primary">format_quote</span>
            대한민국 최신 의료 통계를 기반으로 분석한 결과, 
            {isDeficit ? (
              <>
                암/뇌/심 중증 질환 발생 시 최소 <span className="text-error font-bold underline">{formatUnit(analysisResult.deficit)}원</span>의 
                추가적인 실손 의료비 및 생활 자금 부족이 예상됩니다. 
                특히 <strong>비급여 항암제</strong>와 <strong>로봇 수술</strong> 등의 고액 치료를 고려할 때 준비가 매우 시급한 상태입니다.
              </>
            ) : (
              <>
                현재 가입하신 보험은 통계적 리스크를 충분히 방어할 수 있는 견고한 수준입니다. 
                다만, 자산의 성장 속도에 맞춰 <strong>상속 및 증여세 재원 마련</strong> 관점에서의 추가 검토를 제안드립니다.
              </>
            )}
            <span className="material-symbols-outlined align-middle ml-1 text-primary">format_quote</span>
          </p>
        </div>
      </div>

      {/* 액션 버튼 */}
      {isDeficit && (
        <button className="w-full bg-error text-on-error py-4 rounded-xl font-bold hover:scale-[1.02] shadow-xl transition-all flex items-center justify-center gap-2">
          부족한 {formatUnit(analysisResult.deficit)}원 긴급 보완 설계 받기
          <span className="material-symbols-outlined">auto_fix_high</span>
        </button>
      )}

      {majorDiseaseData && (
        <div className="text-[10px] text-outline italic text-center">
          * 위 분석은 고액 자산가 평균 예상 비급여 지출액({formatUnit(majorDiseaseData.estimated_critical_cost)}원)을 변수로 포함하였습니다.
        </div>
      )}
    </div>
  );
};

export default InsightBox;
