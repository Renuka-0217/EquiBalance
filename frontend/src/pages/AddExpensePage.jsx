import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Receipt,
  IndianRupee,
  Calendar,
  Tag,
  UserCheck,
  Users,
  Split,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import AppLayout from '../components/AppLayout';
import AvatarSticker from '../components/AvatarSticker';
import {
  useEquiBalance,
  computeShares,
  formatINR,
} from '../context/EquiBalanceContext';

const CATEGORIES = [
  'Food',
  'Travel',
  'Accommodation',
  'Shopping',
  'Activities',
  'Others',
];

export default function AddExpensePage() {
  const navigate = useNavigate();
  const {
    user,
    groups,
    activeGroup,
    selectedGroupId,
    setSelectedGroupId,
    addExpense,
    addMemberToGroup,
    refreshSpaceDetails,
  } = useEquiBalance();

  const currentGroup = useMemo(
    () => groups.find((g) => g.id === selectedGroupId) || activeGroup || groups[0],
    [groups, selectedGroupId, activeGroup]
  );

  const members = currentGroup?.members || [];

  const [expenseName, setExpenseName] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState('2025-04-23');
  const [category, setCategory] = useState('Food');
  const [paidById, setPaidById] = useState(members[0]?.id || 'renuka');
  const [participantIds, setParticipantIds] = useState(
    members.map((m) => m.id)
  );
  const [splitType, setSplitType] = useState('EQUAL'); // 'EQUAL' | 'CUSTOM'
  const [customShares, setCustomShares] = useState({});
  const [notes, setNotes] = useState('');

  const [memberEmail, setMemberEmail] = useState('');
  const [addingMember, setAddingMember] = useState(false);
  const [memberFeedback, setMemberFeedback] = useState('');

  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Fetch latest members for the selected group from the backend
  useEffect(() => {
    if (selectedGroupId) {
      refreshSpaceDetails?.(selectedGroupId).catch(() => {});
    }
  }, [selectedGroupId, refreshSpaceDetails]);

  // Sync default payer and participants when group changes
  useEffect(() => {
    if (!currentGroup) return;
    const ids = currentGroup.members.map((m) => m.id);
    setPaidById((prev) => (ids.includes(prev) ? prev : ids[0] || ''));
    setParticipantIds((prev) => {
      const validPrev = prev.filter((id) => ids.includes(id));
      return validPrev.length > 0 ? validPrev : ids;
    });
    setCustomShares({});
  }, [currentGroup]);

  const handleQuickAddMember = async (e) => {
    e.preventDefault();
    setMemberFeedback('');
    const trimmed = memberEmail.trim();
    if (!trimmed || !currentGroup?.id) return;

    setAddingMember(true);
    try {
      const updatedGroup = await addMemberToGroup(currentGroup.id, trimmed);
      const allIds = (updatedGroup?.members || []).map((m) => String(m.id));
      setParticipantIds(allIds);
      setMemberEmail('');
      setMemberFeedback('Member added to this trip.');
    } catch (err) {
      setMemberFeedback(
        err?.message || 'Could not add member. Make sure they have an account.'
      );
    } finally {
      setAddingMember(false);
    }
  };

  const toggleParticipant = (id) => {
    setParticipantIds((prev) => {
      if (prev.includes(id)) {
        if (prev.length === 1) return prev; // Keep at least 1 participant
        return prev.filter((item) => item !== id);
      }
      return [...prev, id];
    });
  };

  const handleCustomChange = (memberId, rawValue) => {
    setCustomShares((prev) => ({
      ...prev,
      [memberId]: rawValue,
    }));
  };

  const sharePreview = useMemo(
    () =>
      computeShares({
        amount,
        splitType,
        participantIds,
        customShares,
      }),
    [amount, splitType, participantIds, customShares]
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!expenseName.trim()) {
      setError('Please enter an expense name (e.g., Dinner at Beach Shack).');
      return;
    }

    if (!sharePreview.valid) {
      setError(sharePreview.error || 'Please check amount, participants, and split shares.');
      return;
    }

    addExpense({
      groupId: currentGroup.id,
      name: expenseName.trim(),
      amount: Number(amount),
      date,
      category,
      paidById,
      splitType,
      participantIds,
      customShares: splitType === 'CUSTOM' ? sharePreview.shares : {},
      notes: notes.trim(),
    });

    setSuccessMsg('Expense saved and group balances updated!');
    setTimeout(() => {
      navigate(`/groups/${currentGroup.id}`);
    }, 650);
  };

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto">
        <div className="mb-6">
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-[#285B66]">
            Add Expense
          </h1>
          <p className="text-sm text-[#285B66]/75 mt-1">
            Log a shared bill with equal or custom splitting and automatic balance updates.
          </p>
        </div>

        <motion.form
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleSubmit}
          className="rounded-[32px] bg-[#FFFCF5] border border-[#285B66]/12 p-6 sm:p-8 shadow-sm space-y-5"
        >
          {error && (
            <div className="flex items-start gap-2.5 rounded-2xl bg-[#F3A99A]/35 border border-[#E07A67]/50 px-4 py-3 text-xs sm:text-sm font-semibold text-[#8A3222]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="flex items-center gap-2.5 rounded-2xl bg-[#B8DCCB]/55 border border-[#3B8A6E]/40 px-4 py-3 text-xs sm:text-sm font-bold text-[#24664E]">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Group Selector + Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-label text-xs font-bold text-[#285B66] mb-1.5">
                Group Space
              </label>
              <select
                value={currentGroup?.id || ''}
                onChange={(e) => setSelectedGroupId(e.target.value)}
                className="w-full rounded-2xl bg-white border border-[#285B66]/20 px-4 py-2.5 text-sm font-medium text-[#285B66] outline-none focus:border-[#285B66]"
              >
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-label text-xs font-bold text-[#285B66] mb-1.5">
                Date
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-[#285B66]/55 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-2xl bg-white border border-[#285B66]/20 pl-10 pr-4 py-2.5 text-sm text-[#285B66] outline-none focus:border-[#285B66]"
                />
              </div>
            </div>
          </div>

          {/* Expense Name + Amount (₹) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-label text-xs font-bold text-[#285B66] mb-1.5">
                Expense Name *
              </label>
              <div className="relative">
                <Receipt className="w-4 h-4 text-[#285B66]/55 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={expenseName}
                  onChange={(e) => setExpenseName(e.target.value)}
                  placeholder="e.g., Dinner at Beach Shack"
                  className="w-full rounded-2xl bg-white border border-[#285B66]/20 pl-10 pr-4 py-2.5 text-sm text-[#285B66] outline-none focus:border-[#285B66]"
                />
              </div>
            </div>

            <div>
              <label className="block font-label text-xs font-bold text-[#285B66] mb-1.5">
                Amount (₹) *
              </label>
              <div className="relative">
                <IndianRupee className="w-4 h-4 text-[#285B66]/55 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="2000"
                  className="w-full rounded-2xl bg-white border border-[#285B66]/20 pl-10 pr-4 py-2.5 text-sm text-[#285B66] outline-none focus:border-[#285B66]"
                />
              </div>
            </div>
          </div>

          {/* Category + Paid By */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-label text-xs font-bold text-[#285B66] mb-1.5">
                Category
              </label>
              <div className="relative">
                <Tag className="w-4 h-4 text-[#285B66]/55 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-2xl bg-white border border-[#285B66]/20 pl-10 pr-4 py-2.5 text-sm text-[#285B66] outline-none focus:border-[#285B66]"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block font-label text-xs font-bold text-[#285B66] mb-1.5">
                Paid By
              </label>
              <div className="relative">
                <UserCheck className="w-4 h-4 text-[#285B66]/55 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <select
                  value={paidById}
                  onChange={(e) => setPaidById(e.target.value)}
                  className="w-full rounded-2xl bg-white border border-[#285B66]/20 pl-10 pr-4 py-2.5 text-sm text-[#285B66] outline-none focus:border-[#285B66]"
                >
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Participants */}
          <div>
            <label className="flex items-center gap-1.5 font-label text-xs font-bold text-[#285B66] mb-2">
              <Users className="w-4 h-4" />
              <span>Participants ({participantIds.length} selected)</span>
            </label>

            <div className="flex flex-wrap gap-2">
              {members.map((m) => {
                const active = participantIds.includes(m.id);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => toggleParticipant(m.id)}
                    className={`inline-flex items-center gap-2 rounded-2xl px-3.5 py-2 text-xs font-label font-bold border transition cursor-pointer ${
                      active
                        ? 'bg-[#285B66] text-[#FFFCF5] border-[#285B66]'
                        : 'bg-white text-[#285B66]/75 border-[#285B66]/15 hover:bg-[#F4E8D3]/60'
                    }`}
                  >
                    <AvatarSticker
                      size="xs"
                      stickerId={
                        m.email === user?.email
                          ? user?.avatarSticker || m.avatarSticker
                          : m.avatarSticker
                      }
                    />
                    <span>{m.name}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <input
                type="email"
                value={memberEmail}
                onChange={(e) => setMemberEmail(e.target.value)}
                placeholder="Add friend's email to trip..."
                className="flex-1 min-w-[200px] rounded-xl bg-white border border-[#285B66]/20 px-3 py-2 text-xs text-[#285B66] outline-none focus:border-[#285B66]"
              />
              <button
                type="button"
                onClick={handleQuickAddMember}
                disabled={addingMember}
                className="rounded-xl bg-[#285B66] hover:bg-[#1d454e] disabled:opacity-60 text-[#FFFCF5] font-label text-xs font-bold px-3.5 py-2 cursor-pointer"
              >
                {addingMember ? 'Adding...' : '+ Add Member'}
              </button>
            </div>
            {memberFeedback && (
              <p className="mt-1.5 text-xs font-semibold text-[#285B66]/80">
                {memberFeedback}
              </p>
            )}
          </div>

          {/* Split Type Toggle */}
          <div>
            <label className="flex items-center gap-1.5 font-label text-xs font-bold text-[#285B66] mb-2">
              <Split className="w-4 h-4" />
              <span>Split Type</span>
            </label>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setSplitType('EQUAL')}
                className={`rounded-2xl py-2.5 px-4 font-label text-xs sm:text-sm font-bold border transition cursor-pointer ${
                  splitType === 'EQUAL'
                    ? 'bg-[#8CCED5]/45 border-[#285B66] text-[#285B66]'
                    : 'bg-white border-[#285B66]/15 text-[#285B66]/75'
                }`}
              >
                Equal Split
              </button>

              <button
                type="button"
                onClick={() => setSplitType('CUSTOM')}
                className={`rounded-2xl py-2.5 px-4 font-label text-xs sm:text-sm font-bold border transition cursor-pointer ${
                  splitType === 'CUSTOM'
                    ? 'bg-[#F8E9A9]/75 border-[#285B66] text-[#285B66]'
                    : 'bg-white border-[#285B66]/15 text-[#285B66]/75'
                }`}
              >
                Custom Split (₹)
              </button>
            </div>
          </div>

          {/* Live Share Breakdown */}
          <div className="rounded-2xl bg-[#F4E8D3]/50 border border-[#285B66]/10 p-4 space-y-2.5">
            <p className="font-label text-xs font-bold uppercase tracking-wider text-[#285B66]/70">
              {splitType === 'EQUAL'
                ? 'Calculated Equal Shares (with rounding reconciliation)'
                : 'Enter Custom Share per Participant'}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {participantIds.map((pid) => {
                const member = members.find((m) => m.id === pid);
                if (!member) return null;
                return (
                  <div
                    key={pid}
                    className="flex items-center justify-between gap-3 rounded-xl bg-[#FFFCF5] px-3.5 py-2 border border-[#285B66]/10"
                  >
                    <span className="text-xs sm:text-sm font-semibold text-[#285B66]">
                      {member.name}
                    </span>

                    {splitType === 'EQUAL' ? (
                      <span className="font-heading text-sm font-bold text-[#285B66]">
                        {formatINR(sharePreview.shares[pid] || 0)}
                      </span>
                    ) : (
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={customShares[pid] ?? ''}
                        onChange={(e) => handleCustomChange(pid, e.target.value)}
                        placeholder="0.00"
                        className="w-28 rounded-lg bg-white border border-[#285B66]/20 px-2.5 py-1 text-right text-xs sm:text-sm font-semibold text-[#285B66] outline-none focus:border-[#285B66]"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Optional Notes */}
          <div>
            <label className="block font-label text-xs font-bold text-[#285B66] mb-1.5">
              Notes (Optional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Beach shack lunch, cab ride, or stay details"
              className="w-full rounded-2xl bg-white border border-[#285B66]/20 px-4 py-2.5 text-sm text-[#285B66] outline-none focus:border-[#285B66]"
            />
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="rounded-2xl bg-[#F4E8D3] text-[#285B66] font-label text-xs sm:text-sm font-bold px-5 py-3 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-2xl bg-[#285B66] hover:bg-[#1e464f] text-[#FFFCF5] font-label text-xs sm:text-sm font-bold px-6 py-3 shadow-sm transition cursor-pointer"
            >
              Save Expense
            </button>
          </div>
        </motion.form>
      </div>
    </AppLayout>
  );
}
