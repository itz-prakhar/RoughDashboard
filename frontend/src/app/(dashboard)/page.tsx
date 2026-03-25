"use client";

import { useState } from "react";
import useSWR from 'swr';
import { fetcher } from '@/lib/api';
import MetricCard from "@/components/dashboard/MetricCard";
import RevenueChart from "@/components/dashboard/RevenueChart";
import TrafficPieChart from "@/components/dashboard/TrafficPieChart";
import { ShoppingCart, DollarSign, Users, Activity, Filter, X, SlidersHorizontal } from "lucide-react";

const CATEGORIES = ['All', 'Electronics', 'Clothing', 'Furniture', 'Software', 'Accessories'];
const STATUSES = ['All', 'Completed', 'In Progress', 'Cancelled'];

export default function Dashboard() {
  const [showFilters, setShowFilters] = useState(false);
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const filterParams = new URLSearchParams();
  if (category !== 'All') filterParams.set('category', category);
  if (status !== 'All') filterParams.set('status', status);
  if (dateFrom) filterParams.set('date_from', dateFrom);
  if (dateTo) filterParams.set('date_to', dateTo);
  const qs = filterParams.toString();

  const { data: metrics, isLoading: loadingMetrics } = useSWR(`/dashboard/metrics${qs ? '?' + qs : ''}`, fetcher, { refreshInterval: 10000 });
  const { data: ordersData, isLoading: loadingOrders } = useSWR(`/orders?page=1&per_page=5${qs ? '&' + qs : ''}`, fetcher, { refreshInterval: 10000 });

  const activeFilterCount = [category !== 'All', status !== 'All', !!dateFrom, !!dateTo].filter(Boolean).length;

  const clearFilters = () => {
    setCategory("All");
    setStatus("All");
    setDateFrom("");
    setDateTo("");
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-white tracking-wide">Dashboard</h1>
        <div className="flex gap-2">
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors border ${
              showFilters || activeFilterCount > 0
                ? 'bg-primary/20 border-primary text-white' 
                : 'bg-white/5 hover:bg-white/10 text-white border-border'
            }`}
          >
            <SlidersHorizontal size={16} />
            Filter
            {activeFilterCount > 0 && (
              <span className="ml-1 w-5 h-5 rounded-full bg-primary text-white text-xs flex items-center justify-center">{activeFilterCount}</span>
            )}
          </button>
          <button 
            onClick={() => window.open(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'}/export/csv`, '_blank')}
            className="px-4 py-2 bg-gradient-to-r from-primary to-secondary text-white rounded-md text-sm font-medium shadow-lg hover:opacity-90 transition-opacity"
          >
            Export Report
          </button>
        </div>
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <div className="bg-card border border-border rounded-xl p-5 animate-in slide-in-from-top-2">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Filter size={16} /> Filters
            </h3>
            {activeFilterCount > 0 && (
              <button onClick={clearFilters} className="text-xs text-gray-400 hover:text-white flex items-center gap-1 transition-colors">
                <X size={14} /> Clear all
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">Category</label>
              <select value={category} onChange={e => setCategory(e.target.value)} className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-primary transition-colors">
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">Status</label>
              <select value={status} onChange={e => setStatus(e.target.value)} className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-primary transition-colors">
                {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">Date From</label>
              <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-primary transition-colors" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">Date To</label>
              <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-primary transition-colors" />
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard 
          title="Total Orders" 
          value={loadingMetrics ? "..." : metrics?.total_orders.toLocaleString() || "0"} 
          icon={ShoppingCart} 
        />
        <MetricCard 
          title="Total Revenue" 
          value={loadingMetrics ? "..." : `$${metrics?.total_revenue.toLocaleString(undefined, {minimumFractionDigits: 2}) || "0.00"}`} 
          icon={DollarSign} 
        />
        <MetricCard 
          title="AOV" 
          value={loadingMetrics ? "..." : `$${metrics?.average_order_value.toLocaleString(undefined, {minimumFractionDigits: 2}) || "0.00"}`} 
          icon={Activity} 
        />
        <MetricCard 
          title="Revenue Growth" 
          value={loadingMetrics ? "..." : `+${metrics?.revenue_growth}%`} 
          icon={Users} 
          trend={metrics?.revenue_growth} 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RevenueChart />
        </div>
        <div className="bg-card border border-border rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-6">Traffic Sources</h3>
          <TrafficPieChart />
        </div>
      </div>
      
      {/* Recent Orders Table */}
      <div className="bg-card border border-border rounded-xl p-6 overflow-hidden">
        <h3 className="text-lg font-semibold text-white mb-4">Recent Orders</h3>
        <p className="text-gray-400 text-sm">A brief summary of your 5 most recent orders.</p>
        <div className="mt-4 border border-border rounded-lg overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-white/5 border-b border-border">
              <tr>
                <th className="px-4 py-3 text-sm font-medium text-gray-300">Order ID</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-300">Product</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-300">Customer</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-300">Status</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-300 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50 text-sm">
              {loadingOrders ? (
                <tr><td colSpan={5} className="px-4 py-6 text-center text-gray-400">Loading orders...</td></tr>
              ) : ordersData?.data?.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-6 text-center text-gray-400">No orders match the current filters.</td></tr>
              ) : ordersData?.data.map((order: any) => (
                <tr key={order.id} className="hover:bg-white/5 transition-colors">
                  <td className="px-4 py-3 text-accent font-medium">#ORD-{order.id.toString().padStart(5, '0')}</td>
                  <td className="px-4 py-3 text-white">{order.product_name}</td>
                  <td className="px-4 py-3 text-gray-300">{order.customer_name}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                      order.status === 'Completed' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                      order.status === 'In Progress' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' :
                      'bg-red-500/10 text-red-400 border-red-500/20'
                    }`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-white">${order.amount.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

