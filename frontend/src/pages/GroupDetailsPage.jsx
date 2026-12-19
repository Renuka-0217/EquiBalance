import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Plus,
  Users,
  Receipt,
  Scale,
  CheckCircle2,
  Clock,
  ArrowRight,
  Calendar,
} from 'lucide-react';
import AppLayout from '../components/AppLayout';
import UserAvatar from '../components/UserAvatar';
import AdminBadge from '../components/AdminBadge';
import {
  useEquiBalance,
  formatINR,
  computeShares,
  toPaise,
  fromPaise,
} from '../context/EquiBalanceContext';

const STICKER_POOL = [
  'woman-classic',
  'man-classic',
  'woman-glasses',
  'man-beard',
  'woman-bun',
  'man-cap',
];

function getMemberSticker(member, index, user, resolveMemberSticker) {
  const email = (member?.email || '').trim().toLowerCase();
  const rawSticker = member?.avatarSticker || member?.avatar;

  if (rawSticker && !String(rawSticker).startsWith('http') && rawSticker !== 'woman-classic') {
    return rawSticker;
  }

  if (email && user?.email && email === user.email.trim().toLowerCase()) {
    return user.avatarSticker || 'woman-classic';
  }

  if (typeof resolveMemberSticker === 'function' && email) {
    const resolved = resolveMemberSticker(email, null);
    if (resolved && resolved !== 'woman-classic') return resolved;
  }

  const seed = email || String(member?.id ?? member?.name ?? index);
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return STICKER_POOL[(hash + index) % STICKER_POOL.length];
}

