import { getDashboardStats, getRecentTransactions, getMonthlyBreakdown } from '@/lib/actions/student-actions';
import DashboardClient from '@/components/dashboard/DashboardClient';

export default async function Home() {
  // Default fallback data
  let stats = {
    totalStudents: 0,
    paidStudentsCount: 0,
    unpaidStudentsCount: 0,
    totalFunds: 0,
  };
  let transactions: Awaited<ReturnType<typeof getRecentTransactions>> = [];
  let monthlyBreakdown: Awaited<ReturnType<typeof getMonthlyBreakdown>> = [];

  try {
    [stats, transactions, monthlyBreakdown] = await Promise.all([
      getDashboardStats(),
      getRecentTransactions(10),
      getMonthlyBreakdown(6),
    ]);
  } catch (err) {
    console.error('Database connection failed. Ensure Supabase env variables are set.', err);
  }

  return (
    <DashboardClient
      stats={stats}
      transactions={transactions}
      monthlyBreakdown={monthlyBreakdown}
    />
  );
}
