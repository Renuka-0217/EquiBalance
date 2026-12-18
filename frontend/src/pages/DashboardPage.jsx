import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Plus,
  ArrowRight,
  ArrowDownLeft,
  ArrowUpRight,
  Wallet,
  Users,
  Receipt,
} from 'lucide-react';
import AppLayout from '../components/AppLayout';
import {
  useEquiBalance,
  formatINR,
  computeShares,
  toPaise,
  fromPaise,
} from '../context/EquiBalanceContext';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user, groups, expenses, settlements, setSelectedGroupId } =
    useEquiBalance();

  // Compute live Total Spending, You Owe, and You Are Owed for current user ('renuka')
  const currentUserId = 'renuka';
  const totalSpendingPaise = expenses.reduce(
    (sum, exp) => sum + toPaise(exp.amount),
    0
  );

  let youOwePaise = 0;
  let youAreOwedPaise = 0;

  for (const st of settlements) {
    if (st.status === 'COMPLETED') continue;
    const amt = toPaise(st.amount);
    if (st.fromId === currentUserId) youOwePaise += amt;
    if (st.toId === currentUserId) youAreOwedPaise += amt;
  }

  // Fallback check if no explicit pending settlements exist
  if (youOwePaise === 0 && youAreOwedPaise === 0 && expenses.length > 0) {
    for (const exp of expenses) {
      const calc = computeShares({
        amount: exp.amount,
        splitType: exp.splitType,
        participantIds: exp.participantIds,
        customShares: exp.customShares,
      });
      if (!calc.valid) continue;
      if (exp.paidById === currentUserId) {
        const myShare = toPaise(calc.shares[currentUserId] || 0);
        youAreOwedPaise += Math.max(0, toPaise(exp.amount) - myShare);
      } else if (exp.participantIds?.includes(currentUserId)) {
        youOwePaise += toPaise(calc.shares[currentUserId] || 0);
      }
    }
  }

  const getGroupTotal = (groupId) =>
    expenses
      .filter((e) => e.groupId === groupId)
      .reduce((sum, e) => sum + Number(e.amount || 0), 0);

  const recentTransactions = expenses.slice(0, 4);

  return (
    <AppLayout>
      {/* Welcome Coastal Banner */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7"
      >
        <div>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-[#285B66]">
            Welcome back, {user.name}!
          </h1>
          <p className="text-sm text-[#285B66]/75 mt-1">
            Here&apos;s your Goa journey &amp; group balances at a glance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/add-expense"
            className="inline-flex items-center gap-2 rounded-2xl bg-[#285B66] hover:bg-[#1e464f] text-[#FFFCF5] font-label text-xs sm:text-sm font-bold px-5 py-3 shadow-sm transition"
          >
            <Plus className="w-4 h-4" />
            <span>Add Expense</span>
          </Link>
          <Link
            to="/groups"
            className="inline-flex items-center gap-2 rounded-2xl bg-[#F4E8D3] hover:bg-[#e9d8ba] text-[#285B66] font-label text-xs sm:text-sm font-bold px-5 py-3 border border-[#285B66]/10 transition"
          >
            <Users className="w-4 h-4" />
            <span>Create New Group</span>
          </Link>
        </div>
      </motion.div>

      {/* Financial Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
        <motion.div
          whileHover={{ y: -3 }}
          className="rounded-3xl bg-[#FFFCF5] border border-[#285B66]/12 p-6 shadow-xs flex items-center justify-between"
        >
          <div>
            <p className="font-label text-xs font-bold uppercase tracking-wider text-[#285B66]/65">
              Total Spending
            </p>
            <p className="font-heading text-3xl font-bold text-[#285B66] mt-1.5">
              {formatINR(fromPaise(totalSpendingPaise))}
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#8CCED5]/35 flex items-center justify-center text-[#285B66]">
            <Wallet className="w-6 h-6" />
          </div>
        </motion.div>

        <motion.div
          whileHover={{ y: -3 }}
          className="rounded-3xl bg-[#FDE6DF] border border-[#F3A99A]/60 p-6 shadow-xs flex items-center justify-between"
        >
          <div>
            <p className="font-label text-xs font-bold uppercase tracking-wider text-[#8A3222]/80">
              You Owe
            </p>
            <p className="font-heading text-3xl font-bold text-[#B84A39] mt-1.5">
              {formatINR(fromPaise(youOwePaise))}
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#F3A99A]/60 flex items-center justify-center text-[#8A3222]">
            <ArrowDownLeft className="w-6 h-6" />
          </div>
        </motion.div>

        <motion.div
          whileHover={{ y: -3 }}
          className="rounded-3xl bg-[#E3F3EC] border border-[#B8DCCB] p-6 shadow-xs flex items-center justify-between"
        >
          <div>
            <p className="font-label text-xs font-bold uppercase tracking-wider text-[#24664E]/80">
              You Are Owed
            </p>
            <p className="font-heading text-3xl font-bold text-[#24664E] mt-1.5">
              {formatINR(fromPaise(youAreOwedPaise))}
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#B8DCCB]/75 flex items-center justify-center text-[#24664E]">
            <ArrowUpRight className="w-6 h-6" />
          </div>
        </motion.div>
      </div>

      {/* Main Content Split: Recent Groups & Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Groups */}
        <section className="lg:col-span-7">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading text-xl font-bold text-[#285B66]">
              Recent Groups
            </h2>
            <Link
              to="/groups"
              className="inline-flex items-center gap-1 font-label text-xs font-bold text-[#285B66] hover:underline"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {groups.slice(0, 4).map((group) => (
              <motion.button
                key={group.id}
                type="button"
                whileHover={{ y: -4 }}
                onClick={() => {
                  setSelectedGroupId(group.id);
                  navigate(`/groups/${group.id}`);
                }}
                className="text-left rounded-3xl overflow-hidden bg-[#FFFCF5] border border-[#285B66]/12 shadow-xs hover:shadow-md transition cursor-pointer"
              >
                <div className="h-28 w-full overflow-hidden">
                  <img
                    src={group.coverImage}
                    alt={group.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-heading text-base font-bold text-[#285B66] truncate">
                    {group.name}
                  </h3>
                  <div className="mt-1.5 flex items-center justify-between text-xs font-medium text-[#285B66]/70">
                    <span>{group.members.length} members</span>
                    <span className="font-label font-bold text-[#285B66]">
                      {formatINR(getGroupTotal(group.id))}
                    </span>
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
        </section>

        {/* Recent Transactions */}
        <section className="lg:col-span-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading text-xl font-bold text-[#285B66]">
              Recent Transactions
            </h2>
            <Link
              to="/history"
              className="inline-flex items-center gap-1 font-label text-xs font-bold text-[#285B66] hover:underline"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="rounded-3xl bg-[#FFFCF5] border border-[#285B66]/12 divide-y divide-[#F4E8D3] shadow-xs overflow-hidden">
            {recentTransactions.map((exp) => (
              <div
                key={exp.id}
                className="p-4 flex items-center justify-between gap-3 hover:bg-[#F4E8D3]/30 transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-2xl bg-[#F8E9A9]/60 flex items-center justify-center text-[#285B66] shrink-0">
                    <Receipt className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-label text-sm font-bold text-[#285B66] truncate">
                      {exp.name}
                    </p>
                    <p className="text-xs text-[#285B66]/65">
                      {exp.date} • {exp.category}
                    </p>
                  </div>
                </div>
                <span className="font-heading text-base font-bold text-[#285B66] shrink-0">
                  {formatINR(exp.amount)}
                </span>
              </div>
            ))}
          </div>

          <Link
            to="/settlement"
            className="mt-4 w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#B8DCCB]/60 hover:bg-[#B8DCCB] text-[#285B66] font-label text-sm font-bold py-3 transition"
          >
            <span>Open Smart Settlement</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </section>
      </div>
    </AppLayout>
  );
}