export default function GroupDetailsPage() {
  const { groupId } = useParams();
  const {
    user,
    groups,
    expenses,
    settlements,
    resolveMemberSticker,
    setSelectedGroupId,
  } = useEquiBalance();

  const [activeTab, setActiveTab] = useState('expenses'); // 'expenses' | 'members' | 'settlement'

  const group = useMemo(() => {
    const found =
      groups.find((g) => String(g.id) === String(groupId)) || groups[0];
    return found;
  }, [groups, groupId]);

  useEffect(() => {
    if (group?.id) {
      setSelectedGroupId(group.id);
    }
  }, [group?.id, setSelectedGroupId]);

  const groupExpenses = useMemo(
    () => expenses.filter((e) => String(e.groupId) === String(group?.id)),
    [expenses, group?.id]
  );

  const groupSettlements = useMemo(
    () => settlements.filter((s) => String(s.groupId) === String(group?.id)),
    [settlements, group?.id]
  );

  const totalSpent = useMemo(
    () => groupExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0),
    [groupExpenses]
  );

  const memberNameById = useMemo(() => {
    const map = {};
    for (const m of group?.members || []) {
      map[m.id] = m.name;
    }
    return map;
  }, [group]);

  // Compute per-member paid, share, and net balance for this group
  const memberStats = useMemo(() => {
    const paid = {};
    const share = {};
    for (const m of group?.members || []) {
      paid[m.id] = 0;
      share[m.id] = 0;
    }

    for (const exp of groupExpenses) {
      const pId = exp.paidById;
      paid[pId] = (paid[pId] || 0) + toPaise(exp.amount);

      const calc = computeShares({
        amount: exp.amount,
        splitType: exp.splitType,
        participantIds:
          exp.participantIds?.length > 0
            ? exp.participantIds
            : (group?.members || []).map((m) => m.id),
        customShares: exp.customShares || {},
      });

      if (calc.valid) {
        for (const [uid, amt] of Object.entries(calc.shares)) {
          share[uid] = (share[uid] || 0) + toPaise(amt);
        }
      }
    }

    return (group?.members || []).map((m, idx) => {
      const p = paid[m.id] || 0;
      const s = share[m.id] || 0;
      return {
        ...m,
        stickerId: getMemberSticker(m, idx, user, resolveMemberSticker),
        paid: fromPaise(p),
        share: fromPaise(s),
        net: fromPaise(p - s),
      };
    });
  }, [group, groupExpenses, user, resolveMemberSticker]);

  if (!group) {
    return (
      <AppLayout>
        <div className="rounded-3xl bg-[#FFFCF5] p-10 text-center">
          <p className="font-heading text-xl font-bold text-[#285B66]">
            Group not found
          </p>
          <Link
            to="/groups"
            className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-[#285B66] text-[#FFFCF5] font-label text-xs font-bold px-5 py-2.5"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to My Groups</span>
          </Link>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      {/* Back Link */}
      <div className="mb-4">
        <Link
          to="/groups"
          className="inline-flex items-center gap-1.5 font-label text-xs font-bold text-[#285B66]/80 hover:text-[#285B66]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to My Groups</span>
        </Link>
      </div>

      {/* Group Hero Cover Banner */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative rounded-[32px] overflow-hidden border-4 border-[#FFFCF5] shadow-md mb-6"
      >
        <img
          src={group.coverImage}
          alt={group.name}
          className="w-full h-56 sm:h-64 object-cover"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(25,56,64,0.12) 0%, rgba(25,56,64,0.72) 100%)',
          }}
        />

        <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-[#FFFCF5]">
          <div>
            <span className="inline-block rounded-full bg-[#FFFCF5]/20 backdrop-blur-xs px-3 py-1 font-label text-[11px] font-bold mb-2">
              {group.category} • {group.status}
            </span>
            <h1 className="font-heading text-3xl sm:text-4xl font-bold leading-tight">
              {group.name}
            </h1>
            <div className="mt-2 flex items-center gap-3 text-xs font-medium text-[#FFFCF5]/90">
              <span className="inline-flex items-center gap-1">
                <Users className="w-3.5 h-3.5" />
                {group.members.length} members
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                Created {group.createdAt}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-2xl bg-[#FFFCF5]/95 text-[#285B66] px-4 py-2.5 shadow-sm">
              <p className="font-label text-[10px] font-bold uppercase tracking-wider text-[#285B66]/65">
                Total Expenses
              </p>
              <p className="font-heading text-2xl font-bold">
                {formatINR(totalSpent)}
              </p>
            </div>

            <Link
              to="/add-expense"
              className="inline-flex items-center gap-2 rounded-2xl bg-[#F3A99A] hover:bg-[#ea9685] text-[#285B66] font-label text-xs sm:text-sm font-bold px-5 py-3.5 shadow-sm transition"
            >
              <Plus className="w-4 h-4" />
              <span>Add Expense</span>
            </Link>
          </div>
        </div>
      </motion.div>

      {/* Member Avatars Row + Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="inline-flex items-center gap-1 rounded-2xl bg-[#FFFCF5] border border-[#285B66]/12 p-1 shadow-xs">
          {[
            { id: 'expenses', label: 'Expenses', icon: Receipt },
            { id: 'members', label: 'Members', icon: Users },
            { id: 'settlement', label: 'Settlement', icon: Scale },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 font-label text-xs sm:text-sm font-bold transition cursor-pointer ${
                  active
                    ? 'bg-[#285B66] text-[#FFFCF5]'
                    : 'text-[#285B66]/80 hover:bg-[#F4E8D3]/60'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex -space-x-2.5">
          {memberStats.map((m) => (
            <div
              key={m.id || m.email}
              title={m.name}
              className="rounded-full border-2 border-[#FFFCF5] shadow-xs"
            >
              <UserAvatar
                user={user}
                email={m.email}
                name={m.name}
                stickerId={m.stickerId}
                size="sm"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'expenses' && (
        <div className="rounded-3xl bg-[#FFFCF5] border border-[#285B66]/12 divide-y divide-[#F4E8D3] shadow-xs overflow-hidden">
          {groupExpenses.length === 0 ? (
            <div className="p-10 text-center">
              <p className="font-heading text-lg font-bold text-[#285B66]">
                No expenses in this group yet
              </p>
              <Link
                to="/add-expense"
                className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-[#285B66] text-[#FFFCF5] font-label text-xs font-bold px-5 py-2.5"
              >
                <Plus className="w-4 h-4" />
                <span>Add First Expense</span>
              </Link>
            </div>
          ) : (
            groupExpenses.map((exp) => (
              <div
                key={exp.id}
                className="p-5 flex items-center justify-between gap-4 hover:bg-[#F4E8D3]/25 transition"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-2xl bg-[#F8E9A9]/65 flex items-center justify-center text-[#285B66] shrink-0">
                    <Receipt className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-heading text-base font-bold text-[#285B66] truncate">
                      {exp.name}
                    </h3>
                    <p className="text-xs text-[#285B66]/70 mt-0.5">
                      {exp.date} • Paid by{' '}
                      <strong className="text-[#285B66]">
                        {memberNameById[exp.paidById] || exp.paidById}
                      </strong>{' '}
                      • {exp.category}
                    </p>
                  </div>
                </div>
                <span className="font-heading text-lg font-bold text-[#285B66] shrink-0">
                  {formatINR(exp.amount)}
                </span>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'members' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {memberStats.map((m) => (
            <div
              key={m.id || m.email}
              className="rounded-3xl bg-[#FFFCF5] border border-[#285B66]/12 p-5 text-center shadow-xs"
            >
              <div className="w-14 h-14 rounded-full border-2 border-[#8CCED5] mx-auto mb-3 flex items-center justify-center overflow-hidden">
                <UserAvatar
                  user={user}
                  email={m.email}
                  name={m.name}
                  stickerId={m.stickerId}
                  size="md"
                />
              </div>
              <h3 className="font-heading text-lg font-bold text-[#285B66] inline-flex items-center justify-center gap-1.5 flex-wrap">
                <span>{m.name}</span>
                <AdminBadge role={m.role} />
              </h3>
              <div className="mt-3 space-y-1 text-xs font-medium text-[#285B66]/75">
                <p>
                  Paid: <strong className="text-[#285B66]">{formatINR(m.paid)}</strong>
                </p>
                <p>
                  Share: <strong className="text-[#285B66]">{formatINR(m.share)}</strong>
                </p>
                <p
                  className={`font-label font-bold pt-1 ${
                    m.net >= 0 ? 'text-[#24664E]' : 'text-[#B84A39]'
                  }`}
                >
                  {m.net >= 0
                    ? `Gets back ${formatINR(m.net)}`
                    : `Owes ${formatINR(Math.abs(m.net))}`}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'settlement' && (
        <div className="rounded-3xl bg-[#FFFCF5] border border-[#285B66]/12 p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-heading text-xl font-bold text-[#285B66]">
                Group Settlement Summary
              </h2>
              <p className="text-xs text-[#285B66]/70 mt-0.5">
                View pending and completed transfers for {group.name}.
              </p>
            </div>
            <Link
              to="/settlement"
              className="inline-flex items-center gap-1.5 rounded-2xl bg-[#285B66] text-[#FFFCF5] font-label text-xs font-bold px-4 py-2.5"
            >
              <span>Open Smart Settlement</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="space-y-2.5">
            {groupSettlements.length === 0 ? (
              <p className="text-sm text-[#285B66]/70 py-4 text-center">
                No recorded transfers yet—open Smart Settlement to settle up!
              </p>
            ) : (
              groupSettlements.map((st) => (
                <div
                  key={st.id}
                  className="rounded-2xl bg-[#F4E8D3]/45 px-4 py-3 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#285B66]">
                    <span>{memberNameById[st.fromId] || st.fromId}</span>
                    <span className="text-[#285B66]/50">→</span>
                    <span>{memberNameById[st.toId] || st.toId}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-heading font-bold text-base text-[#285B66]">
                      {formatINR(st.amount)}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-label text-[11px] font-bold ${
                        st.status === 'COMPLETED'
                          ? 'bg-[#B8DCCB] text-[#24664E]'
                          : 'bg-[#F3A99A]/50 text-[#8A3222]'
                      }`}
                    >
                      {st.status === 'COMPLETED' ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <Clock className="w-3.5 h-3.5" />
                      )}
                      {st.status === 'COMPLETED' ? 'Settled' : 'Pending'}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </AppLayout>
  );
}
