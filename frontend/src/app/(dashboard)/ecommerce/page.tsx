"use client";

import useSWR from 'swr';
import { fetcher } from '@/lib/api';
import MetricCard from "@/components/dashboard/MetricCard";
import TrafficPieChart from "@/components/dashboard/TrafficPieChart";
import { ShoppingBag, DollarSign, TrendingUp, Package, ArrowUpRight, ArrowDownRight } from "lucide-react";

export default function EcommercePage() {
  const { data: metrics, isLoading } = useSWR('/dashboard/metrics', fetcher, { refreshInterval: 10000 });
  const { data: categories } = useSWR('/sales/categories', fetcher, { refreshInterval: 10000 });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-wide">eCommerce</h1>
          <p className="text-gray-400 text-sm mt-1">Store performance overview</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Products Sold"
          value={isLoading ? "..." : metrics?.total_orders?.toLocaleString() || "0"}
          icon={Package}
        />
        <MetricCard
          title="Total Revenue"
          value={isLoading ? "..." : `$${metrics?.total_revenue?.toLocaleString(undefined, {minimumFractionDigits: 2}) || "0"}`}
          icon={DollarSign}
        />
        <MetricCard
          title="Avg. Order Value"
          value={isLoading ? "..." : `$${metrics?.average_order_value?.toFixed(2) || "0"}`}
          icon={TrendingUp}
        />
        <MetricCard
          title="Growth Rate"
          value={isLoading ? "..." : `+${metrics?.revenue_growth || 0}%`}
          icon={ShoppingBag}
          trend={metrics?.revenue_growth}
        />
      </div>

      {/* Category Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card border border-border rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-6">Revenue by Category</h3>
          <TrafficPieChart />
        </div>

        <div className="bg-card border border-border rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-6">Top Categories</h3>
          <div className="space-y-4">
            {categories?.map((cat: any, idx: number) => {
              const colors = ['bg-pink-500', 'bg-purple-500', 'bg-cyan-500', 'bg-orange-500', 'bg-emerald-500'];
              const totalRevenue = categories.reduce((sum: number, c: any) => sum + c.revenue, 0);
              const pct = totalRevenue > 0 ? ((cat.revenue / totalRevenue) * 100).toFixed(1) : 0;
              return (
                <div key={cat.category} className="flex items-center gap-4">
                  <div className={`w-3 h-3 rounded-full ${colors[idx % colors.length]}`} />
                  <div className="flex-1">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm text-white font-medium">{cat.category}</span>
                      <span className="text-sm text-gray-400">${cat.revenue.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                    </div>
                    <div className="w-full bg-white/5 rounded-full h-1.5">
                      <div className={`${colors[idx % colors.length]} h-1.5 rounded-full transition-all duration-500`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                  <span className="text-xs text-gray-400 w-12 text-right">{pct}%</span>
                </div>
              );
            }) || <p className="text-gray-400 text-sm">Loading categories...</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
