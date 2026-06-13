// ─── Centralized Type Definitions ────────────────────────────────────────────
// Single source of truth for all shared types across the application.
// Derived from the Supabase schema (supabase_schema.sql).

export type TransactionType = 'CREDIT' | 'DEBIT';

// ─── Student ─────────────────────────────────────────────────────────────────

export interface Student {
  id: string;
  full_student_id: string;
  last_four: string;
  name: string;
  email: string | null;
  created_at: string;
}

/** Student with computed transaction count — used by search & list views */
export interface StudentResult {
  id: string;
  name: string;
  lastFour: string;
  email: string | null;
  full_student_id: string;
  transactionCount: number;
}

// ─── Transaction ─────────────────────────────────────────────────────────────

export interface Transaction {
  id: string;
  student_id: string;
  amount: number;
  type: TransactionType;
  description: string | null;
  month_period: string;
  created_at: string;
  updated_at: string;
}

/** Transaction joined with its parent student — used by the recent list */
export interface TransactionWithStudent {
  id: string;
  amount: number;
  type: TransactionType;
  description: string | null;
  month_period: string;
  created_at: string;
  student: { name: string; last_four: string } | null;
}

// ─── Aggregations ────────────────────────────────────────────────────────────

export interface MonthlyBreakdown {
  month: string;
  label: string;
  total: number;
}

export interface DashboardStats {
  totalStudents: number;
  paidStudentsCount: number;
  unpaidStudentsCount: number;
  totalFunds: number;
}

// ─── Form / Action payloads ──────────────────────────────────────────────────

export interface AddTransactionPayload {
  studentId: string;
  amount: number;
  type: TransactionType;
  description?: string;
  monthPeriod: string;
}

// ─── Server Action result wrapper ────────────────────────────────────────────

export type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string };
