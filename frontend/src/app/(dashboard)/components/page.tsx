"use client";

import { Bell, Mail, AlertTriangle, CheckCircle, Info, Clock } from "lucide-react";

const components = [
  {
    title: "Alerts",
    items: [
      { icon: CheckCircle, text: "Order #1200 completed successfully", color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" },
      { icon: AlertTriangle, text: "Low stock warning: Smart Watch", color: "text-yellow-400 bg-yellow-500/10 border-yellow-500/20" },
      { icon: Info, text: "System update scheduled for tonight", color: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20" },
    ]
  },
  {
    title: "Badges",
    badges: [
      { text: "Active", cls: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" },
      { text: "Pending", cls: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20" },
      { text: "Cancelled", cls: "bg-red-500/10 text-red-400 border-red-500/20" },
      { text: "New", cls: "bg-purple-500/10 text-purple-400 border-purple-500/20" },
      { text: "Featured", cls: "bg-pink-500/10 text-pink-400 border-pink-500/20" },
      { text: "Sale", cls: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20" },
    ]
  },
  {
    title: "Progress Bars",
    progress: [
      { label: "Electronics", value: 75, color: "bg-pink-500" },
      { label: "Clothing", value: 50, color: "bg-purple-500" },
      { label: "Furniture", value: 35, color: "bg-cyan-500" },
      { label: "Software", value: 90, color: "bg-emerald-500" },
    ]
  }
];

export default function ComponentsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-wide">Components</h1>
        <p className="text-gray-400 text-sm mt-1">UI component library showcase</p>
      </div>

      {/* Alerts */}
      <div className="bg-card border border-border rounded-xl p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Alerts</h3>
        <div className="space-y-3">
          {components[0].items?.map((item, i) => (
            <div key={i} className={`flex items-center gap-3 p-4 rounded-lg border ${item.color}`}>
              <item.icon size={20} />
              <span className="text-sm text-white">{item.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Badges */}
      <div className="bg-card border border-border rounded-xl p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Badges</h3>
        <div className="flex flex-wrap gap-3">
          {components[1].badges?.map((badge, i) => (
            <span key={i} className={`px-3 py-1.5 rounded-full text-sm font-medium border ${badge.cls}`}>
              {badge.text}
            </span>
          ))}
        </div>
      </div>

      {/* Progress */}
      <div className="bg-card border border-border rounded-xl p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Progress Bars</h3>
        <div className="space-y-4">
          {components[2].progress?.map((p, i) => (
            <div key={i}>
              <div className="flex justify-between mb-1">
                <span className="text-sm text-gray-300">{p.label}</span>
                <span className="text-sm text-gray-400">{p.value}%</span>
              </div>
              <div className="w-full bg-white/5 rounded-full h-2">
                <div className={`${p.color} h-2 rounded-full transition-all duration-700`} style={{ width: `${p.value}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Buttons */}
      <div className="bg-card border border-border rounded-xl p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Buttons</h3>
        <div className="flex flex-wrap gap-3">
          <button className="px-4 py-2 bg-gradient-to-r from-primary to-secondary text-white rounded-lg text-sm font-medium hover:opacity-90 transition-opacity shadow-lg">Primary</button>
          <button className="px-4 py-2 bg-white/5 text-white rounded-lg text-sm font-medium hover:bg-white/10 transition-colors border border-border">Secondary</button>
          <button className="px-4 py-2 bg-emerald-500/10 text-emerald-400 rounded-lg text-sm font-medium hover:bg-emerald-500/20 transition-colors border border-emerald-500/20">Success</button>
          <button className="px-4 py-2 bg-red-500/10 text-red-400 rounded-lg text-sm font-medium hover:bg-red-500/20 transition-colors border border-red-500/20">Danger</button>
          <button className="px-4 py-2 bg-yellow-500/10 text-yellow-400 rounded-lg text-sm font-medium hover:bg-yellow-500/20 transition-colors border border-yellow-500/20">Warning</button>
        </div>
      </div>
    </div>
  );
}
