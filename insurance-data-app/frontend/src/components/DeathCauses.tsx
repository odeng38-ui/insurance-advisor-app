import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useDeathCauses } from '../hooks/useStatistics';

const COLORS = ['#ba1a1a', '#c4460e', '#735c00', '#4f5e81', '#545f72'];

const DeathCauses: React.FC = () => {
  const { data, isLoading, isError } = useDeathCauses();

  if (isLoading) return (
    <div className="space-y-3 animate-pulse">
      {[1,2,3,4,5].map(i => (
        <div key={i} className="flex gap-3 items-center">
          <div className="h-3 bg-surface-container rounded w-20"></div>
          <div className="h-7 bg-surface-container rounded flex-1"></div>
        </div>
      ))}
    </div>
  );

  if (isError) return (
    <div className="h-64 flex items-center justify-center text-xs text-secondary italic">데이터를 불러올 수 없습니다.</div>
  );

  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart layout="vertical" data={data} margin={{ top: 0, right: 24, left: 0, bottom: 0 }}>
          <XAxis type="number" hide />
          <YAxis
            type="category"
            dataKey="cause"
            axisLine={false}
            tickLine={false}
            fontSize={11}
            fontWeight={600}
            tick={{ fill: '#44474e' }}
            width={90}
          />
          <Tooltip
            cursor={{ fill: 'rgba(0,9,32,0.04)' }}
            contentStyle={{
              borderRadius: '8px',
              border: 'none',
              boxShadow: '0 4px 20px rgba(0,9,32,0.1)',
              fontSize: '11px',
              fontWeight: 700,
            }}
            formatter={(v) => [`${Number(v)} / 10만명`, '사망률']}
          />
          <Bar dataKey="rate" radius={[0, 4, 4, 0]} barSize={22}>
            {data?.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default DeathCauses;
