
import { useEffect, useState } from 'react';
import {
  Plus,
  Trash2,
  Receipt,
  AlertCircle,
  CheckCircle2,
  X,
} from 'lucide-react';
import { expensesApi } from '../api/expensesApi';
import { formatCurrency, formatShortDate, getInitials } from '../utils/formatters';

function getMemberId(member, index) {
  return String(member.userId ?? member.id ?? index);
}

function getMemberName(member, index) {
  return member.fullName || member.name || member.email || `Member ${index + 1}`;
}

export default function ExpensesTab({ spaceId, members, expenses, onRefresh }) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [paidById, setPaidById] = useState('');
  const [splitType, setSplitType] = useState('EQUAL');
  const [selectedIds, setSelectedIds] = useState([]);
  const [exactShares, setExactShares] = useState({});
  const [percentShares, setPercentShares] = useState({});

  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    if (!members.length) return;
    const defaultPayer = getMemberId(members[0], 0);
    const allIds = members.map((m, i) => getMemberId(m, i));

    setPaidById((prev) => prev || defaultPayer);
    setSelectedIds((prev) => (prev.length ? prev : allIds));
    setExactShares((prev) => {
      if (Object.keys(prev).length) return prev;
      const next = {};
      allIds.forEach((id) => {
        next[id] = '';
      });
      return next;
    });
    setPercentShares((prev) => {
      if (Object.keys(prev).length) return prev;
      const evenPct = (100 / allIds.length).toFixed(2);
      const next = {};
      allIds.forEach((id, idx) => {
        next[id] = idx === allIds.length - 1
          ? (100 - Number(evenPct) * (allIds.length - 1)).toFixed(2)
          : evenPct;
      });
      return next;
    });
  }, [members]);

  const toggleParticipant = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const parsedTotal = Number(amount || 0);

  const exactSum = selectedIds.reduce(
    (acc, id) => acc + Number(exactShares[id] || 0),
    0
  );

  const percentSum = selectedIds.reduce(
    (acc, id) => acc + Number(percentShares[id] || 0),
    0
  );

  const handleCreateExpense = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!title.trim()) {
      setFormError('Please enter a short description for this expense.');
      return;
    }

    if (!parsedTotal || parsedTotal <= 0) {
      setFormError('Enter a valid expense amount greater than zero.');
      return;
    }

    if (!paidById) {
      setFormError('Select who paid for this expense.');
      return;
    }

    if (!selectedIds.length) {
      setFormError('Select at least one member to share this expense.');
      return;
    }

    let allocations = [];

    if (splitType === 'EQUAL') {
      const baseShare = Number((parsedTotal / selectedIds.length).toFixed(2));
      let running = 0;
      allocations = selectedIds.map((id, idx) => {
        const shareAmount =
          idx === selectedIds.length - 1
            ? Number((parsedTotal - running).toFixed(2))
            : baseShare;
        running = Number((running + shareAmount).toFixed(2));
        return {
          userId: Number(id),
          amount: shareAmount,
        };
      });
    } else if (splitType === 'EXACT') {
      if (Math.abs(exactSum - parsedTotal) > 0.02) {
        setFormError(
          `Exact split total (${formatCurrency(exactSum)}) must match the expense amount (${formatCurrency(parsedTotal)}).`
        );
        return;
      }
      allocations = selectedIds.map((id) => ({
        userId: Number(id),
        amount: Number(Number(exactShares[id] || 0).toFixed(2)),
      }));
    } else if (splitType === 'PERCENTAGE') {
      if (Math.abs(percentSum - 100) > 0.02) {
        setFormError(
          `Percentage shares must total 100% (currently ${percentSum.toFixed(2)}%).`
        );
        return;
      }
      allocations = selectedIds.map((id) => {
        const pct = Number(percentShares[id] || 0);
        return {
          userId: Number(id),
          percentage: pct,
          amount: Number(((parsedTotal * pct) / 100).toFixed(2)),
        };
      });
    }

    setSubmitting(true);
    try {
      await expensesApi.createExpense(spaceId, {
        title: title.trim(),
        amount: Number(parsedTotal.toFixed(2)),
        paidByUserId: Number(paidById),
        splitType,
        allocations,
      });
      setTitle('');
      setAmount('');
      setFormError('');
      setIsFormOpen(false);
      if (onRefresh) {
        await onRefresh();
      }
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        (typeof err.response?.data === 'string' ? err.response.data : null) ||
        'Could not save this expense.';
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteExpense = async (expenseId) => {
    setDeletingId(expenseId);
    try {
      await expensesApi.deleteExpense(spaceId, expenseId);
      if (onRefresh) {
        await onRefresh();
      }
    } catch {
      setFormError('Could not delete that expense right now.');
    } finally {
      setDeletingId(null);
    }
  };

  const resolveMemberLabel = (userId) => {
    const found = members.find((m, idx) => getMemberId(m, idx) === String(userId));
    if (found) {
      const index = members.indexOf(found);
      return getMemberName(found, index);
    }
    return `Member #${userId}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-editorial text-2xl text-[#2B2826]">Expense Allocations</h2>
          <p className="text-xs sm:text-sm text-[#6E675F]">
            Record shared bills and allocate amounts equally, by exact rupee value, or by percentage.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFormError('');
            setIsFormOpen((prev) => !prev);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#4A7C59] hover:bg-[#3D684A] text-[#FDFBF7] font-semibold text-sm px-4 py-2.5 shadow-xs transition cursor-pointer shrink-0"
        >
          {isFormOpen ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{isFormOpen ? 'Close Composer' : 'Add Expense'}</span>
        </button>
      </div>

      {isFormOpen && (
        <form
          onSubmit={handleCreateExpense}
          className="rounded-3xl bg-[#F5EFE6]/90 border border-[#E8E0D4] p-6 space-y-5"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-editorial text-xl text-[#2B2826]">New Expense Allocation</h3>
            <span className="rounded-full bg-[#FBF1DC] text-[#7A5416] px-3 py-1 text-xs font-semibold">
              {splitType} SPLIT
            </span>
          </div>

          {formError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-2xl bg-[#F9E7E1] border border-[#EBC5B8] px-4 py-3 text-xs text-[#8F3E26]"
            >
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-[#C86D51]" />
              <span>{formError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="expense-title"
                className="block text-xs font-semibold uppercase tracking-wider text-[#5A534B] mb-1.5"
              >
                Description
              </label>
              <input
                id="expense-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Coastal cafe dinner, Grocery run"
                className="w-full rounded-2xl bg-[#FDFBF7] border border-[#DFD6C7] px-4 py-2.5 text-sm text-[#2B2826] focus:outline-none focus:border-[#4A7C59]"
              />
            </div>

            <div>
              <label
                htmlFor="expense-amount"
                className="block text-xs font-semibold uppercase tracking-wider text-[#5A534B] mb-1.5"
              >
                Total Amount (INR)
              </label>
              <input
                id="expense-amount"
                type="number"
                step="0.01"
                min="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full rounded-2xl bg-[#FDFBF7] border border-[#DFD6C7] px-4 py-2.5 text-sm text-[#2B2826] focus:outline-none focus:border-[#4A7C59]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="expense-payer"
                className="block text-xs font-semibold uppercase tracking-wider text-[#5A534B] mb-1.5"
              >
                Paid By
              </label>
              <select
                id="expense-payer"
                value={paidById}
                onChange={(e) => setPaidById(e.target.value)}
                className="w-full rounded-2xl bg-[#FDFBF7] border border-[#DFD6C7] px-4 py-2.5 text-sm text-[#2B2826] focus:outline-none focus:border-[#4A7C59]"
              >
                {members.map((member, idx) => {
                  const id = getMemberId(member, idx);
                  return (
                    <option key={id} value={id}>
                      {getMemberName(member, idx)}
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-[#5A534B] mb-1.5">
                Allocation Method
              </span>
              <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-[#FDFBF7] p-1 border border-[#DFD6C7]">
                {[
                  { key: 'EQUAL', label: 'Equal' },
                  { key: 'EXACT', label: 'Exact' },
                  { key: 'PERCENTAGE', label: 'Percent' },
                ].map((mode) => (
                  <button
                    key={mode.key}
                    type="button"
                    onClick={() => setSplitType(mode.key)}
                    className={`rounded-xl py-2 text-xs font-semibold transition cursor-pointer ${
                      splitType === mode.key
                        ? 'bg-[#E3EFE6] text-[#244630]'
                        : 'text-[#6E675F] hover:text-[#2B2826]'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#5A534B]">
                Shared Among ({selectedIds.length} selected)
              </span>

              {splitType === 'EXACT' && (
                <span
                  className={`text-xs font-semibold ${
                    Math.abs(exactSum - parsedTotal) <= 0.02
                      ? 'text-[#2E543A]'
                      : 'text-[#8F3E26]'
                  }`}
                >
                  Allocated: {formatCurrency(exactSum)} / {formatCurrency(parsedTotal)}
                </span>
              )}

              {splitType === 'PERCENTAGE' && (
                <span
                  className={`text-xs font-semibold ${
                    Math.abs(percentSum - 100) <= 0.02
                      ? 'text-[#2E543A]'
                      : 'text-[#8F3E26]'
                  }`}
                >
                  Total: {percentSum.toFixed(1)}% / 100%
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {members.map((member, idx) => {
                const id = getMemberId(member, idx);
                const label = getMemberName(member, idx);
                const checked = selectedIds.includes(id);

                const equalPreview =
                  checked && selectedIds.length > 0
                    ? formatCurrency(parsedTotal / selectedIds.length)
                    : null;

                return (
                  <div
                    key={id}
                    className={`rounded-2xl border p-3 flex items-center justify-between gap-3 transition ${
                      checked
                        ? 'bg-[#FDFBF7] border-[#C6DEC9]'
                        : 'bg-[#FDFBF7]/50 border-[#E8E0D4] opacity-70'
                    }`}
                  >
                    <label className="flex items-center gap-2.5 cursor-pointer min-w-0">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleParticipant(id)}
                        className="rounded accent-[#4A7C59] w-4 h-4 cursor-pointer"
                      />
                      <span className="w-7 h-7 rounded-full bg-[#EFEBF6] text-[#564675] text-xs font-bold flex items-center justify-center shrink-0">
                        {getInitials(label)}
                      </span>
                      <span className="text-sm font-medium text-[#2B2826] truncate">
                        {label}
                      </span>
                    </label>

                    {splitType === 'EQUAL' && checked && (
                      <span className="text-xs font-semibold text-[#2E543A] shrink-0">
                        {equalPreview}
                      </span>
                    )}

                    {splitType === 'EXACT' && checked && (
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={exactShares[id] ?? ''}
                        onChange={(e) =>
                          setExactShares((prev) => ({ ...prev, [id]: e.target.value }))
                        }
                        placeholder="₹ 0.00"
                        className="w-28 rounded-xl bg-[#F5EFE6] border border-[#DFD6C7] px-2.5 py-1.5 text-xs text-right font-semibold text-[#2B2826]"
                      />
                    )}

                    {splitType === 'PERCENTAGE' && checked && (
                      <div className="flex items-center gap-1 shrink-0">
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          max="100"
                          value={percentShares[id] ?? ''}
                          onChange={(e) =>
                            setPercentShares((prev) => ({ ...prev, [id]: e.target.value }))
                          }
                          placeholder="0"
                          className="w-20 rounded-xl bg-[#F5EFE6] border border-[#DFD6C7] px-2.5 py-1.5 text-xs text-right font-semibold text-[#2B2826]"
                        />
                        <span className="text-xs font-semibold text-[#6E675F]">%</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="rounded-2xl border border-[#E8E0D4] bg-[#FDFBF7] hover:bg-[#F5EFE6] px-4 py-2.5 text-sm font-semibold text-[#6E675F] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#4A7C59] hover:bg-[#3D684A] disabled:opacity-60 text-[#FDFBF7] px-5 py-2.5 text-sm font-semibold shadow-xs cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{submitting ? 'Saving...' : 'Save Expense'}</span>
            </button>
          </div>
        </form>
      )}

      {expenses.length === 0 ? (
        <div className="rounded-3xl bg-[#F5EFE6]/75 border border-[#E8E0D4] p-10 text-center">
          <div className="w-11 h-11 rounded-2xl bg-[#FBF1DC] border border-[#EAD4A5] flex items-center justify-center mx-auto mb-3">
            <Receipt className="w-5 h-5 text-[#D49A3A]" />
          </div>
          <h3 className="font-editorial text-xl text-[#2B2826] mb-1">No expenses recorded yet</h3>
          <p className="text-sm text-[#6E675F]">
            Click <strong>Add Expense</strong> above to log the first shared bill in this space.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {expenses.map((expense, idx) => {
            const expId = expense.id ?? idx;
            const payerName =
              expense.paidByName ||
              expense.paidBy?.fullName ||
              resolveMemberLabel(expense.paidByUserId ?? expense.paidById);

            return (
              <div
                key={expId}
                className="rounded-2xl bg-[#F5EFE6]/75 hover:bg-[#F5EFE6] border border-[#E8E0D4] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <h3 className="font-semibold text-base text-[#2B2826] truncate">
                      {expense.title || expense.description}
                    </h3>
                    {expense.splitType && (
                      <span className="rounded-full bg-[#EFEBF6] text-[#564675] px-2.5 py-0.5 text-[11px] font-semibold">
                        {expense.splitType}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#6E675F]">
                    Paid by <strong className="text-[#2B2826]">{payerName}</strong>
                    {expense.createdAt ? ` · ${formatShortDate(expense.createdAt)}` : ''}
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                  <span className="font-editorial text-xl text-[#2B2826]">
                    {formatCurrency(expense.amount)}
                  </span>

                  {expense.id != null && (
                    <button
                      type="button"
                      disabled={deletingId === expense.id}
                      onClick={() => handleDeleteExpense(expense.id)}
                      title="Delete expense"
                      className="w-8 h-8 rounded-xl border border-[#E8E0D4] bg-[#FDFBF7] hover:bg-[#F9E7E1] hover:border-[#EBC5B8] hover:text-[#8F3E26] text-[#6E675F] flex items-center justify-center transition cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
