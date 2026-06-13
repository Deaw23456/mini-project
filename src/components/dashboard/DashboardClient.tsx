'use client';

import { useState } from 'react';
import { Plus, Sparkles } from 'lucide-react';
import type { DashboardStatsData, TransactionWithStudent, MonthlyBreakdown } from '@/lib/actions/student-actions';
import DashboardStats from '@/components/dashboard/Stats';
import StudentSearch from '@/components/dashboard/StudentSearch';
import RecentTransactions from '@/components/dashboard/RecentTransactions';
import MonthlySummaryComponent from '@/components/dashboard/MonthlySummary';
import AddPaymentModal from '@/components/dashboard/AddPaymentModal';

interface DashboardClientProps {
  stats: DashboardStatsData;
  transactions: TransactionWithStudent[];
  monthlyBreakdown: MonthlyBreakdown[];
}

export default function DashboardClient({ stats, transactions, monthlyBreakdown }: DashboardClientProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<{ id: string; name: string } | null>(null);

  const handleAddPayment = (student: { id: string; name: string }) => {
    setSelectedStudent(student);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedStudent(null);
  };

  return (
    <>
      <main className="min-h-screen p-4 md:p-8 lg:p-12">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 animate-fade-in-up opacity-0">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Sparkles className="w-4 h-4 text-[var(--accent-amber)]" />
                <span className="text-xs font-medium uppercase tracking-widest text-[var(--accent-amber)]">
                  Dashboard
                </span>
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-gradient tracking-tight">
                Class Treasurer
              </h1>
              <p className="text-[var(--text-muted)] mt-2 text-sm">
                Manage class funds and student payments securely.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <StudentSearch onAddPayment={handleAddPayment} />
              <button
                id="add-payment-btn"
                onClick={() => setModalOpen(true)}
                className="shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium
                  bg-gradient-to-r from-indigo-500 to-purple-500
                  hover:from-indigo-400 hover:to-purple-400
                  text-white shadow-lg shadow-indigo-500/20
                  transition-all duration-200 hover:scale-[1.02]"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Add Payment</span>
              </button>
            </div>
          </div>

          {/* Stats */}
          <DashboardStats stats={stats} />

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Transactions - 2/3 */}
            <div className="lg:col-span-2">
              <RecentTransactions transactions={transactions} />
            </div>
            {/* Monthly Summary - 1/3 */}
            <div>
              <MonthlySummaryComponent breakdown={monthlyBreakdown} />
            </div>
          </div>
        </div>
      </main>

      {/* Add Payment Modal */}
      <AddPaymentModal
        isOpen={modalOpen}
        onClose={handleCloseModal}
        preselectedStudentId={selectedStudent?.id}
        preselectedStudentName={selectedStudent?.name}
      />
    </>
  );
}
