import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { useDiseases } from '../hooks/useStatistics';

const COLORS = ['#000920', '#374668', '#4f5e81', '#735c00', '#cca730'];

const DiseaseTop: React.FC = () => {
  const { data, isLoading, isError } = useDiseases();

  if (isLoading) return (
    <div className="flex justify-center animate-pulse">
      <div className="w-44 h-44 rounded-full bg-surface-container"></div>
    </div>
  );

  if (isError) return (
    <div className="h-64 flex items-center justify-center text-xs text-secondary italic">데이터를 불러올 수 없습니다.</div>
  );

  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="45%"
            innerRadius={58}
            outerRadius={85}
            paddingAngle={6}
            dataKey="count"
            nameKey="name"
            animationDuration={2000}
            stroke="none"
          >
            {data?.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              borderRadius: '8px',
              border: 'none',
              boxShadow: '0 4px 20px rgba(0,9,32,0.1)',
              fontSize: '11px',
              fontWeight: 700,
            }}
            formatter={(v) => [`${(Number(v) / 10000).toFixed(1)}만 명`, '환자 수']}
          />
          <Legend
            verticalAlign="bottom"
            height={36}
            iconType="circle"
            iconSize={8}
            wrapperStyle={{
              paddingTop: '12px',
              fontSize: '10px',
              fontWeight: 700,
              color: '#545f72',
              letterSpacing: '0.04em',
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default DiseaseTop;
