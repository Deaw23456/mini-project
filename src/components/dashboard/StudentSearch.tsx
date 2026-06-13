'use client';

import { useState, useEffect, useRef } from 'react';
import { Search, User, Plus, X } from 'lucide-react';
import { getStudentsByLastFour } from '@/lib/actions/student-actions';

interface StudentResult {
  id: string;
  name: string;
  lastFour: string;
  full_student_id: string;
  _count?: {
    transactions: number;
  };
}

interface StudentSearchProps {
  onAddPayment?: (student: StudentResult) => void;
}

export default function StudentSearch({ onAddPayment }: StudentSearchProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<StudentResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const search = async () => {
      if (query.length < 1) {
        setResults([]);
        return;
      }
      setLoading(true);
      try {
        const data = await getStudentsByLastFour(query);
        setResults(data as StudentResult[]);
      } catch (error) {
        console.error('Search failed:', error);
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(search, 300);
    return () => clearTimeout(timer);
  }, [query]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <div className="relative w-full max-w-md" ref={containerRef}>
      <div className="relative">
        <Search
          className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors duration-200 ${
            isFocused ? 'text-[var(--accent-indigo)]' : 'text-[var(--text-muted)]'
          }`}
        />
        <input
          id="student-search-input"
          type="text"
          placeholder="Search by student ID (last 4 digits)..."
          className="w-full pl-10 pr-10 py-2.5 rounded-xl text-sm
            bg-[var(--bg-secondary)] border border-[var(--border-glass)]
            text-[var(--text-primary)] placeholder:text-[var(--text-muted)]
            focus:border-[var(--accent-indigo)] focus:shadow-[var(--glow-purple)]
            transition-all duration-300"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          maxLength={4}
        />
        {query && (
          <button
            onClick={() => { setQuery(''); setResults([]); }}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {isFocused && results.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 glass-solid rounded-xl shadow-2xl z-50 overflow-hidden animate-slide-down">
          {results.map((student, i) => (
            <div
              key={student.id}
              className="flex items-center justify-between p-3.5 hover:bg-white/5 cursor-pointer border-b border-[var(--border-glass)] last:border-0 transition-colors duration-150"
              style={{ animationDelay: `${i * 50}ms` }}
            >
              <div className="flex items-center gap-3">
                <div className="bg-[var(--accent-indigo)]/10 p-2 rounded-lg">
                  <User className="w-4 h-4 text-[var(--accent-indigo)]" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">{student.name}</p>
                  <p className="text-xs text-[var(--text-muted)]">
                    ID: ...{student.lastFour}
                    {student._count && (
                      <span className="ml-2 text-[var(--text-muted)]">
                        · {student._count.transactions} txns
                      </span>
                    )}
                  </p>
                </div>
              </div>
              {onAddPayment && (
                <button
                  onClick={(e) => { e.stopPropagation(); onAddPayment(student); }}
                  className="flex items-center gap-1 text-xs font-medium text-[var(--accent-green)] hover:text-emerald-300 transition-colors px-2 py-1 rounded-md hover:bg-[var(--accent-green)]/10"
                >
                  <Plus className="w-3 h-3" />
                  Add Payment
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {isFocused && loading && (
        <div className="absolute top-full left-0 right-0 mt-2 p-4 glass-solid rounded-xl shadow-2xl z-50 animate-slide-down">
          <div className="flex items-center justify-center gap-2">
            <div className="w-4 h-4 border-2 border-[var(--accent-indigo)]/30 border-t-[var(--accent-indigo)] rounded-full animate-spin" />
            <span className="text-sm text-[var(--text-muted)]">Searching...</span>
          </div>
        </div>
      )}

      {isFocused && !loading && query.length > 0 && results.length === 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 p-4 glass-solid rounded-xl shadow-2xl z-50 text-center animate-slide-down">
          <p className="text-sm text-[var(--text-muted)]">No students found for &quot;{query}&quot;</p>
        </div>
      )}
    </div>
  );
}
