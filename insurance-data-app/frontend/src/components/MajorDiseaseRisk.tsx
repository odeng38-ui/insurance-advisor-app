import React from 'react';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer, Tooltip,
} from 'recharts';
import { useMajorDisease } from '../hooks/useMajorDisease';

interface Props {
  age: number;
  gender: 'M' | 'F';
}

const MajorDiseaseRisk: React.FC<Props> = ({ age, gender }) => {
  const { data, isLoading, isError } = useMajorDisease(age, gender);

  // 레이더 차트용 정규화 (최대값 대비 %)
  const radarData = data
    ? [
        {
          subject: '암 발생률',
          value: Math.min((data.cancer_incidence / 700) * 100, 100),
          fullMark: 100,
        },
        {
          subject: '뇌혈관 질환',
          value: Math.min((data.stroke_count / 500000) * 100, 100),
          fullMark: 100,
        },
        {
          subject: '심장 질환',
          value: Math.min((data.heart_count / 350000) * 100, 100),
          fullMark: 100,
        },
      ]
    : [];

  const costInWan = data ? Math.round(data.estimated_critical_cost / 10000) : 0;

  if (isLoading) return (
    <div className="md:col-span-12 bg-surface-container-lowest rounded-xl p-8 shadow-sm animate-pulse">
      <div className="h-6 bg-surface-container rounded w-1/3 mb-8"></div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="h-64 bg-surface-container rounded-xl"></div>
        <div className="space-y-4">
          <div className="h-24 bg-surface-container rounded-xl"></div>
          <div className="h-24 bg-surface-container rounded-xl"></div>
        </div>
      </div>
    </div>
  );

  if (isError || !data) return null;

  return (
    <div className="md:col-span-12 bg-surface-container-lowest rounded-xl p-8 shadow-sm">
      {/* 섹션 헤더 */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-error/10 flex items-center justify-center">
            <span className="material-symbols-outlined text-error" style={{ fontSize: '20px' }}>monitor_heart</span>
          </div>
          <div>
            <p className="text-tertiary font-semibold tracking-widest text-[10px] uppercase">건강보험심사평가원 · 국립암정보센터 2023</p>
            <h3 className="text-lg font-headline font-bold text-primary">3대 질환 심화 리스크 분석</h3>
          </div>
        </div>
        <span className="text-[10px] font-black text-secondary opacity-40 tracking-widest uppercase">
          {age}세 {gender === 'M' ? '남성' : '여성'} 기준
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* 레이더 차트 */}
        <div>
          <p className="text-xs font-bold text-secondary mb-4 uppercase tracking-widest">위험도 상대 비교 지수</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData} margin={{ top: 10, right: 30, bottom: 10, left: 30 }}>
                <PolarGrid stroke="#e0e3e5" />
                <PolarAngleAxis
                  dataKey="subject"
                  tick={{ fill: '#44474e', fontSize: 11, fontWeight: 700 }}
                />
                <PolarRadiusAxis angle={90} domain={[0, 100]} hide />
                <Radar
                  name="리스크 지수"
                  dataKey="value"
                  stroke="#000920"
                  fill="#000920"
                  fillOpacity={0.15}
                  strokeWidth={2}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: 'none',
                    boxShadow: '0 4px 20px rgba(0,9,32,0.1)',
                    fontSize: '11px',
                    fontWeight: 700,
                  }}
                  formatter={(v) => [`${Number(v).toFixed(1)}점 / 100점`, '위험 지수']}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 우측: 세부 수치 + 비용 강조 */}
        <div className="space-y-4 flex flex-col justify-center">
          {/* 세부 통계 3항목 */}
          {[
            {
              label: '암 발생률 (인구 10만명당)',
              value: `${data.cancer_incidence.toFixed(1)}명`,
              icon: 'coronavirus',
              color: 'text-error',
              bg: 'bg-error-container',
            },
            {
              label: '뇌혈관 질환 연간 진료 건수',
              value: `${data.stroke_count.toLocaleString()}건`,
              icon: 'psychiatry',
              color: 'text-primary',
              bg: 'bg-primary-fixed',
            },
            {
              label: '허혈성 심장 질환 연간 진료 건수',
              value: `${data.heart_count.toLocaleString()}건`,
              icon: 'cardiology',
              color: 'text-tertiary',
              bg: 'bg-tertiary-fixed',
            },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-4 p-4 bg-surface-container-low rounded-xl">
              <div className={`w-10 h-10 rounded-lg ${item.bg} flex items-center justify-center flex-shrink-0`}>
                <span className={`material-symbols-outlined ${item.color}`} style={{ fontSize: '20px' }}>{item.icon}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[10px] font-bold text-secondary uppercase tracking-wider">{item.label}</p>
                <p className={`text-xl font-headline font-extrabold ${item.color} tabular-nums`}>{item.value}</p>
              </div>
            </div>
          ))}

          {/* 예상 비급여 비용 강조 박스 */}
          <div className="p-6 bg-primary rounded-xl text-on-primary relative overflow-hidden mt-2">
            <div className="absolute top-0 right-0 w-20 h-20 bg-primary-container rounded-full -mr-10 -mt-10 opacity-40"></div>
            <p className="text-[10px] font-bold text-tertiary-fixed-dim uppercase tracking-widest mb-2">
              3대 질환 발병 시 예상 비급여 지출
            </p>
            <div className="flex items-baseline gap-2 mb-2 relative z-10">
              <span className="text-4xl font-headline font-extrabold tabular-nums text-on-primary">
                {costInWan.toLocaleString()}
              </span>
              <span className="text-lg font-bold text-on-primary-container">만원</span>
            </div>
            <p className="text-xs text-on-primary-container leading-relaxed relative z-10">
              표적항암제·뇌수술·스텐트 시술 등 비급여 항목 기준 평균 추정치입니다.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MajorDiseaseRisk;
