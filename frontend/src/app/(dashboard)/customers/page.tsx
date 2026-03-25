"use client";

import useSWR from 'swr';
import { fetcher } from '@/lib/api';
import { Users, UserCheck, UserX, Search } from "lucide-react";
import { useState } from 'react';

export default function CustomersPage() {
  const [search, setSearch] = useState("");
  const { data: ordersData, isLoading } = useSWR('/orders?page=1&per_page=100', fetcher);

  // Extract unique customers from orders
  const customerMap = new Map<string, { name: string; orders: number; totalSpent: number; lastOrder: string; status: string }>();
  ordersData?.data?.forEach((order: any) => {
    const existing = customerMap.get(order.customer_name);
    if (existing) {
      existing.orders += 1;
      existing.totalSpent += order.amount;
      if (new Date(order.created_at) > new Date(existing.lastOrder)) {
        existing.lastOrder = order.created_at;
        existing.status = order.status;
      }
    } else {
      customerMap.set(order.customer_name, {
        name: order.customer_name,
        orders: 1,
        totalSpent: order.amount,
        lastOrder: order.created_at,
        status: order.status,
      });
    }
  });

  const customers = Array.from(customerMap.values())
    .filter(c => c.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => b.totalSpent - a.totalSpent);

  const totalCustomers = customerMap.size;
  const activeCustomers = customers.filter(c => c.status === 'Completed' || c.status === 'In Progress').length;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-wide">Customers</h1>
          <p className="text-gray-400 text-sm mt-1">Customer overview and spending analysis</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-card border border-border rounded-xl p-6 flex items-center gap-4">
          <div className="p-3 rounded-lg bg-purple-500/10"><Users className="text-purple-400" size={24} /></div>
          <div><p className="text-sm text-gray-400">Total Customers</p><p className="text-2xl font-bold text-white">{totalCustomers}</p></div>
        </div>
        <div className="bg-card border border-border rounded-xl p-6 flex items-center gap-4">
          <div className="p-3 rounded-lg bg-emerald-500/10"><UserCheck className="text-emerald-400" size={24} /></div>
          <div><p className="text-sm text-gray-400">Active</p><p className="text-2xl font-bold text-white">{activeCustomers}</p></div>
        </div>
        <div className="bg-card border border-border rounded-xl p-6 flex items-center gap-4">
          <div className="p-3 rounded-lg bg-pink-500/10"><UserX className="text-pink-400" size={24} /></div>
          <div><p className="text-sm text-gray-400">Avg. Spend</p><p className="text-2xl font-bold text-white">${totalCustomers > 0 ? (customers.reduce((s, c) => s + c.totalSpent, 0) / totalCustomers).toFixed(2) : '0'}</p></div>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-semibold text-white">Customer List</h3>
          <div className="relative w-64">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><Search size={16} className="text-gray-400" /></div>
            <input type="text" value={search} onChange={e => setSearch(e.target.value)} className="block w-full pl-10 pr-3 py-2 border border-border rounded-md bg-background text-gray-300 placeholder-gray-500 focus:outline-none focus:border-primary sm:text-sm" placeholder="Search customers..." />
          </div>
        </div>
        <div className="border border-border rounded-lg overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-white/5 border-b border-border">
              <tr>
                <th className="px-4 py-3 text-sm font-medium text-gray-300">Customer</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-300 text-center">Orders</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-300 text-right">Total Spent</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-300">Last Order</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-300">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50 text-sm">
              {isLoading ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-400">Loading customers...</td></tr>
              ) : customers.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-400">No customers found</td></tr>
              ) : customers.slice(0, 20).map((c, i) => (
                <tr key={i} className="hover:bg-white/5 transition-colors">
                  <td className="px-4 py-3 text-white font-medium">{c.name}</td>
                  <td className="px-4 py-3 text-center text-gray-300">{c.orders}</td>
                  <td className="px-4 py-3 text-right text-emerald-400 font-medium">${c.totalSpent.toFixed(2)}</td>
                  <td className="px-4 py-3 text-gray-400">{new Date(c.lastOrder).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                      c.status === 'Completed' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                      c.status === 'In Progress' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' :
                      'bg-red-500/10 text-red-400 border-red-500/20'
                    }`}>{c.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
