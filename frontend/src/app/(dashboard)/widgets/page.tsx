"use client";

import useSWR from 'swr';
import { fetcher } from '@/lib/api';
import { Package, DollarSign, ShoppingCart, TrendingUp, BarChart3, PieChart } from "lucide-react";

export default function WidgetsPage() {
  const { data: metrics, isLoading } = useSWR('/dashboard/metrics', fetcher, { refreshInterval: 10000 });
  const { data: categories } = useSWR('/sales/categories', fetcher, { refreshInterval: 10000 });

  const widgets = [
    { title: "Total Orders", value: metrics?.total_orders?.toLocaleString() || "0", icon: ShoppingCart, color: "from-pink-500 to-rose-600" },
    { title: "Revenue", value: `$${metrics?.total_revenue?.toLocaleString(undefined, {minimumFractionDigits: 2}) || "0"}`, icon: DollarSign, color: "from-purple-500 to-indigo-600" },
    { title: "AOV", value: `$${metrics?.average_order_value?.toFixed(2) || "0"}`, icon: TrendingUp, color: "from-cyan-500 to-blue-600" },
    { title: "Growth", value: `+${metrics?.revenue_growth || 0}%`, icon: BarChart3, color: "from-emerald-500 to-teal-600" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-wide">Widgets</h1>
        <p className="text-gray-400 text-sm mt-1">Quick glance at all key metrics</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {widgets.map((w, i) => (
          <div key={i} className={`bg-gradient-to-br ${w.color} rounded-xl p-6 text-white shadow-lg`}>
            <div className="flex justify-between items-start mb-4">
              <w.icon size={28} className="opacity-80" />
              <span className="text-xs font-medium bg-white/20 px-2 py-1 rounded-full">Live</span>
            </div>
            <p className="text-3xl font-bold mb-1">{isLoading ? "..." : w.value}</p>
            <p className="text-sm opacity-80">{w.title}</p>
          </div>
        ))}
      </div>

      {/* Category widgets */}
      <h2 className="text-lg font-semibold text-white mt-8">Category Widgets</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories?.map((cat: any, i: number) => {
          const colors = ["border-pink-500/30 bg-pink-500/5", "border-purple-500/30 bg-purple-500/5", "border-cyan-500/30 bg-cyan-500/5", "border-orange-500/30 bg-orange-500/5", "border-emerald-500/30 bg-emerald-500/5"];
          return (
            <div key={cat.category} className={`border rounded-xl p-5 ${colors[i % colors.length]}`}>
              <div className="flex items-center justify-between mb-3">
                <span className="text-white font-medium">{cat.category}</span>
                <Package size={18} className="text-gray-400" />
              </div>
              <p className="text-2xl font-bold text-white">${cat.revenue.toLocaleString(undefined, {minimumFractionDigits: 2})}</p>
              <p className="text-xs text-gray-400 mt-1">Total category revenue</p>
            </div>
          );
        }) || <p className="text-gray-400">Loading...</p>}
      </div>
    </div>
  );
}
