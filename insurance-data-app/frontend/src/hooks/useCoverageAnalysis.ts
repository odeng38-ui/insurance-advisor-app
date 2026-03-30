import { useMutation } from '@tanstack/react-query';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

/** 고객 현재 보험 가입 금액 9개 항목 (단위: 원) */
export interface CoverageInput {
  age: number;
  gender: 'M' | 'F';
  // ── 진단비
  diag_cancer_general: number;       // 1. 암 진단비 (일반암)
  diag_cancer_high: number;          // 2. 고액암 진단비
  diag_cancer_similar: number;       // 3. 유사암 진단비
  diag_cancer_metastatic: number;    // 4. 전이암 진단비
  diag_neuro_vascular: number;       // 5. 뇌혈관질환 진단비
  diag_cardio_ischemic: number;      // 6. 허혈성 심장질환 진단비
  // ── 치료비
  cov_treatment_major: number;       // 7. 주요 치료비 (암·뇌·심 통합)
  cov_treatment_non_covered: number; // 8. 비급여 치료비 (암·뇌·심 통합)
  cov_treatment_covered: number;     // 9. 급여 치료비 본인 부담금
}

export interface CoverageAnalysisResult {
  required_amount: number;
  current_coverage_sum: number;
  deficit: number;
}

export const useCoverageAnalysis = () => {
  return useMutation<CoverageAnalysisResult, Error, CoverageInput>({
    mutationFn: async (input: CoverageInput) => {
      const { data } = await axios.post(
        `${API_BASE_URL}/api/coverage-analysis`,
        input,
      );
      return data;
    },
  });
};
