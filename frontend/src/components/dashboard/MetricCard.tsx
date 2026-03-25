import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface MetricCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: number;
  trendLabel?: string;
  className?: string;
}

export default function MetricCard({
  title,
  value,
  icon: Icon,
  trend,
  trendLabel = "Since last month",
  className,
}: MetricCardProps) {
  return (
    <div className={cn("bg-card bg-card-gradient border border-border rounded-xl p-6 relative overflow-hidden group", className)}>
      <div className="flex justify-between items-start">
        <div>
          <p className="text-gray-400 text-sm font-medium mb-1">{title}</p>
          <h3 className="text-3xl font-bold text-white mb-2">{value}</h3>
          
          {trend !== undefined && (
            <div className="flex items-center gap-2 text-sm">
              <span className={cn(
                "font-medium flex items-center gap-0.5",
                trend >= 0 ? "text-green-400" : "text-red-400"
              )}>
                {trend > 0 ? "↑" : "↓"} {Math.abs(trend)}%
              </span>
              <span className="text-gray-500">{trendLabel}</span>
            </div>
          )}
        </div>
        
        <div className="w-12 h-12 rounded-lg bg-white/5 flex items-center justify-center text-gray-300 group-hover:scale-110 transition-transform duration-300">
          <Icon size={24} />
        </div>
      </div>
      
      {/* Decorative gradient blur */}
      <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-primary/20 blur-2xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
    </div>
  );
}
