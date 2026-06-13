import { BarChart3 } from 'lucide-react';
import type { MonthlyBreakdown } from '@/lib/actions/student-actions';

interface MonthlySummaryProps {
  breakdown: MonthlyBreakdown[];
}

export default function MonthlySummary({ breakdown }: MonthlySummaryProps) {
  const maxAmount = Math.max(...breakdown.map(m => m.total), 1); // Avoid division by zero

  return (
    <div className="glass-solid rounded-2xl overflow-hidden animate-fade-in-up opacity-0" style={{ animationDelay: '400ms' }}>
      <div className="p-6 border-b border-[var(--border-glass)]">
        <h2 className="text-lg font-semibold text-[var(--text-primary)] flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-[var(--accent-purple)]" />
          Monthly Summary
        </h2>
      </div>
      <div className="p-6 space-y-4">
        {breakdown.map((month, i) => {
          const widthPercent = maxAmount > 0 ? (month.total / maxAmount) * 100 : 0;
          return (
            <div key={month.month} style={{ animationDelay: `${i * 60}ms` }}>
              <div className="flex justify-between items-center mb-1.5">
                <span className="text-sm text-[var(--text-secondary)]">{month.label}</span>
                <span className="text-sm font-semibold text-[var(--accent-green)]">
                  +฿{month.total.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700 ease-out"
                  style={{
                    width: `${widthPercent}%`,
                    background: `linear-gradient(90deg, var(--accent-indigo), var(--accent-purple))`,
                    transitionDelay: `${300 + i * 100}ms`,
                  }}
                />
              </div>
            </div>
          );
        })}

        {breakdown.length === 0 && (
          <p className="text-center text-sm text-[var(--text-muted)] py-4">
            No monthly data available yet.
          </p>
        )}
      </div>
    </div>
  );
}
