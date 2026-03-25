"use client";

import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from "recharts";
import useSWR from 'swr';
import { fetcher } from '@/lib/api';

export default function RevenueChart() {
  const { data, error, isLoading } = useSWR('/sales/trends', fetcher, {
    refreshInterval: 10000 // 10s auto-polling
  });

  return (
    <div className="bg-card border border-border rounded-xl p-6 h-[400px]">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-lg font-semibold text-white">Revenue Overview</h3>
          <p className="text-sm text-gray-400">Monthly revenue vs orders</p>
        </div>
      </div>
      
      <div className="h-[300px] w-full">
        {isLoading ? (
          <div className="w-full h-full flex items-center justify-center text-gray-400">Loading chart...</div>
        ) : error ? (
          <div className="w-full h-full flex items-center justify-center text-red-400">Failed to load data</div>
        ) : !data || data.length === 0 ? (
          <div className="w-full h-full flex items-center justify-center text-gray-400">No data available</div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#e83e8c" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#e83e8c" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorOrders" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00d2ff" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#00d2ff" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} dy={10} 
                     tickFormatter={(val) => {
                       // Format YYYY-MM-DD to short month if possible
                       try {
                         const date = new Date(val);
                         return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                       } catch(e) { return val; }
                     }} />
              <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
              <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1f163b', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }}
                itemStyle={{ color: '#fff' }}
                labelFormatter={(label) => `Date: ${label}`}
              />
              <Area yAxisId="left" type="monotone" dataKey="revenue" stroke="#e83e8c" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
              <Area yAxisId="right" type="monotone" dataKey="orders" stroke="#00d2ff" strokeWidth={3} fillOpacity={1} fill="url(#colorOrders)" />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
