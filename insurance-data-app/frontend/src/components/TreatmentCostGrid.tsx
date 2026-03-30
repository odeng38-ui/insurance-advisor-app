import React from 'react';
import type { MajorDiseaseData } from '../hooks/useMajorDisease';

interface Props {
  data?: MajorDiseaseData;
  isLoading?: boolean;
}

const TreatmentCostGrid: React.FC<Props> = ({ data, isLoading }) => {
  const formatUnit = (num: number = 0) => {
    if (num >= 100000000) return (num / 100000000).toFixed(1) + '억';
    if (num >= 10000) return (num / 10000).toLocaleString() + '만';
    return num.toLocaleString();
  };

  if (isLoading || !data) {
    return (
      <div className="md:col-span-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-44 bg-surface-container-low animate-pulse rounded-2xl"></div>
        ))}
      </div>
    );
  }

  const items = [
    {
      title: '암 집중 케어 비용',
      value: data.cancer_treatment_cost,
      breakdown: [
        { label: '표적항암제', price: '연간 약 3천~5천만' },
        { label: '중입자/양성자', price: `회당 ${formatUnit(data.proton_therapy_cost)}원` },
      ],
      icon: 'clinical_notes',
      color: 'text-error',
      bg: 'bg-error/5',
      note: '전이암/재발암 대비 핵심 비용',
    },
    {
      title: '뇌혈관 정밀 수술',
      value: data.stroke_treatment_cost,
      breakdown: [
        { label: '미세혈관 감압술', price: '평균 1천만 이상' },
        { label: '로봇 정밀 수술', price: `${formatUnit(data.robotic_surgery_cost)}원` },
      ],
      icon: 'neurology',
      color: 'text-primary',
      bg: 'bg-primary/5',
      note: '수술 후 장기 재활 비용 별도',
    },
    {
      title: '심혈관 연계 시술',
      value: data.heart_treatment_cost,
      breakdown: [
        { label: '관상동맥 스텐트', price: `${formatUnit(data.stent_procedure_cost)}원` },
        { label: '심장 판막 치환', price: '평균 2천만~3천만' },
      ],
      icon: 'cardiology',
      color: 'text-tertiary',
      bg: 'bg-tertiary/5',
      note: '응급 시술 및 중환자실 비용 포함',
    },
    {
      title: '필수 비급여 지출',
      value: data.non_covered_cost_avg,
      breakdown: [
        { label: 'MRI/초음파', price: '항목당 50~100만' },
        { label: '선택 진료비', price: '병실 차액 40만/일' },
      ],
      icon: 'payments',
      color: 'text-secondary',
      bg: 'bg-secondary/5',
      note: '실손 의료비 보상 한도 초과분',
    },
  ];

  return (
    <div className="md:col-span-12 space-y-4 mb-12">
      <div className="flex items-center gap-2 mb-4">
        <span className="w-1.5 h-1.5 rounded-full bg-error animate-pulse"></span>
        <h4 className="text-[11px] font-headline font-black text-secondary uppercase tracking-[0.2em]">
          Strategic Treatment Cost Analysis
        </h4>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {items.map((item, idx) => (
          <div key={idx} className={`${item.bg} border border-surface-container-highest p-6 rounded-3xl transition-all hover:shadow-xl hover:bg-white`}>
            <div className="flex items-center justify-between mb-4">
              <span className={`material-symbols-outlined ${item.color} text-3xl`}>{item.icon}</span>
              <div className="text-right">
                <span className="block text-[8px] font-bold text-outline-variant uppercase tracking-widest">Estimated Value</span>
                <span className="text-lg font-headline font-black text-on-surface">
                  {formatUnit(item.value)}
                </span>
              </div>
            </div>
            
            <h5 className="text-sm font-headline font-bold text-primary mb-3">{item.title}</h5>
            
            <div className="space-y-2 mb-4 border-t border-surface-container-highest pt-3">
              {item.breakdown.map((b, i) => (
                <div key={i} className="flex justify-between items-center">
                  <span className="text-[10px] font-bold text-secondary">{b.label}</span>
                  <span className="text-[10px] font-code font-medium text-tertiary">{b.price}</span>
                </div>
              ))}
            </div>
            
            <div className="bg-surface-container-lowest/50 p-2 rounded-lg border border-outline/5">
              <p className="text-[9px] font-medium text-outline italic text-center leading-tight">
                "{item.note}"
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-primary/5 p-4 rounded-xl border border-primary/20 flex items-center gap-3">
        <span className="material-symbols-outlined text-primary text-sm">info</span>
        <p className="text-[10px] text-primary font-medium leading-relaxed">
          <strong>프리미엄 컨설팅 노트:</strong> 위 비용은 2024년 1분기 기준 수도권 상위 5대 대학병원(Big 5)의 비급여 고지 자료를 산술 평균한 수치입니다. 
          실제 환자의 병기(Stage)와 개인별 영양 상태, 면역 항암제 반응도에 따라 최대 2.5배까지 증액될 수 있음을 유의하십시오.
        </p>
      </div>
    </div>
  );
};

export default TreatmentCostGrid;
