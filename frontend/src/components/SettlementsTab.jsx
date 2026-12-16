import { useEffect, useState } from 'react';
import {
  Handshake,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Plus,
  X,
} from 'lucide-react';
import { balancesApi } from '../api/balancesApi';
import { formatCurrency, formatShortDate, getInitials } from '../utils/formatters';

function getMemberId(member, index) {
  return String(member.userId ?? member.id ?? index);
}

function getMemberName(member, index) {
  return member.fullName || member.name || member.email || `Member ${index + 1}`;
}

export default function SettlementsTab({
  spaceId,
  members,
  settlements,
  prefillSettlement,
  onClearPrefill,
  onRefresh,
}) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [fromUserId, setFromUserId] = useState('');
  const [toUserId, setToUserId] = useState('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');

  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (members.length >= 2) {
      setFromUserId((prev) => prev || getMemberId(members[0], 0));
      setToUserId((prev) => prev || getMemberId(members[1], 1));
    } else if (members.length === 1) {
      setFromUserId((prev) => prev || getMemberId(members[0], 0));
    }
  }, [members]);

  useEffect(() => {
    if (!prefillSettlement) return;
    setFromUserId(String(prefillSettlement.fromUserId));
    setToUserId(String(prefillSettlement.toUserId));
    setAmount(String(prefillSettlement.amount));
    setNote('Balanced via EquiBalance transfer suggestion');
    setFormError('');
    setIsFormOpen(true);
    if (onClearPrefill) {
      onClearPrefill();
    }
  }, [prefillSettlement, onClearPrefill]);

  const resolveMemberLabel = (userId) => {
    const found = members.find((m, idx) => getMemberId(m, idx) === String(userId));
    if (found) {
      const index = members.indexOf(found);
      return getMemberName(found, index);
    }
    return `Member #${userId}`;
  };

  const handleRecordSettlement = async (e) => {
    e.preventDefault();
    setFormError('');

    const parsedAmount = Number(amount || 0);

    if (!fromUserId || !toUserId) {
      setFormError('Select both the member paying and the member receiving.');
      return;
    }

    if (fromUserId === toUserId) {
      setFormError('Payer and receiver cannot be the same member.');
      return;
    }

    if (!parsedAmount || parsedAmount <= 0) {
      setFormError('Enter a settlement amount greater than zero.');
      return;
    }

    setSubmitting(true);
    try {
      await balancesApi.recordSettlement(spaceId, {
        fromUserId: Number(fromUserId),
        toUserId: Number(toUserId),
        amount: Number(parsedAmount.toFixed(2)),
        note: note.trim() || undefined,
      });
      setAmount('');
      setNote('');
      setFormError('');
      setIsFormOpen(false);
      if (onRefresh) {
        await onRefresh();
      }
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        (typeof err.response?.data === 'string' ? err.response.data : null) ||
        'Could not record this settlement right now.';
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-editorial text-2xl text-[#2B2826]">Settlements</h2>
          <p className="text-xs sm:text-sm text-[#6E675F]">
            Record completed transfers between space members to update automated net balances.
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
          <span>{isFormOpen ? 'Close Form' : 'Record Settlement'}</span>
        </button>
      </div>

      {isFormOpen && (
        <form
          onSubmit={handleRecordSettlement}
          className="rounded-3xl bg-[#F5EFE6]/90 border border-[#E8E0D4] p-6 space-y-5"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-editorial text-xl text-[#2B2826]">Record a Settlement</h3>
            <span className="rounded-full bg-[#E3EFE6] text-[#244630] px-3 py-1 text-xs font-semibold">
              Balance Adjustment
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
            <div>
              <label
                htmlFor="settle-from"
                className="block text-xs font-semibold uppercase tracking-wider text-[#5A534B] mb-1.5"
              >
                Paid By (Payer)
              </label>
              <select
                id="settle-from"
                value={fromUserId}
                onChange={(e) => setFromUserId(e.target.value)}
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
              <label
                htmlFor="settle-to"
                className="block text-xs font-semibold uppercase tracking-wider text-[#5A534B] mb-1.5"
              >
                Paid To (Receiver)
              </label>
              <select
                id="settle-to"
                value={toUserId}
                onChange={(e) => setToUserId(e.target.value)}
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
              <label
                htmlFor="settle-amount"
                className="block text-xs font-semibold uppercase tracking-wider text-[#5A534B] mb-1.5"
              >
                Amount (INR)
              </label>
              <input
                id="settle-amount"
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

          <div>
            <label
              htmlFor="settle-note"
              className="block text-xs font-semibold uppercase tracking-wider text-[#5A534B] mb-1.5"
            >
              Reference / Note <span className="font-normal text-[#9C948A]">(Optional)</span>
            </label>
            <input
              id="settle-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g., UPI transfer, Cash settled after dinner"
              className="w-full rounded-2xl bg-[#FDFBF7] border border-[#DFD6C7] px-4 py-2.5 text-sm text-[#2B2826] focus:outline-none focus:border-[#4A7C59]"
            />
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
              <span>{submitting ? 'Recording...' : 'Confirm Settlement'}</span>
            </button>
          </div>
        </form>
      )}

      {settlements.length === 0 ? (
        <div className="rounded-3xl bg-[#F5EFE6]/75 border border-[#E8E0D4] p-10 text-center">
          <div className="w-11 h-11 rounded-2xl bg-[#EFEBF6] border border-[#D4CBE6] flex items-center justify-center mx-auto mb-3">
            <Handshake className="w-5 h-5 text-[#7D6B9E]" />
          </div>
          <h3 className="font-editorial text-xl text-[#2B2826] mb-1">
            No settlements recorded yet
          </h3>
          <p className="text-sm text-[#6E675F]">
            When members reimburse each other, record the payment here to keep net balances accurate.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {settlements.map((item, idx) => {
            const fromName =
              item.fromUserName ||
              item.payerName ||
              item.fromUser?.fullName ||
              resolveMemberLabel(item.fromUserId ?? item.payerId);

            const toName =
              item.toUserName ||
              item.receiverName ||
              item.toUser?.fullName ||
              resolveMemberLabel(item.toUserId ?? item.receiverId);

            return (
              <div
                key={item.id ?? idx}
                className="rounded-2xl bg-[#F5EFE6]/75 border border-[#E8E0D4] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-[#E3EFE6] text-[#244630] font-bold text-xs flex items-center justify-center shrink-0">
                    {getInitials(fromName)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 text-sm">
                      <span className="font-semibold text-[#2B2826]">{fromName}</span>
                      <span className="text-xs text-[#6E675F]">settled with</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#4A7C59]" />
                      <span className="font-semibold text-[#2B2826]">{toName}</span>
                    </div>
                    <p className="text-xs text-[#6E675F] mt-0.5 truncate">
                      {item.note || 'Direct member transfer'}
                      {item.settledAt || item.createdAt
                        ? ` · ${formatShortDate(item.settledAt || item.createdAt)}`
                        : ''}
                    </p>
                  </div>
                </div>

                <span className="font-editorial text-xl text-[#2E543A] shrink-0">
                  {formatCurrency(item.amount)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
