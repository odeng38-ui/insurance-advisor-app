import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export interface AgeRisk {
  disease: str;
  risk_level: '보통' | '주의' | '심각';
  description: str;
}

export interface MajorDiseaseData {
  cancer_incidence: number;
  stroke_count: number;
  heart_count: number;
  // ── 정밀 비용 데이터 추가 ──
  cancer_treatment_cost: number;
  stroke_treatment_cost: number;
  heart_treatment_cost: number;
  non_covered_cost_avg: number;
  // ── 고가 특수 치료비 추가 ──
  proton_therapy_cost: number;
  robotic_surgery_cost: number;
  stent_procedure_cost: number;
  // ── 개인화 데이터 ──
  occupation_risk_factor: number;
  age_group_risks: AgeRisk[];
  // ────────────────────────
  estimated_critical_cost: number;
  age: number;
  gender: string;
}

export const useMajorDisease = (age: number, gender: 'M' | 'F', occupation: string = 'OFFICE') => {
  return useQuery<MajorDiseaseData>({
    queryKey: ['majorDisease', age, gender, occupation],
    queryFn: async () => {
      const { data } = await axios.get(`${API_BASE_URL}/api/major-disease`, {
        params: { age, gender, occupation },
      });
      return data;
    },
    staleTime: 1000 * 60 * 60 * 24, // 24시간 캐시
  });
};
