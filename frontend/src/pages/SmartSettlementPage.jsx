import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Sparkles,
  Scale,
  Users,
  ShieldCheck,
} from 'lucide-react';
import AppLayout from '../components/AppLayout';
import AvatarSticker from '../components/AvatarSticker';
import {
  useEquiBalance,
  computeShares,
  formatINR,
  toPaise,
  fromPaise,
} from '../context/EquiBalanceContext';

function normalizeId(val) {
  return String(val ?? '').trim().toLowerCase();
}

export default function SmartSettlementPage() {
  const {
    user,
    groups,
    activeGroup,
    selectedGroupId,
    setSelectedGroupId,
    expenses,
    settlements,
    markSettlementCompleted,
    markSettlementPaid,
    confirmSettlement,
  } = useEquiBalance();

  const [busyKey, setBusyKey] = useState(null);
  const [statusNotice, setStatusNotice] = useState('');
  const [statusError, setStatusError] = useState('');

  const currentGroup = useMemo(
    () =>
      groups.find((g) => String(g.id) === String(selectedGroupId)) ||
      activeGroup ||
      groups[0],
    [groups, selectedGroupId, activeGroup]
  );

  const currentUserId = user?.userId ?? user?.id ?? '';
  const currentUserEmail = normalizeId(user?.email);

  const isSamePerson = (personId, personEmail) => {
    const idMatch =
      currentUserId &&
      personId &&
      String(currentUserId) === String(personId);
    const emailMatch =
      currentUserEmail &&
      personEmail &&
      normalizeId(personEmail) === currentUserEmail;
    return Boolean(idMatch || emailMatch);
  };

  const groupExpenses = useMemo(
    () =>
      expenses.filter(
        (e) => String(e.groupId) === String(currentGroup?.id)
      ),
    [expenses, currentGroup?.id]
  );

  const groupSettlements = useMemo(
    () =>
      (settlements || []).filter(
        (s) => String(s.groupId) === String(currentGroup?.id)
      ),
    [settlements, currentGroup?.id]
  );

  const groupCompletedSettlements = useMemo(
    () =>
      groupSettlements.filter(
        (s) => String(s.status || '').toUpperCase() === 'COMPLETED'
      ),
    [groupSettlements]
  );

  const members = currentGroup?.members || [];

  // Calculate net balances & minimum transfers in exact paise
  const { memberBalances, suggestedTransfers, totalPendingPaise } = useMemo(() => {
    const paid = {};
    const share = {};
    const net = {};

    for (const m of members) {
      paid[m.id] = 0;
      share[m.id] = 0;
      net[m.id] = 0;
    }

    // 1. Apply expenses
    for (const exp of groupExpenses) {
      const pId = exp.paidById;
      const amtPaise = toPaise(exp.amount);
      paid[pId] = (paid[pId] || 0) + amtPaise;
      net[pId] = (net[pId] || 0) + amtPaise;

      const participants =
        exp.participantIds?.length > 0
          ? exp.participantIds
          : members.map((m) => m.id);

      const calc = computeShares({
        amount: exp.amount,
        splitType: exp.splitType || 'EQUAL',
        participantIds: participants,
        customShares: exp.customShares || {},
      });

      if (calc.valid) {
        for (const pid of participants) {
          const sPaise = toPaise(calc.shares[pid] || 0);
          share[pid] = (share[pid] || 0) + sPaise;
          net[pid] = (net[pid] || 0) - sPaise;
        }
      }
    }

    // 2. Apply completed settlements
    for (const st of groupCompletedSettlements) {
      const amtPaise = toPaise(st.amount);
      if (amtPaise <= 0) continue;
      net[st.fromId] = (net[st.fromId] || 0) + amtPaise;
      net[st.toId] = (net[st.toId] || 0) - amtPaise;
    }

    const balances = members.map((m) => ({
      ...m,
      paid: fromPaise(paid[m.id] || 0),
      share: fromPaise(share[m.id] || 0),
      netPaise: net[m.id] || 0,
      net: fromPaise(net[m.id] || 0),
    }));

    // 3. Greedy minimum-transfer matching
    const debtors = balances
      .filter((b) => b.netPaise < 0)
      .map((b) => ({ ...b, remaining: Math.abs(b.netPaise) }))
      .sort((a, b) => b.remaining - a.remaining);

    const creditors = balances
      .filter((b) => b.netPaise > 0)
      .map((b) => ({ ...b, remaining: b.netPaise }))
      .sort((a, b) => b.remaining - a.remaining);

    const transfers = [];
    let i = 0;
    let j = 0;
    let pendingSum = 0;

    while (i < debtors.length && j < creditors.length) {
      const d = debtors[i];
      const c = creditors[j];
      const amt = Math.min(d.remaining, c.remaining);

      if (amt > 0) {
        pendingSum += amt;
        transfers.push({
          id: `${currentGroup?.id}-${d.id}-${c.id}-${amt}`,
          fromId: d.id,
          fromName: d.name,
          fromEmail: d.email,
          fromSticker: d.avatarSticker,
          toId: c.id,
          toName: c.name,
          toEmail: c.email,
          toSticker: c.avatarSticker,
          amount: fromPaise(amt),
        });
      }

      d.remaining -= amt;
      c.remaining -= amt;
      if (d.remaining === 0) i += 1;
      if (c.remaining === 0) j += 1;
    }

    return {
      memberBalances: balances,
      suggestedTransfers: transfers,
      totalPendingPaise: pendingSum,
    };
  }, [members, groupExpenses, groupCompletedSettlements, currentGroup?.id]);

  // Match each suggested transfer with its backend/context settlement record
  const activeTransfers = useMemo(() => {
    return suggestedTransfers.map((tr) => {
      const match = groupSettlements.find(
        (s) =>
          String(s.fromId) === String(tr.fromId) &&
          String(s.toId) === String(tr.toId) &&
          String(s.status || '').toUpperCase() !== 'COMPLETED'
      );
      return {
        ...tr,
        settlementRecord: match || null,
        settlementStatus: String(match?.status || 'UNPAID').toUpperCase(),
      };
    });
  }, [suggestedTransfers, groupSettlements]);

  const handleMarkPaid = async (tr) => {
    if (!currentGroup) return;
    setStatusError('');
    setStatusNotice('');
    setBusyKey(`pay-${tr.id}`);

    try {
      if (typeof markSettlementPaid === 'function') {
        await markSettlementPaid(currentGroup.id, {
          fromUserId: tr.fromId,
          toUserId: tr.toId,
          amount: tr.amount,
        });
      } else if (typeof markSettlementCompleted === 'function') {
        await markSettlementCompleted(
          tr.id,
          currentGroup.id,
          tr.fromId,
          tr.toId,
          tr.amount
        );
      }
      setStatusNotice(
        `Payment recorded for ${tr.fromName} → ${tr.toName}. Awaiting confirmation from ${tr.toName}.`
      );
    } catch (err) {
      setStatusError(err?.message || 'Unable to record payment.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleConfirmReceipt = async (tr) => {
    if (!currentGroup || !tr.settlementRecord?.id) return;
    setStatusError('');
    setStatusNotice('');
    setBusyKey(`confirm-${tr.id}`);

    try {
      if (typeof confirmSettlement === 'function') {
        await confirmSettlement(currentGroup.id, tr.settlementRecord.id);
      } else if (typeof markSettlementCompleted === 'function') {
        await markSettlementCompleted(
          tr.settlementRecord.id,
          currentGroup.id,
          tr.fromId,
          tr.toId,
          tr.amount
        );
      }
      setStatusNotice(
        `Settlement confirmed for ${tr.fromName} → ${tr.toName}. Moved to Completed Settlements.`
      );
    } catch (err) {
      setStatusError(err?.message || 'Unable to confirm receipt.');
    } finally {
      setBusyKey(null);
    }
  };

  const memberById = useMemo(() => {
    const map = {};
    for (const m of members) map[m.id] = m;
    return map;
  }, [members]);

  return (
    <AppLayout>
      {/* Coastal Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F8E9A9]/75 text-[#285B66] font-label text-xs font-bold px-3 py-1 mb-2">
            <Sparkles className="w-3.5 h-3.5 text-[#D97A68]" />
            <span>Minimum-Transfer Engine</span>
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-[#285B66]">
            Smart Settlement
          </h1>
          <p className="text-sm text-[#285B66]/75 mt-1">
            Optimized transfers with two-party receipt confirmation.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Users className="w-4 h-4 text-[#285B66]/60" />
          <select
            value={currentGroup?.id || ''}
            onChange={(e) => setSelectedGroupId(e.target.value)}
            className="rounded-2xl bg-[#FFFCF5] border border-[#285B66]/20 px-4 py-2.5 text-sm font-label font-bold text-[#285B66] outline-none focus:border-[#285B66] shadow-xs"
          >
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {statusNotice && (
        <div className="mb-5 rounded-2xl bg-[#E3F3EC] border border-[#B8DCCB] px-4 py-3 text-xs sm:text-sm font-semibold text-[#24664E]">
          {statusNotice}
        </div>
      )}

      {statusError && (
        <div className="mb-5 rounded-2xl bg-[#F3A99A]/35 border border-[#E07A67]/50 px-4 py-3 text-xs sm:text-sm font-semibold text-[#8A3222]">
          {statusError}
        </div>
      )}

      {/* Top Status Banner */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className={`rounded-3xl p-6 mb-7 border shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
          activeTransfers.length === 0
            ? 'bg-[#E3F3EC] border-[#B8DCCB]'
            : 'bg-[#FFFCF5] border-[#285B66]/12'
        }`}
      >
        <div className="flex items-center gap-4">
          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
              activeTransfers.length === 0
                ? 'bg-[#B8DCCB] text-[#24664E]'
                : 'bg-[#F3A99A]/45 text-[#8A3222]'
            }`}
          >
            {activeTransfers.length === 0 ? (
              <CheckCircle2 className="w-6 h-6" />
            ) : (
              <Scale className="w-6 h-6" />
            )}
          </div>
          <div>
            <h2 className="font-heading text-xl font-bold text-[#285B66]">
              {activeTransfers.length === 0
                ? 'All balances are settled'
                : `${activeTransfers.length} pending transfer${
                    activeTransfers.length === 1 ? '' : 's'
                  }`}
            </h2>
            <p className="text-xs sm:text-sm text-[#285B66]/75 mt-0.5">
              {activeTransfers.length === 0
                ? `No outstanding dues remain in ${currentGroup?.name}.`
                : `Total remaining to settle: ${formatINR(fromPaise(totalPendingPaise))}`}
            </p>
          </div>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFCF5]/90 border border-[#285B66]/12 px-3.5 py-1.5 font-label text-xs font-bold text-[#285B66]">
          <ShieldCheck className="w-4 h-4 text-[#3B8A6E]" />
          <span>Recipient-verified</span>
        </div>
      </motion.div>

      {/* Pending / Suggested Transfers */}
      <section className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-1 mb-4">
          <h3 className="font-heading text-xl font-bold text-[#285B66]">
            Pending Transfers
          </h3>
          <p className="text-xs text-[#285B66]/65">
            Transfers stay active until the recipient confirms receipt.
          </p>
        </div>

        {activeTransfers.length === 0 ? (
          <div className="rounded-3xl bg-[#FFFCF5] border border-[#285B66]/12 p-8 text-center shadow-xs">
            <p className="font-heading text-lg font-bold text-[#24664E]">
              All balances are settled.
            </p>
            <p className="text-xs text-[#285B66]/70 mt-1">
              Add a new expense anytime and EquiBalance will recalculate automatically.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AnimatePresence>
              {activeTransfers.map((tr) => {
                const isSender = isSamePerson(tr.fromId, tr.fromEmail);
                const isReceiver = isSamePerson(tr.toId, tr.toEmail);
                const isPendingConfirmation = tr.settlementStatus === 'PENDING';
                const isPaying = busyKey === `pay-${tr.id}`;
                const isConfirming = busyKey === `confirm-${tr.id}`;

                return (
                  <motion.div
                    key={tr.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    className="rounded-3xl bg-[#FFFCF5] border border-[#285B66]/15 p-5 shadow-xs hover:shadow-md transition flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between gap-3 mb-4">
                      {/* Payer */}
                      <div className="flex flex-col items-center text-center min-w-[74px]">
                        <AvatarSticker
                          size="md"
                          stickerId={
                            normalizeId(tr.fromEmail) === currentUserEmail
                              ? user?.avatarSticker || tr.fromSticker
                              : tr.fromSticker
                          }
                        />
                        <span className="font-label text-xs font-bold text-[#285B66] mt-1.5">
                          {tr.fromName}
                        </span>
                        <span className="text-[10px] font-bold text-[#B84A39]">
                          Payer
                        </span>
                      </div>

                      {/* Animated Flow Arrow + Exact Amount */}
                      <div className="flex-1 flex flex-col items-center">
                        <span className="font-heading text-xl font-bold text-[#285B66]">
                          {formatINR(tr.amount)}
                        </span>
                        <div className="w-full flex items-center gap-1 my-1.5">
                          <div className="h-[2px] flex-1 bg-gradient-to-r from-[#F3A99A] to-[#8CCED5] rounded-full" />
                          <motion.div
                            animate={{ x: [0, 4, 0] }}
                            transition={{ repeat: Infinity, duration: 1.8 }}
                          >
                            <ArrowRight className="w-4 h-4 text-[#285B66]" />
                          </motion.div>
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-label text-[10px] font-bold ${
                            isPendingConfirmation
                              ? 'bg-[#F8E9A9] text-[#6B5400]'
                              : 'bg-[#F3A99A]/35 text-[#8A3222]'
                          }`}
                        >
                          <Clock className="w-3 h-3" />
                          {isPendingConfirmation
                            ? 'Pending Confirmation'
                            : 'Awaiting Payment'}
                        </span>
                      </div>

                      {/* Receiver */}
                      <div className="flex flex-col items-center text-center min-w-[74px]">
                        <AvatarSticker
                          size="md"
                          stickerId={
                            normalizeId(tr.toEmail) === currentUserEmail
                              ? user?.avatarSticker || tr.toSticker
                              : tr.toSticker
                          }
                        />
                        <span className="font-label text-xs font-bold text-[#285B66] mt-1.5">
                          {tr.toName}
                        </span>
                        <span className="text-[10px] font-bold text-[#24664E]">
                          Recipient
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {!isPendingConfirmation && isSender && (
                        <button
                          type="button"
                          disabled={isPaying}
                          onClick={() => handleMarkPaid(tr)}
                          className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#285B66] hover:bg-[#1d454e] disabled:opacity-60 text-[#FFFCF5] font-label text-xs sm:text-sm font-bold py-3 transition cursor-pointer"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>
                            {isPaying ? 'Recording Payment...' : 'Mark as Paid'}
                          </span>
                        </button>
                      )}

                      {!isPendingConfirmation && !isSender && (
                        <div className="w-full rounded-2xl bg-[#F4E8D3]/70 text-[#285B66]/80 font-label text-xs font-semibold py-3 px-4 text-center">
                          Awaiting payment from {tr.fromName}
                        </div>
                      )}

                      {isPendingConfirmation && isReceiver && (
                        <button
                          type="button"
                          disabled={isConfirming}
                          onClick={() => handleConfirmReceipt(tr)}
                          className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#24664E] hover:bg-[#1b4f3c] disabled:opacity-60 text-[#FFFCF5] font-label text-xs sm:text-sm font-bold py-3 transition cursor-pointer"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>
                            {isConfirming
                              ? 'Confirming Receipt...'
                              : 'Confirm Receipt'}
                          </span>
                        </button>
                      )}

                      {isPendingConfirmation && !isReceiver && (
                        <div className="w-full rounded-2xl bg-[#F8E9A9]/65 text-[#6B5400] font-label text-xs font-semibold py-3 px-4 text-center">
                          {isSender
                            ? `Payment sent • Awaiting confirmation from ${tr.toName}`
                            : `Awaiting receipt confirmation from ${tr.toName}`}
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </section>

      {/* Member Net Balances Breakdown */}
      <section className="mb-8">
        <h3 className="font-heading text-xl font-bold text-[#285B66] mb-4">
          Member Net Balances
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {memberBalances.map((b) => (
            <div
              key={b.id}
              className="rounded-3xl bg-[#FFFCF5] border border-[#285B66]/12 p-5 shadow-xs"
            >
              <div className="flex items-center gap-3 mb-3">
                <AvatarSticker
                  size="md"
                  stickerId={
                    normalizeId(b.email) === currentUserEmail
                      ? user?.avatarSticker || b.avatarSticker
                      : b.avatarSticker
                  }
                />
                <span className="font-heading font-bold text-base text-[#285B66]">
                  {b.name}
                </span>
              </div>
              <div className="space-y-1 text-xs font-medium text-[#285B66]/75">
                <div className="flex justify-between">
                  <span>Total Paid</span>
                  <span className="font-bold text-[#285B66]">
                    {formatINR(b.paid)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Total Share</span>
                  <span className="font-bold text-[#285B66]">
                    {formatINR(b.share)}
                  </span>
                </div>
                <div className="pt-2 border-t border-[#F4E8D3] flex justify-between font-label font-bold">
                  <span>Net</span>
                  <span
                    className={
                      b.netPaise === 0
                        ? 'text-[#285B66]/70'
                        : b.netPaise > 0
                        ? 'text-[#24664E]'
                        : 'text-[#B84A39]'
                    }
                  >
                    {b.netPaise === 0
                      ? 'Settled'
                      : b.netPaise > 0
                      ? `+${formatINR(b.net)}`
                      : `-${formatINR(Math.abs(b.net))}`}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Completed Settlements Log */}
      {groupCompletedSettlements.length > 0 && (
        <section>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-1 mb-3">
            <h3 className="font-heading text-xl font-bold text-[#285B66]">
              Completed Settlements
            </h3>
            <p className="text-xs text-[#285B66]/65">
              Verified transfers confirmed by the recipient.
            </p>
          </div>
          <div className="rounded-3xl bg-[#FFFCF5] border border-[#285B66]/12 divide-y divide-[#F4E8D3] shadow-xs overflow-hidden">
            {groupCompletedSettlements.map((st) => (
              <div
                key={st.id}
                className="px-5 py-3.5 flex items-center justify-between gap-3"
              >
                <div className="text-sm font-semibold text-[#285B66]">
                  {memberById[st.fromId]?.name || st.fromId} →{' '}
                  {memberById[st.toId]?.name || st.toId}
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-heading font-bold text-[#285B66]">
                    {formatINR(st.amount)}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#B8DCCB] px-3 py-1 font-label text-[11px] font-bold text-[#24664E]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Settled
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </AppLayout>
  );
}
