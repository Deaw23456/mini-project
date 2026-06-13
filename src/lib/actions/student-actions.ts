'use server';

import { supabase } from '@/lib/supabase';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

// ----- Validation Schemas -----

const TransactionSchema = z.object({
  studentId: z.string().uuid(),
  amount: z.number().positive('Amount must be positive'),
  type: z.enum(['CREDIT', 'DEBIT']),
  description: z.string().optional(),
  monthPeriod: z.string(), // Expected as "YYYY-MM-DD"
});

// ----- Types -----

export interface StudentResult {
  id: string;
  name: string;
  lastFour: string;
  email: string | null;
  full_student_id: string;
  _count: { transactions: number };
}

export interface TransactionWithStudent {
  id: string;
  amount: number;
  type: 'CREDIT' | 'DEBIT';
  description: string | null;
  month_period: string;
  created_at: string;
  student: { name: string; last_four: string } | null;
}

export interface MonthlyBreakdown {
  month: string;
  label: string;
  total: number;
}

export interface DashboardStatsData {
  totalStudents: number;
  paidStudentsCount: number;
  unpaidStudentsCount: number;
  totalFunds: number;
}

// ----- Actions -----

export async function getStudentsByLastFour(query: string): Promise<StudentResult[]> {
  if (query.length < 1) return [];

  const { data, error } = await supabase
    .from('students')
    .select('*, transactions(count)')
    .ilike('last_four', `${query}%`)
    .limit(5);

  if (error) {
    console.error('Error fetching students:', error);
    return [];
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (data as any[] || []).map((s: any) => ({
    id: s.id as string,
    name: s.name as string,
    email: s.email as string | null,
    full_student_id: s.full_student_id as string,
    lastFour: s.last_four as string,
    _count: {
      transactions: Array.isArray(s.transactions)
        ? (s.transactions[0] as { count: number })?.count || 0
        : 0
    },
  }));
}

export async function getAllStudents(): Promise<StudentResult[]> {
  const { data, error } = await supabase
    .from('students')
    .select('*, transactions(count)')
    .order('name');

  if (error) {
    console.error('Error fetching all students:', error);
    return [];
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (data as any[] || []).map((s: any) => ({
    id: s.id as string,
    name: s.name as string,
    email: s.email as string | null,
    full_student_id: s.full_student_id as string,
    lastFour: s.last_four as string,
    _count: {
      transactions: Array.isArray(s.transactions)
        ? (s.transactions[0] as { count: number })?.count || 0
        : 0
    },
  }));
}

export async function addTransaction(data: z.infer<typeof TransactionSchema>) {
  const validated = TransactionSchema.parse(data);

  const { data: newTransaction, error: txError } = await supabase
    .from('transactions')
    .insert({
      student_id: validated.studentId,
      amount: validated.amount,
      type: validated.type,
      description: validated.description || null,
      month_period: validated.monthPeriod,
    })
    .select()
    .single();

  if (txError) throw new Error(txError.message);

  // Log the action to audit_logs
  await supabase
    .from('audit_logs')
    .insert({
      action: 'TRANSACTION_ADDED',
      user_id: 'system',
      details: { transactionId: newTransaction.id, ...validated },
    });

  revalidatePath('/');
  return newTransaction;
}

export async function getRecentTransactions(limit = 10): Promise<TransactionWithStudent[]> {
  const { data, error } = await supabase
    .from('transactions')
    .select('id, amount, type, description, month_period, created_at, students(name, last_four)')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error fetching recent transactions:', error);
    return [];
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (data as any[] || []).map((tx: any) => ({
    id: tx.id as string,
    amount: Number(tx.amount),
    type: tx.type as 'CREDIT' | 'DEBIT',
    description: tx.description as string | null,
    month_period: tx.month_period as string,
    created_at: tx.created_at as string,
    student: tx.students
      ? { name: tx.students.name as string, last_four: tx.students.last_four as string }
      : null,
  }));
}

export async function getMonthlyBreakdown(months = 6): Promise<MonthlyBreakdown[]> {
  const results: MonthlyBreakdown[] = [];
  const now = new Date();

  for (let i = 0; i < months; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const startOfMonth = d.toISOString().split('T')[0];
    const endOfMonth = new Date(d.getFullYear(), d.getMonth() + 1, 0).toISOString().split('T')[0];

    const label = d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    const { data } = await supabase
      .from('transactions')
      .select('amount')
      .eq('type', 'CREDIT')
      .gte('month_period', startOfMonth)
      .lte('month_period', endOfMonth);

    const total = data?.reduce((sum, tx) => sum + Number(tx.amount), 0) || 0;

    results.push({ month: startOfMonth, label, total });
  }

  return results;
}

export async function getDashboardStats(): Promise<DashboardStatsData> {
  // Total students
  const { count: totalStudents } = await supabase
    .from('students')
    .select('*', { count: 'exact', head: true });

  // Current month boundaries
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0];

  // Distinct students who paid this month
  const { data: paidData } = await supabase
    .from('transactions')
    .select('student_id')
    .eq('type', 'CREDIT')
    .gte('month_period', startOfMonth)
    .lte('month_period', endOfMonth);

  const uniquePaidStudents = new Set(paidData?.map(tx => tx.student_id) || []);
  const paidStudentsCount = uniquePaidStudents.size;

  // Total funds (all credits - all debits)
  const { data: creditData } = await supabase
    .from('transactions')
    .select('amount')
    .eq('type', 'CREDIT');

  const { data: debitData } = await supabase
    .from('transactions')
    .select('amount')
    .eq('type', 'DEBIT');

  const totalCredits = creditData?.reduce((sum, tx) => sum + Number(tx.amount), 0) || 0;
  const totalDebits = debitData?.reduce((sum, tx) => sum + Number(tx.amount), 0) || 0;
  const totalFunds = totalCredits - totalDebits;

  return {
    totalStudents: totalStudents || 0,
    paidStudentsCount,
    unpaidStudentsCount: (totalStudents || 0) - paidStudentsCount,
    totalFunds,
  };
}
