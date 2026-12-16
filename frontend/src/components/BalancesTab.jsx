import { ArrowRight, CheckCircle2, Scale, Sparkles } from 'lucide-react';
import { formatCurrency, getInitials } from '../utils/formatters';

function computeMinimalTransfers(normalizedMembers) {
  const debtors = [];
  const creditors = [];

  normalizedMembers.forEach((m) => {
    const net = Number(m.netBalance.toFixed(2));
    if (net < -0.01) {
      debtors.push({ ...m, remaining: Math.abs(net) });
    } else if (net > 0.01) {
      creditors.push({ ...m, remaining: net });
    }
  });

  debtors.sort((a, b) => b.remaining - a.remaining);
  creditors.sort((a, b) => b.remaining - a.remaining);

  const transfers = [];
  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];
    const amount = Number(Math.min(debtor.remaining, creditor.remaining).toFixed(2));

    if (amount > 0) {
      transfers.push({
        fromUserId: debtor.userId,
        fromName: debtor.fullName,
        toUserId: creditor.userId,
        toName: creditor.fullName,
        amount,
      });
    }

    debtor.remaining = Number((debtor.remaining - amount).toFixed(2));
    creditor.remaining = Number((creditor.remaining - amount).toFixed(2));

    if (debtor.remaining <= 0.01) i += 1;
    if (creditor.remaining <= 0.01) j += 1;
  }

  return transfers;
}

export default function BalancesTab({ members, balances, onQuickSettle }) {
  const normalizedBalances = balances.map((item, idx) => {
    const userId = item.userId ?? item.memberId ?? item.id ?? idx;
    const matchedMember = members.find(
      (m) => String(m.userId ?? m.id) === String(userId)
    );
    const fullName =
      item.fullName ||
      item.memberName ||
      matchedMember?.fullName ||
      matchedMember?.email ||
      `Member ${idx + 1}`;

    const totalPaid = Number(item.totalPaid ?? item.paidAmount ?? 0);
    const totalShare = Number(item.totalShare ?? item.owedAmount ?? item.allocatedAmount ?? 0);
    const netBalance = Number(
      item.netBalance ?? item.balance ?? totalPaid - totalShare
    );

    return {
      userId,
      fullName,
      totalPaid,
      totalShare,
      netBalance,
    };
  });

  const suggestedTransfers = computeMinimalTransfers(normalizedBalances);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-editorial text-2xl text-[#2B2826]">
          Automated Balance Computation
        </h2>
        <p className="text-xs sm:text-sm text-[#6E675F] mt-1">
          Live net position computed from all allocated expenses and recorded settlements in this
          space.
        </p>
      </div>

      {normalizedBalances.length === 0 ? (
        <div className="rounded-3xl bg-[#F5EFE6]/75 border border-[#E8E0D4] p-10 text-center">
          <div className="w-11 h-11 rounded-2xl bg-[#E3EFE6] border border-[#C6DEC9] flex items-center justify-center mx-auto mb-3">
            <Scale className="w-5 h-5 text-[#4A7C59]" />
          </div>
          <h3 className="font-editorial text-xl text-[#2B2826] mb-1">No balances computed yet</h3>
          <p className="text-sm text-[#6E675F]">
            Add members and log at least one expense to see automated net balances here.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {normalizedBalances.map((row) => {
              const isCreditor = row.netBalance > 0.01;
              const isDebtor = row.netBalance < -0.01;

              let statusBadge = {
                label: 'Settled Up',
                classes: 'bg-[#F5EFE6] text-[#6E675F] border border-[#E8E0D4]',
              };
              let amountColor = 'text-[#2B2826]';
              let cardBorder = 'border-[#E8E0D4]';

              if (isCreditor) {
                statusBadge = {
                  label: 'Gets Back',
                  classes: 'bg-[#E3EFE6] text-[#244630] border border-[#C6DEC9]',
                };
                amountColor = 'text-[#2E543A]';
                cardBorder = 'border-[#C6DEC9]';
              } else if (isDebtor) {
                statusBadge = {
                  label: 'Owes',
                  classes: 'bg-[#F9E7E1] text-[#8F3E26] border border-[#EBC5B8]',
                };
                amountColor = 'text-[#A8482B]';
                cardBorder = 'border-[#EBC5B8]';
              }

              return (
                <div
                  key={row.userId}
                  className={`rounded-3xl bg-[#FDFBF7] border ${cardBorder} p-5 flex flex-col justify-between shadow-[0_6px_20px_-16px_rgba(43,40,38,0.18)]`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-full bg-[#EFEBF6] text-[#564675] font-bold text-xs flex items-center justify-center shrink-0">
                          {getInitials(row.fullName)}
                        </div>
                        <h3 className="font-semibold text-sm text-[#2B2826] truncate">
                          {row.fullName}
                        </h3>
                      </div>

                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold shrink-0 ${statusBadge.classes}`}
                      >
                        {statusBadge.label}
                      </span>
                    </div>

                    <div className={`font-editorial text-2xl sm:text-3xl ${amountColor} mb-4`}>
                      {isDebtor
                        ? `-${formatCurrency(Math.abs(row.netBalance))}`
                        : isCreditor
                        ? `+${formatCurrency(row.netBalance)}`
                        : formatCurrency(0)}
                    </div>
                  </div>

                  <div className="pt-3.5 border-t border-[#E8E0D4] grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="block text-[#6E675F]">Total Paid</span>
                      <span className="font-semibold text-[#2B2826]">
                        {formatCurrency(row.totalPaid)}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="block text-[#6E675F]">Allocated Share</span>
                      <span className="font-semibold text-[#2B2826]">
                        {formatCurrency(row.totalShare)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-3xl bg-[#F5EFE6]/85 border border-[#E8E0D4] p-6">
            <div className="flex items-center gap-2 mb-1">
              <Sparkles className="w-4 h-4 text-[#7D6B9E]" />
              <h3 className="font-editorial text-xl text-[#2B2826]">
                Recommended Settlement Plan
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-[#6E675F] mb-5">
              Minimum transfers needed to bring every member in this space to a zero balance.
            </p>

            {suggestedTransfers.length === 0 ? (
              <div className="rounded-2xl bg-[#E3EFE6]/80 border border-[#C6DEC9] px-4 py-3.5 flex items-center gap-2.5 text-sm text-[#244630]">
                <CheckCircle2 className="w-4 h-4 text-[#4A7C59] shrink-0" />
                <span>Everyone in this space is completely settled up.</span>
              </div>
            ) : (
              <div className="space-y-2.5">
                {suggestedTransfers.map((tx, idx) => (
                  <div
                    key={`${tx.fromUserId}-${tx.toUserId}-${idx}`}
                    className="rounded-2xl bg-[#FDFBF7] border border-[#E8E0D4] px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="font-semibold text-[#8F3E26]">{tx.fromName}</span>
                      <span className="text-xs text-[#6E675F]">pays</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#6E675F]" />
                      <span className="font-semibold text-[#244630]">{tx.toName}</span>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3">
                      <span className="font-editorial text-lg text-[#2B2826]">
                        {formatCurrency(tx.amount)}
                      </span>

                      {onQuickSettle && (
                        <button
                          type="button"
                          onClick={() => onQuickSettle(tx)}
                          className="rounded-xl bg-[#4A7C59] hover:bg-[#3D684A] text-[#FDFBF7] text-xs font-semibold px-3.5 py-2 transition cursor-pointer"
                        >
                          Settle Now
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
