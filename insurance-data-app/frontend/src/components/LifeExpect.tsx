import React, { useState } from 'react';
import { useLifeTable } from '../hooks/useLifeTable';

interface Props {
  onProfileChange?: (age: number, gender: 'M' | 'F') => void;
}

const LifeExpect: React.FC<Props> = ({ onProfileChange }) => {
  const [age, setAge] = useState(40);
  const [gender, setGender] = useState<'M' | 'F'>('M');
  const { data, isLoading, isError } = useLifeTable(age, gender);

  const handleAgeChange = (v: number) => {
    setAge(v);
    onProfileChange?.(v, gender);
  };

  const handleGenderChange = (g: 'M' | 'F') => {
    setGender(g);
    onProfileChange?.(age, g);
  };


  return (
    <div className="space-y-6">
      {/* 입력 폼 */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-secondary uppercase tracking-wider mb-2">나이</label>
          <input
            type="number"
            value={age}
            onChange={(e) => handleAgeChange(Number(e.target.value))}
            className="w-full bg-surface-container-low border-none rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary/20 transition-all font-body text-lg outline-none"
            placeholder="예: 35"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-secondary uppercase tracking-wider mb-2">성별</label>
          <div className="flex p-1 bg-surface-container-low rounded-xl">
            <button
              onClick={() => handleGenderChange('M')}
              className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-colors ${gender === 'M' ? 'bg-surface-container-lowest text-primary shadow-sm' : 'text-secondary hover:text-primary'}`}
            >남성</button>
            <button
              onClick={() => handleGenderChange('F')}
              className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-colors ${gender === 'F' ? 'bg-surface-container-lowest text-primary shadow-sm' : 'text-secondary hover:text-primary'}`}
            >여성</button>
          </div>
        </div>
      </div>

      {/* 결과 표시 */}
      {isLoading ? (
        <div className="space-y-3 animate-pulse">
          <div className="h-4 bg-surface-container-high rounded w-1/3"></div>
          <div className="h-16 bg-surface-container rounded-xl"></div>
          <div className="h-2 bg-surface-container rounded w-full"></div>
        </div>
      ) : isError ? (
        <div className="p-4 bg-error-container text-error rounded-xl text-sm font-medium">
          백엔드 서버에 연결할 수 없습니다. 서버 상태를 확인해주세요.
        </div>
      ) : data && (
        <div className="space-y-6">
          {data.is_mock && (
            <div className="px-4 py-2 bg-secondary/10 text-secondary rounded-lg text-[10px] font-bold uppercase tracking-widest flex items-center gap-2">
              <span className="material-symbols-outlined text-sm">database_off</span>
              통계 서버 연결 불가: 임시 데이터를 표시합니다
            </div>
          )}
          {/* 기대여명 메인 수치 */}
          <div className="flex items-center gap-4 p-6 bg-surface-container-low rounded-xl">
            <div className="w-12 h-12 rounded-lg bg-tertiary/10 flex items-center justify-center">
              <span className="material-symbols-outlined text-tertiary">watch_later</span>
            </div>
            <div>
              <p className="text-xs font-bold text-secondary uppercase tracking-widest">예상 잔여 수명</p>
              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-headline font-extrabold text-primary tracking-tight tabular-nums">
                  {data.life_expectancy}
                </span>
                <span className="text-lg font-semibold text-secondary">년</span>
              </div>
            </div>
          </div>

          {/* 10년 내 사망 확률 */}
          <div>
            <div className="flex justify-between items-center mb-3">
              <p className="text-xs font-bold text-secondary uppercase tracking-widest">10년 내 사망 확률</p>
              <span className="text-xl font-headline font-extrabold text-primary tabular-nums">{data.death_prob_10y}%</span>
            </div>
            <div className="h-2 w-full bg-surface-container-high rounded-full overflow-hidden">
              <div
                className="h-full bg-tertiary rounded-full transition-all duration-1000 ease-out"
                style={{ width: `${Math.min(data.death_prob_10y * 3, 100)}%` }}
              ></div>
            </div>
          </div>

          <p className="text-[10px] text-outline text-right uppercase tracking-widest">
            * 통계청 간이생명표 기준 (2023년)
          </p>
        </div>
      )}
    </div>
  );
};

export default LifeExpect;
