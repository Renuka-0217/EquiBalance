import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  Utensils,
  Car,
  BedDouble,
  ShoppingBag,
  Sparkles,
  Receipt,
  X,
  Users,
  Calendar,
} from 'lucide-react';
import AppLayout from '../components/AppLayout';
import AvatarSticker from '../components/AvatarSticker';
import {
  useEquiBalance,
  formatINR,
  computeShares,
} from '../context/EquiBalanceContext';

const CATEGORIES = [
  'All',
  'Food',
  'Travel',
  'Accommodation',
  'Shopping',
  'Activities',
  'Others',
];

function CategoryIcon({ category }) {
  switch (category) {
    case 'Food':
      return <Utensils className="w-4 h-4 text-[#D97A68]" />;
    case 'Travel':
      return <Car className="w-4 h-4 text-[#285B66]" />;
    case 'Accommodation':
      return <BedDouble className="w-4 h-4 text-[#3B8A6E]" />;
    case 'Shopping':
      return <ShoppingBag className="w-4 h-4 text-[#8C6418]" />;
    case 'Activities':
      return <Sparkles className="w-4 h-4 text-[#6A5694]" />;
    default:
      return <Receipt className="w-4 h-4 text-[#285B66]" />;
  }
}

export default function ExpenseHistoryPage() {
  const {
    user,
    groups,
    expenses,
    selectedGroupId,
    setSelectedGroupId,
  } = useEquiBalance();

  const [groupFilter, setGroupFilter] = useState('ALL'); // 'ALL' or group.id
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedExpense, setSelectedExpense] = useState(null);

  const allowedGroupIds = useMemo(
    () => new Set((groups || []).map((g) => String(g.id))),
    [groups]
  );

  const scopedExpenses = useMemo(
    () =>
      (expenses || []).filter((exp) => allowedGroupIds.has(String(exp.groupId))),
    [expenses, allowedGroupIds]
  );

  const memberLookup = useMemo(() => {
    const map = {};
    for (const g of groups) {
      for (const m of g.members || []) {
        map[String(m.id)] = m;
      }
    }
    return map;
  }, [groups]);

  const groupLookup = useMemo(() => {
    const map = {};
    for (const g of groups) map[String(g.id)] = g;
    return map;
  }, [groups]);

  const filteredExpenses = useMemo(() => {
    return scopedExpenses.filter((exp) => {
      const matchesGroup =
        groupFilter === 'ALL' || String(exp.groupId) === String(groupFilter);
      const matchesCategory =
        categoryFilter === 'All' || exp.category === categoryFilter;
      const q = searchQuery.trim().toLowerCase();
      const payerName =
        memberLookup[String(exp.paidById)]?.name?.toLowerCase() || '';
      const groupName =
        groupLookup[String(exp.groupId)]?.name?.toLowerCase() || '';
      const matchesSearch =
        !q ||
        exp.name.toLowerCase().includes(q) ||
        payerName.includes(q) ||
        groupName.includes(q) ||
        (exp.notes || '').toLowerCase().includes(q);

      return matchesGroup && matchesCategory && matchesSearch;
    });
  }, [
    scopedExpenses,
    groupFilter,
    categoryFilter,
    searchQuery,
    memberLookup,
    groupLookup,
  ]);

  return (
    <AppLayout>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-[#285B66]">
            Expense History
          </h1>
          <p className="text-sm text-[#285B66]/75 mt-1">
            Chronological timeline of shared bills across your trips and groups.
          </p>
        </div>

        <select
          value={groupFilter}
          onChange={(e) => {
            setGroupFilter(e.target.value);
            if (e.target.value !== 'ALL') setSelectedGroupId(e.target.value);
          }}
          className="rounded-2xl bg-[#FFFCF5] border border-[#285B66]/20 px-4 py-2.5 text-sm font-label font-bold text-[#285B66] outline-none focus:border-[#285B66] shadow-xs"
        >
          <option value="ALL">All Groups</option>
          {groups.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
      </div>

      {/* Search + Category Filters */}
      <div className="space-y-3.5 mb-7">
        <div className="relative w-full sm:max-w-md">
          <Search className="w-4 h-4 text-[#285B66]/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search expenses, payers, or groups..."
            className="w-full rounded-2xl bg-[#FFFCF5] border border-[#285B66]/15 pl-10 pr-4 py-2.5 text-sm text-[#285B66] outline-none focus:border-[#285B66] focus:ring-2 focus:ring-[#8CCED5]/40 transition"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`rounded-full px-4 py-1.5 font-label text-xs font-bold transition cursor-pointer ${
                  active
                    ? 'bg-[#285B66] text-[#FFFCF5]'
                    : 'bg-[#FFFCF5] text-[#285B66]/80 border border-[#285B66]/12 hover:bg-[#F4E8D3]/60'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Chronological Timeline List */}
      {filteredExpenses.length === 0 ? (
        <div className="rounded-3xl bg-[#FFFCF5] border border-[#285B66]/12 p-10 text-center shadow-xs">
          <p className="font-heading text-xl font-bold text-[#285B66]">
            No transactions match your filters
          </p>
          <p className="text-sm text-[#285B66]/70 mt-1">
            Try switching categories, clearing the search box, or creating a group.
          </p>
        </div>
      ) : (
        <div className="relative pl-6 sm:pl-8 space-y-4 before:content-[''] before:absolute before:left-2.5 sm:before:left-3.5 before:top-2 before:bottom-2 before:w-[2px] before:bg-[#8CCED5]/50">
          {filteredExpenses.map((exp, idx) => {
            const payer = memberLookup[String(exp.paidById)];
            const grp = groupLookup[String(exp.groupId)];
            const participantNames = (exp.participantIds || [])
              .map((id) => memberLookup[String(id)]?.name || id)
              .join(', ');

            return (
              <motion.div
                key={exp.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.04 }}
                onClick={() => setSelectedExpense(exp)}
                className="relative rounded-3xl bg-[#FFFCF5] border border-[#285B66]/12 p-4 sm:p-5 shadow-xs hover:shadow-md transition cursor-pointer before:content-[''] before:absolute before:-left-[21px] sm:before:-left-[25px] before:top-6 before:w-3 before:h-3 before:rounded-full before:bg-[#285B66] before:border-2 before:border-[#FFFCF5]"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-2xl bg-[#F4E8D3]/75 flex items-center justify-center shrink-0">
                      <CategoryIcon category={exp.category} />
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-heading text-lg font-bold text-[#285B66] truncate">
                          {exp.name}
                        </h2>
                        <span className="rounded-full bg-[#F8E9A9]/70 px-2.5 py-0.5 font-label text-[10px] font-bold text-[#285B66]">
                          {exp.category}
                        </span>
                        {grp && (
                          <span className="rounded-full bg-[#8CCED5]/30 px-2.5 py-0.5 font-label text-[10px] font-bold text-[#285B66]">
                            {grp.name}
                          </span>
                        )}
                      </div>

                      <div className="text-xs text-[#285B66]/70 mt-1 flex flex-wrap items-center gap-1.5">
                        <span className="font-semibold text-[#285B66]">
                          {exp.date}
                        </span>
                        <span>• Paid by</span>
                        {payer && (
                          <span className="inline-flex items-center gap-1 font-bold text-[#285B66]">
                            <AvatarSticker
                              size="xs"
                              stickerId={
                                payer.email === user?.email
                                  ? user?.avatarSticker || payer.avatarSticker
                                  : payer.avatarSticker
                              }
                            />
                            <span>{payer.name}</span>
                          </span>
                        )}
                        {!payer && (
                          <strong className="text-[#285B66]">
                            {exp.paidById}
                          </strong>
                        )}
                        <span>• Split among {participantNames}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-left sm:text-right shrink-0">
                    <span className="font-heading text-xl font-bold text-[#285B66]">
                      {formatINR(exp.amount)}
                    </span>
                    <p className="font-label text-[11px] font-semibold text-[#285B66]/60">
                      {exp.splitType === 'CUSTOM' ? 'Custom Split' : 'Equal Split'}
                    </p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Expense Detail Modal */}
      {selectedExpense && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#193840]/45 backdrop-blur-xs p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md rounded-3xl bg-[#FFFCF5] border border-[#285B66]/15 p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-heading text-2xl font-bold text-[#285B66]">
                {selectedExpense.name}
              </h2>
              <button
                type="button"
                onClick={() => setSelectedExpense(null)}
                className="w-8 h-8 rounded-full bg-[#F4E8D3] flex items-center justify-center text-[#285B66] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-sm text-[#285B66]/85 mb-4">
              <div className="flex justify-between">
                <span className="font-label font-semibold text-[#285B66]/65">
                  Amount
                </span>
                <span className="font-heading font-bold text-lg text-[#285B66]">
                  {formatINR(selectedExpense.amount)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-label font-semibold text-[#285B66]/65">
                  Date
                </span>
                <span className="inline-flex items-center gap-1 font-semibold">
                  <Calendar className="w-3.5 h-3.5" />
                  {selectedExpense.date}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-label font-semibold text-[#285B66]/65">
                  Paid By
                </span>
                <span className="font-bold">
                  {memberLookup[String(selectedExpense.paidById)]?.name ||
                    selectedExpense.paidById}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-label font-semibold text-[#285B66]/65">
                  Category
                </span>
                <span className="font-bold">{selectedExpense.category}</span>
              </div>
              {selectedExpense.notes && (
                <div className="pt-2 border-t border-[#F4E8D3]">
                  <p className="text-xs text-[#285B66]/75">
                    {selectedExpense.notes}
                  </p>
                </div>
              )}
            </div>

            {/* Participant Share Breakdown */}
            <div className="rounded-2xl bg-[#F4E8D3]/50 p-3.5 space-y-1.5 mb-5">
              <p className="font-label text-[11px] font-bold uppercase tracking-wider text-[#285B66]/70 flex items-center gap-1">
                <Users className="w-3.5 h-3.5" />
                <span>Share Breakdown</span>
              </p>
              {(() => {
                const calc = computeShares({
                  amount: selectedExpense.amount,
                  splitType: selectedExpense.splitType,
                  participantIds: selectedExpense.participantIds || [],
                  customShares: selectedExpense.customShares || {},
                });
                return (selectedExpense.participantIds || []).map((pid) => (
                  <div
                    key={pid}
                    className="flex justify-between text-xs font-semibold text-[#285B66]"
                  >
                    <span>{memberLookup[String(pid)]?.name || pid}</span>
                    <span>{formatINR(calc.shares[pid] || 0)}</span>
                  </div>
                ));
              })()}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedExpense(null)}
                className="rounded-2xl bg-[#285B66] text-[#FFFCF5] font-label text-xs font-bold px-5 py-2.5 cursor-pointer"
              >
                Done
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AppLayout>
  );
}
