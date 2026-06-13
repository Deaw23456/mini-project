'use client';

import { Users, Clock, TrendingUp, AlertTriangle } from 'lucide-react';

interface DashboardStatsData {
  totalStudents: number;
  paidStudentsCount: number;
  unpaidStudentsCount: number;
  totalFunds: number;
}

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: React.ElementType;
  description?: string;
  accentColor: string;
  glowColor: string;
}

function StatsCard({ title, value, icon: Icon, description, accentColor, glowColor }: StatsCardProps) {
  return (
    <div
      className="glass gradient-border rounded-2xl p-6 animate-fade-in-up opacity-0 group cursor-default"
      style={{ boxShadow: glowColor }}
    >
      <div className="flex items-center justify-between mb-4">
        <div
          className="p-2.5 rounded-xl transition-transform duration-300 group-hover:scale-110"
          style={{ background: `${accentColor}15` }}
        >
          <Icon className="w-5 h-5" style={{ color: accentColor }} />
        </div>
      </div>
      <div>
        <h3 className="text-sm font-medium text-[var(--text-muted)] mb-1">{title}</h3>
        <p className="text-3xl font-bold text-[var(--text-primary)] tracking-tight">
          {value}
        </p>
        {description && (
          <p className="text-xs text-[var(--text-muted)] mt-2">{description}</p>
        )}
      </div>
    </div>
  );
}

export default function DashboardStats({ stats }: { stats: DashboardStatsData }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 stagger">
      <StatsCard
        title="Total Students"
        value={stats.totalStudents}
        icon={Users}
        accentColor="#3b82f6"
        glowColor="0 0 30px rgba(59, 130, 246, 0.06)"
      />
      <StatsCard
        title="Paid This Month"
        value={stats.paidStudentsCount}
        icon={Clock}
        description="Students with payments this month"
        accentColor="#10b981"
        glowColor="0 0 30px rgba(16, 185, 129, 0.06)"
      />
      <StatsCard
        title="Unpaid Students"
        value={stats.unpaidStudentsCount}
        icon={AlertTriangle}
        description="Awaiting payment"
        accentColor="#ef4444"
        glowColor="0 0 30px rgba(239, 68, 68, 0.06)"
      />
      <StatsCard
        title="Total Funds"
        value={`฿${stats.totalFunds.toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
        icon={TrendingUp}
        description="Net balance (credits − debits)"
        accentColor="#8b5cf6"
        glowColor="0 0 30px rgba(139, 92, 246, 0.06)"
      />
    </div>
  );
}
