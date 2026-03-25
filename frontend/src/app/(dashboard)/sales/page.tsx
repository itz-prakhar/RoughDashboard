"use client";

import useSWR from 'swr';
import { fetcher } from '@/lib/api';
import RevenueChart from "@/components/dashboard/RevenueChart";
import MetricCard from "@/components/dashboard/MetricCard";
import { DollarSign, TrendingUp, TrendingDown, BarChart3 } from "lucide-react";

export default function SalesPage() {
  const { data: metrics, isLoading } = useSWR('/dashboard/metrics', fetcher, { refreshInterval: 10000 });
  const { data: trends } = useSWR('/sales/trends', fetcher, { refreshInterval: 10000 });

  // Calculate some stats from trends
  const totalTrendRevenue = trends?.reduce((sum: number, t: any) => sum + t.revenue, 0) || 0;
  const totalTrendOrders = trends?.reduce((sum: number, t: any) => sum + t.orders, 0) || 0;
  const avgDaily = trends?.length ? (totalTrendRevenue / trends.length).toFixed(2) : "0";

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-wide">Sales Analytics</h1>
          <p className="text-gray-400 text-sm mt-1">Revenue trends and sales performance</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard title="Total Sales" value={isLoading ? "..." : `$${metrics?.total_revenue?.toLocaleString(undefined, {minimumFractionDigits: 2}) || "0"}`} icon={DollarSign} />
        <MetricCard title="Total Orders" value={isLoading ? "..." : metrics?.total_orders?.toLocaleString() || "0"} icon={BarChart3} />
        <MetricCard title="Avg Daily Revenue" value={`$${Number(avgDaily).toLocaleString()}`} icon={TrendingUp} />
        <MetricCard title="Revenue Growth" value={isLoading ? "..." : `+${metrics?.revenue_growth || 0}%`} icon={TrendingDown} trend={metrics?.revenue_growth} />
      </div>

      <RevenueChart />

      {/* Daily breakdown table */}
      <div className="bg-card border border-border rounded-xl p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Daily Breakdown (Last 30 Days)</h3>
        <div className="border border-border rounded-lg overflow-x-auto max-h-[400px] overflow-y-auto">
          <table className="w-full text-left">
            <thead className="bg-white/5 border-b border-border sticky top-0">
              <tr>
                <th className="px-4 py-3 text-sm font-medium text-gray-300">Date</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-300 text-right">Revenue</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-300 text-right">Orders</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-300 text-right">Avg Order</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50 text-sm">
              {trends?.slice(-30).reverse().map((t: any, i: number) => (
                <tr key={i} className="hover:bg-white/5 transition-colors">
                  <td className="px-4 py-3 text-white">{new Date(t.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                  <td className="px-4 py-3 text-right text-emerald-400 font-medium">${t.revenue.toFixed(2)}</td>
                  <td className="px-4 py-3 text-right text-gray-300">{t.orders}</td>
                  <td className="px-4 py-3 text-right text-gray-400">${t.orders > 0 ? (t.revenue / t.orders).toFixed(2) : '0.00'}</td>
                </tr>
              )) || <tr><td colSpan={4} className="px-4 py-6 text-center text-gray-400">Loading...</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
