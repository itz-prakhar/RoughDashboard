"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Search, Bell, Grid, User as UserIcon, LogOut, ShoppingCart, BarChart3, Users, FileText, Settings, Package, X, Loader2, Hash, Box, ArrowRight } from "lucide-react";
import Image from "next/image";
import { useAuth } from "@/context/AuthContext";
import { useLanguage, LangCode } from "@/context/LanguageContext";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const languages = [
  { code: "us", langCode: "en" as LangCode, name: "English", flag: "https://flagcdn.com/w20/us.png" },
  { code: "es", langCode: "es" as LangCode, name: "Español", flag: "https://flagcdn.com/w20/es.png" },
  { code: "fr", langCode: "fr" as LangCode, name: "Français", flag: "https://flagcdn.com/w20/fr.png" },
  { code: "de", langCode: "de" as LangCode, name: "Deutsch", flag: "https://flagcdn.com/w20/de.png" },
  { code: "in", langCode: "hi" as LangCode, name: "हिन्दी", flag: "https://flagcdn.com/w20/in.png" },
];

const quickApps = [
  { nameKey: "dashboard", icon: BarChart3, href: "/", color: "text-pink-400 bg-pink-500/10" },
  { nameKey: "orders", icon: ShoppingCart, href: "/orders", color: "text-purple-400 bg-purple-500/10" },
  { nameKey: "customers", icon: Users, href: "/customers", color: "text-cyan-400 bg-cyan-500/10" },
  { nameKey: "sales", icon: FileText, href: "/sales", color: "text-emerald-400 bg-emerald-500/10" },
  { nameKey: "widgets", icon: Package, href: "/widgets", color: "text-orange-400 bg-orange-500/10" },
  { nameKey: "settings", icon: Settings, href: "/components", color: "text-gray-400 bg-gray-500/10" },
];

const pageLinks = [
  { name: "Dashboard", href: "/", keywords: ["home", "main", "default", "dashboard"] },
  { name: "eCommerce", href: "/ecommerce", keywords: ["ecommerce", "shop", "store", "products"] },
  { name: "Sales", href: "/sales", keywords: ["sales", "revenue", "income", "trends"] },
  { name: "Orders", href: "/orders", keywords: ["orders", "purchases", "transactions"] },
  { name: "Customers", href: "/customers", keywords: ["customers", "clients", "users", "people"] },
  { name: "Widgets", href: "/widgets", keywords: ["widgets", "cards", "metrics", "stats"] },
  { name: "Components", href: "/components", keywords: ["components", "ui", "buttons", "alerts", "badges"] },
];

const notifications = [
  { id: 1, title: "New order received", desc: "Order #ORD-01200 placed by Lisa Smith", time: "2 min ago", read: false },
  { id: 2, title: "Payment completed", desc: "$1,567.54 received for Headphones", time: "15 min ago", read: false },
  { id: 3, title: "Low stock alert", desc: "Smart Watch inventory below threshold", time: "1 hr ago", read: false },
  { id: 4, title: "New customer signup", desc: "David Morgan created an account", time: "3 hrs ago", read: true },
  { id: 5, title: "Export completed", desc: "CSV report exported successfully", time: "5 hrs ago", read: true },
];

