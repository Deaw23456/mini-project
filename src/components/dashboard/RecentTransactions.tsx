import { ArrowUpRight, ArrowDownRight, ReceiptText } from 'lucide-react';
import type { TransactionWithStudent } from '@/lib/actions/student-actions';

interface RecentTransactionsProps {
  transactions: TransactionWithStudent[];
}

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function RecentTransactions({ transactions }: RecentTransactionsProps) {
  if (transactions.length === 0) {
    return (
      <div className="glass-solid rounded-2xl overflow-hidden animate-fade-in-up opacity-0" style={{ animationDelay: '300ms' }}>
        <div className="p-6 border-b border-[var(--border-glass)]">
          <h2 className="text-lg font-semibold text-[var(--text-primary)] flex items-center gap-2">
            <ReceiptText className="w-5 h-5 text-[var(--accent-indigo)]" />
            Recent Transactions
          </h2>
        </div>
        <div className="p-12 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[var(--bg-secondary)] mb-4">
            <ReceiptText className="w-8 h-8 text-[var(--text-muted)]" />
          </div>
          <p className="text-[var(--text-muted)] text-sm">No transactions recorded yet.</p>
          <p className="text-[var(--text-muted)] text-xs mt-1">Use the search bar to find a student and add a payment.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-solid rounded-2xl overflow-hidden animate-fade-in-up opacity-0" style={{ animationDelay: '300ms' }}>
      <div className="p-6 border-b border-[var(--border-glass)]">
        <h2 className="text-lg font-semibold text-[var(--text-primary)] flex items-center gap-2">
          <ReceiptText className="w-5 h-5 text-[var(--accent-indigo)]" />
          Recent Transactions
        </h2>
      </div>
      <div className="divide-y divide-[var(--border-glass)]">
        {transactions.map((tx, i) => (
          <div
            key={tx.id}
            className="flex items-center justify-between p-4 hover:bg-white/[0.02] transition-colors duration-150"
            style={{ animationDelay: `${i * 40}ms` }}
          >
            <div className="flex items-center gap-3">
              <div
                className={`p-2 rounded-lg ${
                  tx.type === 'CREDIT'
                    ? 'bg-emerald-500/10'
                    : 'bg-red-500/10'
                }`}
              >
                {tx.type === 'CREDIT' ? (
                  <ArrowUpRight className="w-4 h-4 text-emerald-400" />
                ) : (
                  <ArrowDownRight className="w-4 h-4 text-red-400" />
                )}
              </div>
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">
                  {tx.student?.name || 'Unknown Student'}
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  {tx.description || tx.type.toLowerCase()} · {formatDate(tx.created_at)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span
                className={`text-sm font-semibold ${
                  tx.type === 'CREDIT' ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                {tx.type === 'CREDIT' ? '+' : '−'}฿{Number(tx.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
              <span
                className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                  tx.type === 'CREDIT' ? 'badge-credit' : 'badge-debit'
                }`}
              >
                {tx.type}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
