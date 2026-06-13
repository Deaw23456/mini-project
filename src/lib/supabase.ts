import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// ─── Database Type Definitions (derived from supabase_schema.sql) ────────────

import type { TransactionType } from '@/lib/types';

export interface Database {
  public: {
    Tables: {
      students: {
        Row: {
          id: string;
          full_student_id: string;
          last_four: string;
          name: string;
          email: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          full_student_id: string;
          last_four: string;
          name: string;
          email?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          full_student_id?: string;
          last_four?: string;
          name?: string;
          email?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'transactions_student_id_fkey';
            columns: ['id'];
            isOneToOne: false;
            referencedRelation: 'transactions';
            referencedColumns: ['student_id'];
          }
        ];
      };
      transactions: {
        Row: {
          id: string;
          student_id: string;
          amount: number;
          type: TransactionType;
          description: string | null;
          month_period: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          student_id: string;
          amount: number;
          type?: TransactionType;
          description?: string | null;
          month_period: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          student_id?: string;
          amount?: number;
          type?: TransactionType;
          description?: string | null;
          month_period?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'transactions_student_id_fkey';
            columns: ['student_id'];
            isOneToOne: false;
            referencedRelation: 'students';
            referencedColumns: ['id'];
          }
        ];
      };
      audit_logs: {
        Row: {
          id: string;
          action: string;
          user_id: string;
          details: Record<string, unknown> | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          action: string;
          user_id: string;
          details?: Record<string, unknown> | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          action?: string;
          user_id?: string;
          details?: Record<string, unknown> | null;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      transaction_type: TransactionType;
    };
    CompositeTypes: Record<string, never>;
  };
}

// ─── Lazy Client Creation ────────────────────────────────────────────────────
// Uses a getter to avoid crashing at import time when env vars are missing.

let _client: SupabaseClient<Database> | null = null;

function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    console.warn(
      '⚠️  Missing Supabase environment variables.\n' +
      '   Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env'
    );
    return null;
  }

  return { url, key };
}

/**
 * Returns the shared Supabase client (lazily initialized).
 * If env vars are missing, returns a client with empty strings
 * that will gracefully fail on queries.
 */
export function getSupabase(): SupabaseClient<Database> {
  if (!_client) {
    const config = getSupabaseConfig();
    _client = createClient<Database>(
      config?.url ?? '',
      config?.key ?? ''
    );
  }
  return _client;
}

/** Check whether Supabase credentials are configured */
export function isSupabaseConfigured(): boolean {
  return !!(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
    process.env.NEXT_PUBLIC_SUPABASE_URL !== 'https://your-project-id.supabase.co'
  );
}

// Legacy export for backwards compat — prefer getSupabase()
export const supabase = getSupabase();