export default function TopNavbar() {
  const { user, logout } = useAuth();
  const { lang, setLang, t } = useLanguage();
  const router = useRouter();
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const selectedLang = languages.find(l => l.langCode === lang) || languages[0];
  const [notifs, setNotifs] = useState(notifications);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any>(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  const unreadCount = notifs.filter(n => !n.read).length;

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSearch(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Keyboard shortcut: Ctrl+K to focus search
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        setShowSearch(true);
      }
      if (e.key === 'Escape') {
        setShowSearch(false);
        searchInputRef.current?.blur();
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  // Debounced search
  const performSearch = useCallback((query: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (query.length < 2) {
      setSearchResults(null);
      setSearchLoading(false);
      return;
    }
    setSearchLoading(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await axios.get(`${API_URL}/search?q=${encodeURIComponent(query)}`);
        setSearchResults(res.data);
      } catch {
        setSearchResults({ orders: [], customers: [], products: [] });
      }
      setSearchLoading(false);
    }, 300);
  }, []);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const q = e.target.value;
    setSearchQuery(q);
    setShowSearch(true);
    performSearch(q);
  };

  const clearSearch = () => {
    setSearchQuery("");
    setSearchResults(null);
    setShowSearch(false);
  };

  const navigateTo = (href: string) => {
    router.push(href);
    clearSearch();
  };

  const matchingPages = searchQuery.length >= 1
    ? pageLinks.filter(p =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.keywords.some(k => k.includes(searchQuery.toLowerCase()))
      )
    : [];

  const hasResults = searchResults && (searchResults.orders?.length > 0 || searchResults.customers?.length > 0 || searchResults.products?.length > 0);

  const toggle = (name: string) => setOpenDropdown(prev => prev === name ? null : name);
  const markAllRead = () => setNotifs(prev => prev.map(n => ({ ...n, read: true })));

  return (
    <header className="h-16 border-b border-border bg-background/50 backdrop-blur-md sticky top-0 z-40 flex items-center justify-between px-6">
      
      {/* Search Bar */}
      <div className="flex-1 max-w-xl" ref={searchRef}>
        <div className="relative group/search">
          {/* Gradient glow ring on focus */}
          <div className="absolute -inset-[1px] bg-gradient-to-r from-primary/40 via-secondary/40 to-accent/40 rounded-xl opacity-0 group-focus-within/search:opacity-100 transition-opacity duration-300 blur-[1px]" />
          <div className="relative flex items-center bg-[#1a1d3a] border border-white/10 rounded-xl group-focus-within/search:border-transparent transition-all duration-300">
            <div className="pl-4 flex items-center pointer-events-none">
              {searchLoading ? (
                <Loader2 size={18} className="text-primary animate-spin" />
              ) : (
                <Search size={18} className="text-gray-400 group-focus-within/search:text-primary transition-colors" />
              )}
            </div>
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={handleSearchChange}
              onFocus={() => { if (searchQuery.length >= 2) setShowSearch(true); }}
              className="block w-full pl-3 pr-20 py-2.5 bg-transparent text-white placeholder-gray-500 focus:outline-none sm:text-sm"
              placeholder={t('type_to_search')}
            />
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center gap-2">
              {searchQuery && (
                <button onClick={clearSearch} className="p-1 text-gray-500 hover:text-white hover:bg-white/10 rounded-md transition-all">
                  <X size={14} />
                </button>
              )}
              <kbd className="hidden sm:inline-flex items-center px-2 py-1 text-[10px] font-mono text-gray-400 bg-white/5 border border-white/10 rounded-md">
                Ctrl+K
              </kbd>
            </div>
          </div>

          {/* Search Results Dropdown */}
          {showSearch && searchQuery.length >= 2 && (
            <div className="absolute top-[calc(100%+8px)] left-0 right-0 bg-[#1a1d3a] border border-white/10 rounded-xl shadow-2xl shadow-primary/10 overflow-hidden z-50 max-h-[420px] overflow-y-auto backdrop-blur-xl">
              
              {/* Page Navigation */}
              {matchingPages.length > 0 && (
                <div>
                  <div className="px-4 py-2.5 text-[11px] font-semibold text-gray-400 uppercase tracking-wider border-b border-white/5 bg-white/[0.03]">📄 Pages</div>
                  {matchingPages.map(page => (
                    <button key={page.href} onClick={() => navigateTo(page.href)} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-300 hover:bg-primary/10 hover:text-white transition-all duration-150">
                      <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                        <ArrowRight size={13} className="text-primary" />
                      </div>
                      <span className="font-medium">{page.name}</span>
                      <span className="ml-auto text-[11px] text-gray-600 font-mono">{page.href}</span>
                    </button>
                  ))}
                </div>
              )}

              {/* Loading */}
              {searchLoading && (
                <div className="px-4 py-6 text-center text-gray-400 text-sm flex items-center justify-center gap-2">
                  <Loader2 size={16} className="animate-spin" /> Searching...
                </div>
              )}

              {/* Orders */}
              {!searchLoading && searchResults?.orders?.length > 0 && (
                <div>
                  <div className="px-4 py-2.5 text-[11px] font-semibold text-gray-400 uppercase tracking-wider border-b border-white/5 bg-white/[0.03] flex justify-between items-center">
                    <span>🛒 Orders</span>
                    <button onClick={() => navigateTo(`/orders?search=${encodeURIComponent(searchQuery)}`)} className="text-primary text-[10px] font-medium hover:underline">View all →</button>
                  </div>
                  {searchResults.orders.map((order: any) => (
                    <button key={order.id} onClick={() => navigateTo('/orders')} className="w-full flex items-center gap-3 px-4 py-3 text-sm hover:bg-primary/10 transition-all duration-150">
                      <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center shrink-0">
                        <Hash size={14} className="text-purple-400" />
                      </div>
                      <div className="flex-1 text-left min-w-0">
                        <p className="text-white text-sm font-medium truncate">#ORD-{order.id.toString().padStart(5, '0')}</p>
                        <p className="text-gray-500 text-xs truncate">{order.customer_name} · {order.product_name}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-white text-sm font-medium">${order.amount.toFixed(2)}</p>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${
                          order.status === 'Completed' ? 'bg-green-500/10 text-green-400' :
                          order.status === 'In Progress' ? 'bg-yellow-500/10 text-yellow-400' :
                          'bg-red-500/10 text-red-400'
                        }`}>{order.status}</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* Customers */}
              {!searchLoading && searchResults?.customers?.length > 0 && (
                <div>
                  <div className="px-4 py-2.5 text-[11px] font-semibold text-gray-400 uppercase tracking-wider border-b border-white/5 bg-white/[0.03]">👥 Customers</div>
                  {searchResults.customers.map((c: any, i: number) => (
                    <button key={i} onClick={() => navigateTo('/customers')} className="w-full flex items-center gap-3 px-4 py-3 text-sm hover:bg-primary/10 transition-all duration-150">
                      <div className="w-8 h-8 rounded-full bg-cyan-500/10 flex items-center justify-center shrink-0">
                        <Users size={14} className="text-cyan-400" />
                      </div>
                      <span className="text-gray-300">{c.name}</span>
                    </button>
                  ))}
                </div>
              )}

              {/* Products */}
              {!searchLoading && searchResults?.products?.length > 0 && (
                <div>
                  <div className="px-4 py-2.5 text-[11px] font-semibold text-gray-400 uppercase tracking-wider border-b border-white/5 bg-white/[0.03]">📦 Products</div>
                  {searchResults.products.map((p: any, i: number) => (
                    <button key={i} onClick={() => navigateTo('/ecommerce')} className="w-full flex items-center gap-3 px-4 py-3 text-sm hover:bg-primary/10 transition-all duration-150">
                      <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center shrink-0">
                        <Box size={14} className="text-emerald-400" />
                      </div>
                      <div className="flex-1 text-left min-w-0">
                        <p className="text-gray-300 truncate">{p.name}</p>
                        <p className="text-gray-500 text-xs">{p.category}</p>
                      </div>
                      <span className="text-white text-sm font-medium">${p.amount.toFixed(2)}</span>
                    </button>
                  ))}
                </div>
              )}

              {/* No Results */}
              {!searchLoading && !hasResults && matchingPages.length === 0 && searchQuery.length >= 2 && (
                <div className="px-4 py-8 text-center">
                  <Search size={24} className="text-gray-600 mx-auto mb-2" />
                  <p className="text-gray-400 text-sm">No results found for &ldquo;{searchQuery}&rdquo;</p>
                  <p className="text-gray-600 text-xs mt-1">Try searching for orders, customers, or products</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right Icons */}
      <div className="flex items-center gap-2 ml-4" ref={dropdownRef}>
        
        {/* Language Selector */}
        <div className="relative">
          <button onClick={() => toggle('lang')} className="p-2 text-gray-400 hover:text-white hover:bg-card rounded-full transition-colors relative">
            <img src={selectedLang.flag} alt={selectedLang.name} className="w-5 h-5 rounded-full object-cover" />
          </button>
          {openDropdown === 'lang' && (
            <div className="absolute right-0 top-12 w-48 bg-card border border-border rounded-xl shadow-2xl shadow-black/50 overflow-hidden z-50 animate-in fade-in slide-in-from-top-1">
              <div className="px-4 py-3 border-b border-border">
                <p className="text-xs font-semibold text-gray-400 uppercase">{t('language')}</p>
              </div>
              {languages.map(l => (
                <button key={l.code} onClick={() => { setLang(l.langCode); setOpenDropdown(null); }} className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-white/5 ${selectedLang.code === l.code ? 'text-white bg-white/5' : 'text-gray-300'}`}>
                  <img src={l.flag} alt={l.name} className="w-5 h-5 rounded-full object-cover" />
                  {l.name}
                  {selectedLang.code === l.code && <span className="ml-auto text-primary text-xs">✓</span>}
                </button>
              ))}
            </div>
          )}
        </div>
        
        {/* Quick Apps Grid */}
        <div className="relative">
          <button onClick={() => toggle('apps')} className={`p-2 rounded-full transition-colors ${openDropdown === 'apps' ? 'text-white bg-card' : 'text-gray-400 hover:text-white hover:bg-card'}`}>
            <Grid size={20} />
          </button>
          {openDropdown === 'apps' && (
            <div className="absolute right-0 top-12 w-64 bg-card border border-border rounded-xl shadow-2xl shadow-black/50 overflow-hidden z-50 animate-in fade-in slide-in-from-top-1">
              <div className="px-4 py-3 border-b border-border">
                <p className="text-xs font-semibold text-gray-400 uppercase">{t('quick_access')}</p>
              </div>
              <div className="grid grid-cols-3 gap-1 p-3">
                {quickApps.map(app => (
                  <Link key={app.nameKey} href={app.href} onClick={() => setOpenDropdown(null)} className="flex flex-col items-center gap-2 p-3 rounded-lg hover:bg-white/5 transition-colors group">
                    <div className={`p-2.5 rounded-lg ${app.color} group-hover:scale-110 transition-transform`}>
                      <app.icon size={18} />
                    </div>
                    <span className="text-xs text-gray-400 group-hover:text-white transition-colors">{t(app.nameKey)}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Notifications */}
        <div className="relative">
          <button onClick={() => toggle('notifs')} className={`p-2 rounded-full transition-colors relative ${openDropdown === 'notifs' ? 'text-white bg-card' : 'text-gray-400 hover:text-white hover:bg-card'}`}>
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute top-0.5 right-0.5 w-4 h-4 bg-red-500 rounded-full border-2 border-background text-[10px] text-white flex items-center justify-center font-bold">{unreadCount}</span>
            )}
          </button>
          {openDropdown === 'notifs' && (
            <div className="absolute right-0 top-12 w-80 bg-card border border-border rounded-xl shadow-2xl shadow-black/50 overflow-hidden z-50 animate-in fade-in slide-in-from-top-1">
              <div className="px-4 py-3 border-b border-border flex justify-between items-center">
                <p className="text-sm font-semibold text-white">{t('notifications')}</p>
                {unreadCount > 0 && (
                  <button onClick={markAllRead} className="text-xs text-primary hover:text-primary/80 transition-colors">{t('mark_all_read')}</button>
                )}
              </div>
              <div className="max-h-80 overflow-y-auto">
                {notifs.map(n => (
                  <div key={n.id} onClick={() => setNotifs(prev => prev.map(x => x.id === n.id ? { ...x, read: true } : x))} className={`px-4 py-3 border-b border-border/50 hover:bg-white/5 transition-colors cursor-pointer ${!n.read ? 'bg-primary/5' : ''}`}>
                    <div className="flex justify-between items-start">
                      <p className={`text-sm font-medium ${!n.read ? 'text-white' : 'text-gray-300'}`}>{n.title}</p>
                      {!n.read && <span className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0 ml-2" />}
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">{n.desc}</p>
                    <p className="text-[11px] text-gray-500 mt-1">{n.time}</p>
                  </div>
                ))}
              </div>
              <div className="px-4 py-2.5 border-t border-border text-center">
                <button className="text-xs text-primary hover:text-primary/80 transition-colors font-medium">{t('view_all_notifications')}</button>
              </div>
            </div>
          )}
        </div>

        <div className="h-8 w-px bg-border mx-2"></div>

        {/* User Profile */}
        <div className="flex items-center gap-3">
          <Link href="/profile" className="flex items-center gap-3 hover:bg-card p-1.5 rounded-lg transition-colors cursor-pointer">
            <div className="w-8 h-8 rounded-full bg-gray-600 overflow-hidden flex items-center justify-center shrink-0 border border-border">
              <UserIcon size={18} className="text-gray-300" />
            </div>
            <div className="flex flex-col items-start leading-none hidden sm:flex">
              <span className="text-sm font-medium text-white mb-1">{user?.username || 'Admin'}</span>
              <span className="text-xs text-gray-400 capitalize">{user?.role || 'Admin'}</span>
            </div>
          </Link>
          <button onClick={logout} className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-400/10 rounded-full transition-colors ml-1" title="Logout">
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}
