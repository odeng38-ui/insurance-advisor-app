import React, { useState } from 'react';
import { useCoverageAnalysis, type CoverageInput } from '../hooks/useCoverageAnalysis';

interface Props {
  age: number;
  gender: 'M' | 'F';
  onResult: (result: any) => void;
}

const InputForm: React.FC<Props> = ({ age, gender, onResult }) => {
  const mutation = useCoverageAnalysis();

  // 9개 항목 상태 관리 (단위: 원)
  const [fields, setFields] = useState({
    diag_cancer_general: 0,
    diag_cancer_high: 0,
    diag_cancer_similar: 0,
    diag_cancer_metastatic: 0,
    diag_neuro_vascular: 0,
    diag_cardio_ischemic: 0,
    cov_treatment_major: 0,
    cov_treatment_non_covered: 0,
    cov_treatment_covered: 0,
  });

  const handleChange = (key: keyof typeof fields, value: string) => {
    const numValue = parseInt(value.replace(/,/g, '')) || 0;
    setFields((prev) => ({ ...prev, [key]: numValue }));
  };

  const formatNumber = (num: number) => {
    return num.toLocaleString();
  };

  const handleSubmit = () => {
    const payload: CoverageInput = {
      age,
      gender,
      ...fields,
    };
    mutation.mutate(payload, {
      onSuccess: (data) => {
        onResult(data);
      },
    });
  };

  const renderInput = (label: string, subLabel: string, key: keyof typeof fields, icon: string) => (
    <div className="bg-surface-container-low p-5 rounded-xl border border-transparent hover:border-primary/20 transition-all flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-surface-container-high flex items-center justify-center text-primary">
          <span className="material-symbols-outlined text-lg">{icon}</span>
        </div>
        <div>
          <h5 className="text-sm font-bold text-on-surface leading-none">{label}</h5>
          <p className="text-[10px] text-secondary mt-1">{subLabel}</p>
        </div>
      </div>
      <div className="relative">
        <input
          type="text"
          value={formatNumber(fields[key])}
          onChange={(e) => handleChange(key, e.target.value)}
          className="w-full bg-surface-container-lowest border-none rounded-lg px-4 py-3 text-right text-lg font-headline font-extrabold text-primary outline-none focus:ring-2 focus:ring-primary/20 transition-all pr-10"
        />
        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-secondary">원</span>
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <h4 className="text-xs font-bold text-primary uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
            <span className="w-4 h-[2px] bg-primary"></span>
            1. 암 진단비 세부 항목
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {renderInput('일반암 진단비', '암 확진 시 지급되는 일시금', 'diag_cancer_general', 'oncology')}
            {renderInput('고액암 진단비', '뼛암, 뇌암, 백혈병 등 고액 치료비 암', 'diag_cancer_high', 'biotech')}
            {renderInput('유사암 진단비', '갑상선암, 제자리암, 경계성종양 등', 'diag_cancer_similar', 'microscope')}
            {renderInput('전이암 진단비', '원발암 이후 전이된 암 보장', 'diag_cancer_metastatic', 'account_tree')}
          </div>
        </div>

        <div className="md:col-span-2 mt-4">
          <h4 className="text-xs font-bold text-primary uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
            <span className="w-4 h-[2px] bg-primary"></span>
            2. 2대 질환 진단비
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {renderInput('뇌혈관질환 진단비', '뇌출혈, 뇌경색 등 전체 뇌혈관 보장', 'diag_neuro_vascular', 'psychology')}
            {renderInput('허혈성 심장질환 진단비', '협심증, 급성심근경색 등 보장', 'diag_cardio_ischemic', 'cardiology')}
          </div>
        </div>

        <div className="md:col-span-2 mt-4">
          <h4 className="text-xs font-bold text-primary uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
            <span className="w-4 h-[2px] bg-primary"></span>
            3. 수술 및 치료 지원금
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {renderInput('주요 치료비', '암/뇌/심 수술 및 집중 치료', 'cov_treatment_major', 'health_and_safety')}
            {renderInput('비급여 치료 지원', '표적항암제 등 비급여 항목 지원', 'cov_treatment_non_covered', 'medical_information')}
            {renderInput('급여 본인부담금', '건강보험 적용 항목 본인 부담금', 'cov_treatment_covered', 'payments')}
          </div>
        </div>
      </div>

      <button
        onClick={handleSubmit}
        disabled={mutation.isPending}
        className="w-full bg-primary text-on-primary py-5 rounded-xl font-headline font-extrabold text-lg shadow-lg hover:bg-primary/90 active:scale-[0.98] transition-all flex items-center justify-center gap-3 disabled:opacity-50"
      >
        {mutation.isPending ? '분석 중...' : '프리미엄 보장 공백 분석 실행'}
        <span className="material-symbols-outlined">analytics</span>
      </button>
    </div>
  );
};

export default InputForm;
