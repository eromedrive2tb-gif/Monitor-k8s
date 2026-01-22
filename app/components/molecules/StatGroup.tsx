import MetricCard from "~/components/atoms/MetricCard";
import type { LucideIcon } from "lucide-react";

interface StatItem {
  label: string;
  value: number | string;
  icon: LucideIcon;
  color: "blue" | "green" | "yellow" | "red" | "purple";
}

interface StatGroupProps {
  stats: StatItem[];
}

export default function StatGroup({ stats }: StatGroupProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
      {stats.map((stat, index) => (
        <MetricCard
          key={index}
          label={stat.label}
          value={stat.value}
          icon={stat.icon}
          color={stat.color}
        />
      ))}
    </div>
  );
}
