'use client';

import { useState, useEffect, useTransition } from 'react';
import { X, CreditCard, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { addTransaction, getAllStudents } from '@/lib/actions/student-actions';

interface AddPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedStudentId?: string;
  preselectedStudentName?: string;
}

interface StudentOption {
  id: string;
  name: string;
  lastFour: string;
}

export default function AddPaymentModal({
  isOpen,
  onClose,
  preselectedStudentId,
  preselectedStudentName,
}: AddPaymentModalProps) {
  const [studentId, setStudentId] = useState(preselectedStudentId || '');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<'CREDIT' | 'DEBIT'>('CREDIT');
  const [description, setDescription] = useState('');
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [students, setStudents] = useState<StudentOption[]>([]);
  const [loadingStudents, setLoadingStudents] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setStudentId(preselectedStudentId || '');
      setAmount('');
      setType('CREDIT');
      setDescription('');
      setStatus('idle');
      setErrorMessage('');

      // Fetch student list for dropdown
      setLoadingStudents(true);
      getAllStudents()
        .then((data) => {
          setStudents(data.map(s => ({ id: s.id, name: s.name, lastFour: s.lastFour })));
        })
        .catch(() => setStudents([]))
        .finally(() => setLoadingStudents(false));
    }
  }, [isOpen, preselectedStudentId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!studentId || !amount) {
      setErrorMessage('Please fill in all required fields.');
      setStatus('error');
      return;
    }

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setErrorMessage('Amount must be a positive number.');
      setStatus('error');
      return;
    }

    const now = new Date();
    const monthPeriod = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;

    startTransition(async () => {
      try {
        await addTransaction({
          studentId,
          amount: parsedAmount,
          type,
          description: description || undefined,
          monthPeriod,
        });
        setStatus('success');
        setTimeout(() => {
          onClose();
        }, 1500);
      } catch (err) {
        setErrorMessage(err instanceof Error ? err.message : 'Something went wrong.');
        setStatus('error');
      }
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center modal-overlay animate-fade-in">
      <div
        className="glass-solid rounded-2xl w-full max-w-md mx-4 shadow-2xl animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[var(--border-glass)]">
          <div className="flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-[var(--accent-green)]" />
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              {preselectedStudentName
                ? `Payment for ${preselectedStudentName}`
                : 'Add Transaction'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/5 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Student Selector */}
          <div>
            <label htmlFor="modal-student" className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">
              Student *
            </label>
            <select
              id="modal-student"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl text-sm
                bg-[var(--bg-secondary)] border border-[var(--border-glass)]
                text-[var(--text-primary)]
                focus:border-[var(--accent-indigo)]
                transition-colors"
              disabled={isPending || loadingStudents}
            >
              <option value="">
                {loadingStudents ? 'Loading students...' : 'Select a student'}
              </option>
              {students.map(s => (
                <option key={s.id} value={s.id}>
                  {s.name} (ID: ...{s.lastFour})
                </option>
              ))}
            </select>
          </div>

          {/* Amount */}
          <div>
            <label htmlFor="modal-amount" className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">
              Amount (฿) *
            </label>
            <input
              id="modal-amount"
              type="number"
              min="0.01"
              step="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl text-sm
                bg-[var(--bg-secondary)] border border-[var(--border-glass)]
                text-[var(--text-primary)] placeholder:text-[var(--text-muted)]
                focus:border-[var(--accent-indigo)]
                transition-colors"
              disabled={isPending}
            />
          </div>

          {/* Type Toggle */}
          <div>
            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">
              Type *
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setType('CREDIT')}
                className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  type === 'CREDIT'
                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                    : 'bg-[var(--bg-secondary)] text-[var(--text-muted)] border border-[var(--border-glass)] hover:bg-white/5'
                }`}
                disabled={isPending}
              >
                Credit (+)
              </button>
              <button
                type="button"
                onClick={() => setType('DEBIT')}
                className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  type === 'DEBIT'
                    ? 'bg-red-500/15 text-red-400 border border-red-500/30'
                    : 'bg-[var(--bg-secondary)] text-[var(--text-muted)] border border-[var(--border-glass)] hover:bg-white/5'
                }`}
                disabled={isPending}
              >
                Debit (−)
              </button>
            </div>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="modal-description" className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">
              Description
            </label>
            <input
              id="modal-description"
              type="text"
              placeholder="e.g. Monthly class fund payment"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl text-sm
                bg-[var(--bg-secondary)] border border-[var(--border-glass)]
                text-[var(--text-primary)] placeholder:text-[var(--text-muted)]
                focus:border-[var(--accent-indigo)]
                transition-colors"
              disabled={isPending}
            />
          </div>

          {/* Status Messages */}
          {status === 'error' && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20 animate-slide-down">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <p className="text-sm text-red-400">{errorMessage}</p>
            </div>
          )}

          {status === 'success' && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 animate-slide-down">
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
              <p className="text-sm text-emerald-400">Transaction added successfully!</p>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={isPending || status === 'success'}
            className="w-full py-3 rounded-xl text-sm font-semibold transition-all duration-200
              bg-gradient-to-r from-indigo-500 to-purple-500
              hover:from-indigo-400 hover:to-purple-400
              text-white shadow-lg shadow-indigo-500/20
              disabled:opacity-50 disabled:cursor-not-allowed
              flex items-center justify-center gap-2"
          >
            {isPending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Processing...
              </>
            ) : status === 'success' ? (
              <>
                <CheckCircle className="w-4 h-4" />
                Done!
              </>
            ) : (
              'Submit Transaction'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
