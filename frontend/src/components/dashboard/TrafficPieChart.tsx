"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import useSWR from 'swr';
import { fetcher } from '@/lib/api';

const COLORS = ['#e83e8c', '#6f42c1', '#00d2ff', '#fd7e14', '#20c997'];

export default function TrafficPieChart() {
  const { data, error, isLoading } = useSWR('/sales/categories', fetcher, {
    refreshInterval: 10000 // 10s auto-polling
  });

  if (isLoading) return <div className="h-[300px] flex items-center justify-center text-gray-400">Loading chart...</div>;
  if (error) return <div className="h-[300px] flex items-center justify-center text-red-400">Failed to load data</div>;
  if (!data || data.length === 0) return <div className="h-[300px] flex items-center justify-center text-gray-400">No data available</div>;

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={5}
            dataKey="revenue"
            nameKey="category"
            stroke="none"
          >
            {data.map((entry: any, index: number) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip 
            contentStyle={{ backgroundColor: '#1f163b', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }}
            itemStyle={{ color: '#fff' }}
            formatter={(value: any) => `$${Number(value).toFixed(2)}`}
          />
          <Legend 
            verticalAlign="bottom" 
            height={36} 
            iconType="circle"
            wrapperStyle={{ fontSize: '12px', color: '#9ca3af' }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
