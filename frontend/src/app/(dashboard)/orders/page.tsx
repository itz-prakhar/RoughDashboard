"use client";

import { useState } from "react";
import { Search, Filter, Download, Settings, ChevronLeft, ChevronRight } from "lucide-react";
import useSWR from 'swr';
import { fetcher } from '@/lib/api';

export default function OrdersPage() {
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [search, setSearch] = useState("");

  const { data, isLoading, error } = useSWR(
    `/orders?page=${page}&per_page=${perPage}&search=${search}&sort_by=created_at&sort_order=desc`, 
    fetcher, 
    { refreshInterval: 10000, keepPreviousData: true }
  );

  const handleExport = () => {
    window.location.href = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'}/export/csv`;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-white tracking-wide">Orders Summary</h1>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-card border border-border text-white rounded-md text-sm font-medium hover:bg-white/5 transition-colors">
            <Filter size={16} />
            Filter
          </button>
          <button onClick={handleExport} className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-primary to-secondary text-white rounded-md text-sm font-medium shadow-lg hover:opacity-90 transition-opacity">
            <Download size={16} />
            Export CSV
          </button>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl p-6 overflow-hidden">
        <div className="flex justify-between items-center mb-6">
          <div className="relative w-64">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search size={16} className="text-gray-400" />
            </div>
            <input
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="block w-full pl-10 pr-3 py-2 border border-border rounded-md leading-5 bg-background text-gray-300 placeholder-gray-500 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary sm:text-sm transition-all"
              placeholder="Search orders..."
            />
          </div>
          
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <span>Show</span>
            <select 
              value={perPage}
              onChange={(e) => { setPerPage(Number(e.target.value)); setPage(1); }}
              className="bg-background border border-border rounded px-2 py-1 focus:outline-none focus:border-primary text-white"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
            <span>entries</span>
          </div>
        </div>
        
        <div className="border border-border rounded-lg overflow-x-auto min-h-[400px]">
          <table className="w-full text-left">
            <thead className="bg-white/5 border-b border-border">
              <tr>
                <th className="px-6 py-4 text-sm font-medium text-gray-300 cursor-pointer hover:bg-white/5 transition-colors">Order ID</th>
                <th className="px-6 py-4 text-sm font-medium text-gray-300 cursor-pointer hover:bg-white/5 transition-colors">Product Name</th>
                <th className="px-6 py-4 text-sm font-medium text-gray-300 cursor-pointer hover:bg-white/5 transition-colors">Customer</th>
                <th className="px-6 py-4 text-sm font-medium text-gray-300 cursor-pointer hover:bg-white/5 transition-colors">Date</th>
                <th className="px-6 py-4 text-sm font-medium text-gray-300 cursor-pointer hover:bg-white/5 transition-colors text-right">Amount</th>
                <th className="px-6 py-4 text-sm font-medium text-gray-300">Status</th>
                <th className="px-6 py-4 text-sm font-medium text-gray-300 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50 text-sm">
              {isLoading ? (
                <tr><td colSpan={7} className="px-6 py-12 text-center text-gray-400">Loading orders data...</td></tr>
              ) : error ? (
                <tr><td colSpan={7} className="px-6 py-12 text-center text-red-400">Failed to load orders</td></tr>
              ) : data?.data.length === 0 ? (
                <tr><td colSpan={7} className="px-6 py-12 text-center text-gray-400">No orders found.</td></tr>
              ) : (
                data?.data.map((order: any) => (
                  <tr key={order.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 text-accent font-medium whitespace-nowrap">#ORD-{order.id.toString().padStart(5, '0')}</td>
                    <td className="px-6 py-4 text-white whitespace-nowrap">{order.product_name}</td>
                    <td className="px-6 py-4 text-gray-300 whitespace-nowrap">{order.customer_name}</td>
                    <td className="px-6 py-4 text-gray-400 whitespace-nowrap">{new Date(order.created_at).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-right font-medium text-white whitespace-nowrap">${order.amount.toFixed(2)}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                        order.status === 'Completed' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                        order.status === 'In Progress' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' :
                        'bg-red-500/10 text-red-400 border-red-500/20'
                      }`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center whitespace-nowrap">
                      <button className="p-1.5 bg-white/5 hover:bg-white/10 text-gray-300 rounded transition-colors mr-2 border border-border">
                        <Settings size={14} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        <div className="mt-6 flex items-center justify-between">
          <p className="text-sm text-gray-400">
            {data ? `Showing ${(page - 1) * perPage + 1} to ${Math.min(page * perPage, data.total)} of ${data.total} entries` : 'Loading...'}
          </p>
          <div className="flex gap-1">
            <button 
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1 || isLoading}
              className="px-3 py-1 bg-card border border-border text-gray-400 rounded hover:bg-white/5 hover:text-white transition-colors disabled:opacity-50 disabled:hover:bg-card disabled:hover:text-gray-400 flex items-center"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="px-4 py-1 bg-primary border-transparent text-white rounded font-medium flex items-center">
              {page}
            </span>
            <button 
              onClick={() => setPage(p => p + 1)}
              disabled={!data || page >= data.pages || isLoading}
              className="px-3 py-1 bg-card border border-border text-gray-400 rounded hover:bg-white/5 hover:text-white transition-colors disabled:opacity-50 disabled:hover:bg-card disabled:hover:text-gray-400 flex items-center"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
