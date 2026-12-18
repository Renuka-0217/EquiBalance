import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Download,
  CheckCircle2,
  Clock,
  Palmtree,
  PieChart as PieChartIcon,
  Users,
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
import { downloadTripSummaryPdf } from '../utils/pdfReport';

const CATEGORY_COLORS = [
  '#285B66',
  '#8CCED5',
  '#E07A67',
  '#B8DCCB',
  '#E5B85B',
  '#7B8FA1',
];

export default function TripSummaryPage() {
  const {
    user,
    groups,
    activeGroup,
    selectedGroupId,
    setSelectedGroupId,
    expenses,
    settlements,
  } = useEquiBalance();

  const currentGroup = useMemo(
    () => groups.find((g) => g.id === selectedGroupId) || activeGroup || groups[0],
    [groups, selectedGroupId, activeGroup]
  );

  const groupExpenses = useMemo(
    () => expenses.filter((e) => e.groupId === currentGroup?.id),
    [expenses, currentGroup]
  );

  const groupCompletedSettlements = useMemo(
    () =>
      settlements.filter(
        (s) => s.groupId === currentGroup?.id && s.status === 'COMPLETED'
      ),
    [settlements, currentGroup]
  );

  const members = currentGroup?.members || [];

  const summaryData = useMemo(() => {
    let totalSpentPaise = 0;
    const paidByMember = {};
    const shareByMember = {};
    const categoryPaise = {};

    for (const m of members) {
      paidByMember[m.id] = 0;
      shareByMember[m.id] = 0;
    }

    for (const exp of groupExpenses) {
      const amtPaise = toPaise(exp.amount);
      totalSpentPaise += amtPaise;

      const cat = exp.category || 'Others';
      categoryPaise[cat] = (categoryPaise[cat] || 0) + amtPaise;

      paidByMember[exp.paidById] =
        (paidByMember[exp.paidById] || 0) + amtPaise;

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
          shareByMember[pid] =
            (shareByMember[pid] || 0) + toPaise(calc.shares[pid] || 0);
        }
      }
    }

    const netPaise = {};
    for (const m of members) {
      netPaise[m.id] = (paidByMember[m.id] || 0) - (shareByMember[m.id] || 0);
    }

    for (const st of groupCompletedSettlements) {
      const amtPaise = toPaise(st.amount);
      netPaise[st.fromId] = (netPaise[st.fromId] || 0) + amtPaise;
      netPaise[st.toId] = (netPaise[st.toId] || 0) - amtPaise;
    }

    const memberBreakdown = members.map((m) => ({
      ...m,
      paid: fromPaise(paidByMember[m.id] || 0),
      share: fromPaise(shareByMember[m.id] || 0),
      net: fromPaise(netPaise[m.id] || 0),
      netPaise: netPaise[m.id] || 0,
    }));

    const categoryBreakdown = Object.entries(categoryPaise)
      .map(([category, pAmt], idx) => ({
        category,
        amount: fromPaise(pAmt),
        paise: pAmt,
        percent:
          totalSpentPaise > 0 ? Math.round((pAmt / totalSpentPaise) * 100) : 0,
        color: CATEGORY_COLORS[idx % CATEGORY_COLORS.length],
      }))
      .sort((a, b) => b.paise - a.paise);

    const hasPendingBalance = memberBreakdown.some(
      (m) => Math.abs(m.netPaise) > 0
    );

    return {
      totalSpent: fromPaise(totalSpentPaise),
      totalSpentPaise,
      memberBreakdown,
      categoryBreakdown,
      allSettled: !hasPendingBalance,
    };
  }, [members, groupExpenses, groupCompletedSettlements]);

  // Build SVG donut segments
  const donutSegments = useMemo(() => {
    const total = summaryData.totalSpentPaise;
    if (!total || summaryData.categoryBreakdown.length === 0) return [];

    const radius = 54;
    const circumference = 2 * Math.PI * radius;
    let cumulativeFraction = 0;

    return summaryData.categoryBreakdown.map((cat) => {
      const fraction = cat.paise / total;
      const strokeDasharray = `${fraction * circumference} ${circumference}`;
      const strokeDashoffset = -cumulativeFraction * circumference;
      cumulativeFraction += fraction;
      return {
        ...cat,
        strokeDasharray,
        strokeDashoffset,
        radius,
      };
    });
  }, [summaryData]);

  const handleDownloadPdf = () => {
    downloadTripSummaryPdf({
      groupName: currentGroup?.name || 'EquiBalance Trip',
      totalSpent: summaryData.totalSpent,
      settlementStatusText: summaryData.allSettled
        ? 'All Settled'
        : 'Pending Settlements Remaining',
      contributions: summaryData.memberBreakdown,
      categories: summaryData.categoryBreakdown,
      balances: summaryData.memberBreakdown,
    });
  };

  return (
    <AppLayout>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B8DCCB]/55 text-[#285B66] font-label text-xs font-bold px-3 py-1 mb-2">
            <Palmtree className="w-3.5 h-3.5 text-[#24664E]" />
            <span>Trip Memory &amp; Financial Report</span>
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-[#285B66]">
            Trip Summary
          </h1>
          <p className="text-sm text-[#285B66]/75 mt-1">
            A trip to remember—total spending, contributions, categories &amp; settlement status.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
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

          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-2 rounded-2xl bg-[#285B66] hover:bg-[#1d454e] text-[#FFFCF5] font-label text-xs sm:text-sm font-bold px-5 py-2.5 shadow-sm transition cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download PDF Report</span>
          </button>
        </div>
      </div>

      {/* Top Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-7">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl bg-[#FFFCF5] border border-[#285B66]/12 p-6 shadow-xs"
        >
          <p className="font-label text-xs font-bold uppercase tracking-wider text-[#285B66]/65">
            Total Spent
          </p>
          <p className="font-heading text-3xl sm:text-4xl font-bold text-[#285B66] mt-2">
            {formatINR(summaryData.totalSpent)}
          </p>
          <p className="text-xs text-[#285B66]/70 mt-2">
            Across {groupExpenses.length} logged expense
            {groupExpenses.length === 1 ? '' : 's'} in {currentGroup?.name}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className={`rounded-3xl border p-6 shadow-xs flex flex-col justify-between ${
            summaryData.allSettled
              ? 'bg-[#E3F3EC] border-[#B8DCCB]'
              : 'bg-[#F8E9A9]/45 border-[#E5B85B]/50'
          }`}
        >
          <div>
            <p className="font-label text-xs font-bold uppercase tracking-wider text-[#285B66]/70">
              Settlement Status
            </p>
            <div className="mt-2 inline-flex items-center gap-2 font-heading text-2xl font-bold text-[#285B66]">
              {summaryData.allSettled ? (
                <>
                  <CheckCircle2 className="w-6 h-6 text-[#24664E]" />
                  <span>All Settled</span>
                </>
              ) : (
                <>
                  <Clock className="w-6 h-6 text-[#8C6418]" />
                  <span>Pending Dues</span>
                </>
              )}
            </div>
          </div>
          <p className="text-xs text-[#285B66]/75 mt-2">
            {summaryData.allSettled
              ? 'Every member’s net balance is reconciled.'
              : 'Open Smart Settlement to clear remaining transfers.'}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-3xl overflow-hidden bg-[#FFFCF5] border border-[#285B66]/12 shadow-xs flex items-center gap-4 p-4"
        >
          <img
            src={currentGroup?.coverImage}
            alt={currentGroup?.name}
            className="w-24 h-24 rounded-2xl object-cover shrink-0"
          />
          <div className="min-w-0">
            <p className="font-label text-[11px] font-bold uppercase tracking-wider text-[#285B66]/60">
              Trip Snapshot
            </p>
            <h2 className="font-heading text-lg font-bold text-[#285B66] truncate">
              {currentGroup?.name}
            </h2>
            <p className="text-xs text-[#285B66]/75 mt-1 line-clamp-2">
              {currentGroup?.description}
            </p>
          </div>
        </motion.div>
      </div>

      {/* Middle Split: Category Breakdown Donut + Individual Contributions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-7">
        {/* Expenses by Category (Donut Chart) */}
        <section className="lg:col-span-5 rounded-3xl bg-[#FFFCF5] border border-[#285B66]/12 p-6 shadow-xs">
          <div className="flex items-center gap-2 mb-4">
            <PieChartIcon className="w-5 h-5 text-[#285B66]" />
            <h2 className="font-heading text-xl font-bold text-[#285B66]">
              Expenses by Category
            </h2>
          </div>

          {summaryData.categoryBreakdown.length === 0 ? (
            <p className="text-sm text-[#285B66]/70 py-8 text-center">
              No category spending data yet.
            </p>
          ) : (
            <div className="flex flex-col sm:flex-row lg:flex-col items-center gap-6">
              <div className="relative w-36 h-36 shrink-0">
                <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
                  {donutSegments.map((seg) => (
                    <circle
                      key={seg.category}
                      cx="70"
                      cy="70"
                      r={seg.radius}
                      fill="transparent"
                      stroke={seg.color}
                      strokeWidth="18"
                      strokeDasharray={seg.strokeDasharray}
                      strokeDashoffset={seg.strokeDashoffset}
                    />
                  ))}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-label text-[10px] font-bold uppercase text-[#285B66]/60">
                    Total
                  </span>
                  <span className="font-heading text-sm font-bold text-[#285B66]">
                    {formatINR(summaryData.totalSpent)}
                  </span>
                </div>
              </div>

              <div className="w-full space-y-2">
                {summaryData.categoryBreakdown.map((cat) => (
                  <div
                    key={cat.category}
                    className="flex items-center justify-between text-xs sm:text-sm"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: cat.color }}
                      />
                      <span className="font-semibold text-[#285B66]">
                        {cat.category}
                      </span>
                    </div>
                    <div className="font-label font-bold text-[#285B66]">
                      {formatINR(cat.amount)}{' '}
                      <span className="text-[#285B66]/60">({cat.percent}%)</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Individual Contributions & Shares */}
        <section className="lg:col-span-7 rounded-3xl bg-[#FFFCF5] border border-[#285B66]/12 p-6 shadow-xs">
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-5 h-5 text-[#285B66]" />
            <h2 className="font-heading text-xl font-bold text-[#285B66]">
              Individual Contributions &amp; Final Balances
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {summaryData.memberBreakdown.map((m) => (
              <div
                key={m.id}
                className="rounded-2xl bg-[#F4E8D3]/40 border border-[#285B66]/10 p-4 flex items-center gap-3.5"
              >
                <AvatarSticker
                  size="sm"
                  stickerId={
                    m.email === user?.email
                      ? user?.avatarSticker || m.avatarSticker
                      : m.avatarSticker
                  }
                />
                <div className="min-w-0 flex-1">
                  <h3 className="font-heading text-base font-bold text-[#285B66] truncate">
                    {m.name}
                  </h3>
                  <p className="text-xs text-[#285B66]/75">
                    Paid: <strong className="text-[#285B66]">{formatINR(m.paid)}</strong>{' '}
                    • Share: <strong className="text-[#285B66]">{formatINR(m.share)}</strong>
                  </p>
                  <p
                    className={`font-label text-xs font-bold mt-1 ${
                      m.netPaise === 0
                        ? 'text-[#24664E]'
                        : m.netPaise > 0
                        ? 'text-[#24664E]'
                        : 'text-[#B84A39]'
                    }`}
                  >
                    {m.netPaise === 0
                      ? 'Settled'
                      : m.netPaise > 0
                      ? `Gets back ${formatINR(m.net)}`
                      : `Owes ${formatINR(Math.abs(m.net))}`}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AppLayout>
  );
}
