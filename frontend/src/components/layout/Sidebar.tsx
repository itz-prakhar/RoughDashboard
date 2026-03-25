"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, ShoppingCart, User, Settings, FileText, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { useLanguage } from "@/context/LanguageContext";

const navItems = [
  {
    titleKey: "dashboard",
    icon: Home,
    items: [
      { nameKey: "default", href: "/", active: true },
      { nameKey: "ecommerce", href: "/ecommerce", active: true },
      { nameKey: "sales", href: "/sales", active: true },
    ]
  },
  {
    titleKey: "application",
    icon: FileText,
    items: [
      { nameKey: "orders", href: "/orders", active: true },
      { nameKey: "customers", href: "/customers", active: true },
    ]
  }
];

export default function Sidebar() {
  const pathname = usePathname();
  const { t } = useLanguage();
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    'dashboard': true,
    'application': true,
  });

  const toggleSection = (titleKey: string) => {
    setOpenSections(prev => ({ ...prev, [titleKey]: !prev[titleKey] }));
  };

  return (
    <div className="w-64 bg-background border-r border-border h-screen flex flex-col fixed left-0 top-0 overflow-y-auto">
      <div className="flex items-center gap-3 px-6 h-16 border-b border-border shrink-0">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary to-secondary flex items-center justify-center font-bold text-white">
          D
        </div>
        <span className="text-xl font-bold tracking-wide">Dashtreme</span>
      </div>

      <div className="flex-1 py-4 flex flex-col gap-1">
        {navItems.map((section) => (
          <div key={section.titleKey} className="flex flex-col">
            <button
              onClick={() => toggleSection(section.titleKey)}
              className="flex items-center justify-between px-6 py-3 text-sm text-gray-300 hover:text-white hover:bg-card-hover transition-colors"
            >
              <div className="flex items-center gap-3">
                <section.icon size={18} />
                <span className="font-medium">{t(section.titleKey)}</span>
              </div>
              <ChevronDown 
                size={16} 
                className={cn("transition-transform duration-200", openSections[section.titleKey] && "rotate-180")} 
              />
            </button>
            
            {openSections[section.titleKey] && (
              <div className="flex flex-col py-1">
                {section.items.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.nameKey}
                      href={item.href}
                      className={cn(
                        "flex items-center gap-3 pl-12 pr-6 py-2.5 text-sm transition-colors relative",
                        isActive 
                          ? "text-white bg-card" 
                          : "text-gray-400 hover:text-gray-200 hover:bg-card-hover"
                      )}
                    >
                      {isActive && <div className="absolute left-0 top-0 bottom-0 w-1 bg-white" />}
                      <div className={cn(
                        "w-1.5 h-1.5 rounded-full border border-current",
                        isActive ? "bg-white" : "bg-transparent"
                      )} />
                      {t(item.nameKey)}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        ))}
        
        <div className="px-6 py-2 mt-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
          {t('ui_elements')}
        </div>
        
        <Link href="/widgets" className={cn("flex items-center gap-3 px-6 py-3 text-sm transition-colors", pathname === '/widgets' ? "text-white bg-card" : "text-gray-400 hover:text-white hover:bg-card-hover")}>
          <ShoppingCart size={18} />
          <span className="font-medium">{t('widgets')}</span>
        </Link>
        <Link href="/components" className={cn("flex items-center gap-3 px-6 py-3 text-sm transition-colors", pathname === '/components' ? "text-white bg-card" : "text-gray-400 hover:text-white hover:bg-card-hover")}>
          <User size={18} />
          <span className="font-medium">{t('components')}</span>
        </Link>

      </div>
    </div>
  );
}
