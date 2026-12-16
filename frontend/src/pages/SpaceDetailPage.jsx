import { useEffect, useState, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  UserPlus,
  Receipt,
  Scale,
  Handshake,
  AlertCircle,
  X,
  Users,
  Palmtree,
} from 'lucide-react';
import { spacesApi } from '../api/spacesApi';
import { expensesApi } from '../api/expensesApi';
import { balancesApi } from '../api/balancesApi';
import { formatCurrency, getInitials } from '../utils/formatters';
import ExpensesTab from '../components/ExpensesTab';
import BalancesTab from '../components/BalancesTab';
import SettlementsTab from '../components/SettlementsTab';

export default function SpaceDetailPage() {
  const { spaceId } = useParams();

  const [space, setSpace] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [balances, setBalances] = useState([]);
  const [settlements, setSettlements] = useState([]);

  const [activeTab, setActiveTab] = useState('expenses');
  const [prefillSettlement, setPrefillSettlement] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
  const [memberEmail, setMemberEmail] = useState('');
  const [memberName, setMemberName] = useState('');
  const [memberError, setMemberError] = useState('');
  const [addingMember, setAddingMember] = useState(false);

  const loadWorkspaceData = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const [spaceData, expensesData, balancesData, settlementsData] = await Promise.all([
        spacesApi.getSpaceById(spaceId),
        expensesApi.getExpensesBySpace(spaceId).catch(() => []),
        balancesApi.getSpaceBalances(spaceId).catch(() => []),
        balancesApi.getSettlements(spaceId).catch(() => []),
      ]);

      setSpace(spaceData);
      setExpenses(Array.isArray(expensesData) ? expensesData : []);
      setBalances(Array.isArray(balancesData) ? balancesData : []);
      setSettlements(Array.isArray(settlementsData) ? settlementsData : []);
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        'Could not load this space. Check that you have access and the backend is running.';
      setLoadError(msg);
    } finally {
      setLoading(false);
    }
  }, [spaceId]);

  useEffect(() => {
    loadWorkspaceData();
  }, [loadWorkspaceData]);

  const handleQuickSettle = (transfer) => {
    setPrefillSettlement(transfer);
    setActiveTab('settlements');
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    setMemberError('');

    if (!memberEmail.trim()) {
      setMemberError('Enter the registered email address of the member to add.');
      return;
    }

    setAddingMember(true);
    try {
      await spacesApi.addMember(spaceId, {
        email: memberEmail.trim(),
        fullName: memberName.trim() || undefined,
      });
      setIsMemberModalOpen(false);
      setMemberEmail('');
      setMemberName('');
      await loadWorkspaceData();
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        (typeof err.response?.data === 'string' ? err.response.data : null) ||
        'Could not add member. Verify their email is registered on EquiBalance.';
      setMemberError(msg);
    } finally {
      setAddingMember(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-44 rounded-3xl bg-[#F5EFE6] border border-[#E8E0D4]" />
        <div className="h-64 rounded-3xl bg-[#F5EFE6] border border-[#E8E0D4]" />
      </div>
    );
  }

  if (loadError || !space) {
    return (
      <div className="rounded-3xl bg-[#F9E7E1] border border-[#EBC5B8] p-6 text-sm text-[#8F3E26]">
        <div className="flex items-start gap-2.5 mb-4">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-[#C86D51]" />
          <span>{loadError || 'Space not found.'}</span>
        </div>
        <Link
          to="/spaces"
          className="inline-flex items-center gap-1.5 font-semibold underline underline-offset-4"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Spaces</span>
        </Link>
      </div>
    );
  }

  const members = Array.isArray(space.members) ? space.members : [];
  const totalSpend = expenses.reduce((sum, item) => sum + Number(item.amount || 0), 0);

  return (
    <div>
      <Link
        to="/spaces"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6E675F] hover:text-[#2B2826] mb-4 transition"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>All Shared Spaces</span>
      </Link>

      {/* Scenic Pastel Workspace Header */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="rounded-[32px] bg-[#F5EFE6]/90 border border-[#E8E0D4] overflow-hidden mb-6 shadow-[0_12px_32px_-20px_rgba(43,40,38,0.22)]"
      >
        <div className="relative h-36 sm:h-44 overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=80"
            alt="Sunlit coastal horizon"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#2B2826]/65 via-[#2B2826]/20 to-transparent" />

          <div className="absolute top-4 left-5 right-5 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FDFBF7]/90 backdrop-blur-xs px-3.5 py-1 text-xs font-semibold text-[#244630]">
              <Palmtree className="w-3.5 h-3.5 text-[#4A7C59]" />
              <span>Shared Trip & Expense Space</span>
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFEBF6]/90 backdrop-blur-xs px-3.5 py-1 text-xs font-semibold text-[#564675]">
              <Users className="w-3.5 h-3.5" />
              <span>
                {members.length} {members.length === 1 ? 'Member' : 'Members'}
              </span>
            </span>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
            <div>
              <h1 className="font-editorial text-3xl sm:text-4xl text-[#2B2826]">{space.name}</h1>
              {space.description && (
                <p className="text-sm text-[#6E675F] mt-1.5 max-w-2xl">{space.description}</p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-2xl bg-[#FDFBF7] border border-[#E8E0D4] px-4 py-2.5">
                <span className="block text-[11px] uppercase tracking-wider font-semibold text-[#6E675F]">
                  Total Allocated
                </span>
                <span className="font-editorial text-xl text-[#2B2826]">
                  {formatCurrency(totalSpend)}
                </span>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={() => {
                  setMemberEmail('');
                  setMemberName('');
                  setMemberError('');
                  setIsMemberModalOpen(true);
                }}
                className="inline-flex items-center gap-2 rounded-2xl bg-[#7D6B9E] hover:bg-[#695888] text-[#FDFBF7] font-semibold text-sm px-4 py-3 shadow-sm transition cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>Add Member</span>
              </motion.button>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-[#E8E0D4] flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6E675F] mr-1">
              Members:
            </span>
            {members.map((member, idx) => {
              const label = member.fullName || member.email || `Member ${idx + 1}`;
              return (
                <span
                  key={member.id ?? member.userId ?? idx}
                  className="inline-flex items-center gap-2 rounded-full bg-[#FDFBF7] border border-[#E8E0D4] pl-1.5 pr-3 py-1 text-xs font-medium text-[#2B2826]"
                >
                  <span className="w-6 h-6 rounded-full bg-[#EFEBF6] text-[#564675] font-bold text-[10px] flex items-center justify-center">
                    {getInitials(label)}
                  </span>
                  <span>{label}</span>
                </span>
              );
            })}
          </div>
        </div>
      </motion.div>

      <div className="flex flex-wrap items-center gap-2 mb-6">
        <button
          type="button"
          onClick={() => setActiveTab('expenses')}
          className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold transition cursor-pointer ${
            activeTab === 'expenses'
              ? 'bg-[#4A7C59] text-[#FDFBF7] shadow-xs'
              : 'bg-[#F5EFE6] text-[#6E675F] hover:text-[#2B2826] border border-[#E8E0D4]'
          }`}
        >
          <Receipt className="w-4 h-4" />
          <span>Expenses ({expenses.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('balances')}
          className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold transition cursor-pointer ${
            activeTab === 'balances'
              ? 'bg-[#4A7C59] text-[#FDFBF7] shadow-xs'
              : 'bg-[#F5EFE6] text-[#6E675F] hover:text-[#2B2826] border border-[#E8E0D4]'
          }`}
        >
          <Scale className="w-4 h-4" />
          <span>Automated Balances ({balances.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('settlements')}
          className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold transition cursor-pointer ${
            activeTab === 'settlements'
              ? 'bg-[#4A7C59] text-[#FDFBF7] shadow-xs'
              : 'bg-[#F5EFE6] text-[#6E675F] hover:text-[#2B2826] border border-[#E8E0D4]'
          }`}
        >
          <Handshake className="w-4 h-4" />
          <span>Settlements ({settlements.length})</span>
        </button>
      </div>

      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {activeTab === 'expenses' && (
          <ExpensesTab
            spaceId={spaceId}
            members={members}
            expenses={expenses}
            onRefresh={loadWorkspaceData}
          />
        )}

        {activeTab === 'balances' && (
          <BalancesTab
            members={members}
            balances={balances}
            onQuickSettle={handleQuickSettle}
          />
        )}

        {activeTab === 'settlements' && (
          <SettlementsTab
            spaceId={spaceId}
            members={members}
            settlements={settlements}
            prefillSettlement={prefillSettlement}
            onClearPrefill={() => setPrefillSettlement(null)}
            onRefresh={loadWorkspaceData}
          />
        )}
      </motion.div>

      {isMemberModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B2826]/35 backdrop-blur-xs px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="w-full max-w-md rounded-3xl bg-[#FDFBF7] border border-[#E8E0D4] p-6 sm:p-7 shadow-xl"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-editorial text-2xl text-[#2B2826]">Add Space Member</h2>
              <button
                type="button"
                onClick={() => setIsMemberModalOpen(false)}
                className="w-8 h-8 rounded-full bg-[#F5EFE6] hover:bg-[#E8E0D4] flex items-center justify-center text-[#6E675F] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-[#6E675F] mb-5">
              Enter the email address of an existing EquiBalance user to include them in{' '}
              <strong className="text-[#2B2826]">{space.name}</strong>.
            </p>

            {memberError && (
              <div
                role="alert"
                className="mb-4 flex items-start gap-2 rounded-2xl bg-[#F9E7E1] border border-[#EBC5B8] px-3.5 py-2.5 text-xs text-[#8F3E26]"
              >
                <AlertCircle className="w-4 h-4 shrink-0 text-[#C86D51]" />
                <span>{memberError}</span>
              </div>
            )}

            <form onSubmit={handleAddMember} className="space-y-4">
              <div>
                <label
                  htmlFor="member-email"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#5A534B] mb-1.5"
                >
                  Member Email
                </label>
                <input
                  id="member-email"
                  type="email"
                  value={memberEmail}
                  onChange={(e) => setMemberEmail(e.target.value)}
                  placeholder="friend@example.com"
                  className="w-full rounded-2xl bg-[#F5EFE6]/70 border border-[#DFD6C7] px-4 py-3 text-sm text-[#2B2826] placeholder:text-[#9C948A] focus:outline-none focus:border-[#7D6B9E] focus:ring-2 focus:ring-[#7D6B9E]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="member-name"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#5A534B] mb-1.5"
                >
                  Display Name <span className="font-normal text-[#9C948A]">(Optional)</span>
                </label>
                <input
                  id="member-name"
                  type="text"
                  value={memberName}
                  onChange={(e) => setMemberName(e.target.value)}
                  placeholder="Member name"
                  className="w-full rounded-2xl bg-[#F5EFE6]/70 border border-[#DFD6C7] px-4 py-3 text-sm text-[#2B2826] placeholder:text-[#9C948A] focus:outline-none focus:border-[#7D6B9E] focus:ring-2 focus:ring-[#7D6B9E]/20"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsMemberModalOpen(false)}
                  className="rounded-2xl border border-[#E8E0D4] bg-[#FDFBF7] hover:bg-[#F5EFE6] px-4 py-2.5 text-sm font-semibold text-[#6E675F] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addingMember}
                  className="rounded-2xl bg-[#7D6B9E] hover:bg-[#695888] disabled:opacity-60 text-[#FDFBF7] px-5 py-2.5 text-sm font-semibold shadow-sm cursor-pointer"
                >
                  {addingMember ? 'Adding...' : 'Add to Space'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
