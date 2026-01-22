import { Card } from "~/components/ui/card";
import type { LucideIcon } from "lucide-react";

interface MetricCardProps {
  label: string;
  value: number | string;
  icon?: LucideIcon;
  color?: "blue" | "green" | "yellow" | "red" | "purple";
  className?: string;
}

export default function MetricCard({
  label,
  value,
  icon: Icon,
  color = "blue",
  className = "",
}: MetricCardProps) {
  const colorClasses = {
    blue: "from-blue-600/20 to-blue-900/20 border-blue-700/50",
    green: "from-emerald-600/20 to-emerald-900/20 border-emerald-700/50",
    yellow: "from-amber-600/20 to-amber-900/20 border-amber-700/50",
    red: "from-red-600/20 to-red-900/20 border-red-700/50",
    purple: "from-purple-600/20 to-purple-900/20 border-purple-700/50",
  };

  const iconColorClasses = {
    blue: "text-blue-400",
    green: "text-emerald-400",
    yellow: "text-amber-400",
    red: "text-red-400",
    purple: "text-purple-400",
  };

  return (
    <Card
      className={`bg-gradient-to-br ${colorClasses[color]} border p-6 ${className}`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-400 font-medium mb-1">{label}</p>
          <p className="text-3xl font-bold text-white">{value}</p>
        </div>
        {Icon && (
          <div className={`p-3 rounded-lg bg-black/20 ${iconColorClasses[color]}`}>
            <Icon className="h-8 w-8" />
          </div>
        )}
      </div>
    </Card>
  );
}
