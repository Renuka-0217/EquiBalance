import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { equibalanceApi, getAuthToken, setAuthToken } from '../services/api';

const EquiBalanceContext = createContext(null);

const STICKER_STORAGE_KEY = 'equibalance_user_stickers';

function getSavedStickers() {
  try {
    return JSON.parse(localStorage.getItem(STICKER_STORAGE_KEY) || '{}');
  } catch {
    return {};
  }
}

function getStickerForUser(userKey) {
  const map = getSavedStickers();
  return map[String(userKey)] || 'woman-classic';
}

function saveStickerForUser(userKey, stickerId) {
  const map = getSavedStickers();
  map[String(userKey)] = stickerId;
  localStorage.setItem(STICKER_STORAGE_KEY, JSON.stringify(map));
}

export function toPaise(val) {
  const n = Number(val);
  return Number.isFinite(n) ? Math.round(n * 100) : 0;
}

export function fromPaise(paise) {
  return Number((paise / 100).toFixed(2));
}

export function formatINR(amount) {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(num);
}

export function computeShares({ amount, splitType = 'EQUAL', participantIds = [], customShares = {} }) {
  const totalPaise = toPaise(amount);
  if (totalPaise <= 0 || !Array.isArray(participantIds) || participantIds.length === 0) {
    return { valid: false, error: 'Enter a valid amount and select at least one participant.', shares: {} };
  }

  if (splitType === 'CUSTOM' || splitType === 'EXACT') {
    let sum = 0;
    const shares = {};
    for (const id of participantIds) {
      const p = toPaise(customShares[id] ?? 0);
      if (p < 0) return { valid: false, error: 'Shares cannot be negative.', shares: {} };
      shares[id] = fromPaise(p);
      sum += p;
    }
    if (sum !== totalPaise) {
      return {
        valid: false,
        error: `Custom shares (${formatINR(fromPaise(sum))}) must match total (${formatINR(fromPaise(totalPaise))}).`,
        shares,
      };
    }
    return { valid: true, error: null, shares };
  }

  const count = participantIds.length;
  const base = Math.floor(totalPaise / count);
  let rem = totalPaise - base * count;
  const shares = {};

  for (const id of participantIds) {
    const extra = rem > 0 ? 1 : 0;
    if (rem > 0) rem -= 1;
    shares[id] = fromPaise(base + extra);
  }

  return { valid: true, error: null, shares };
}

const DEFAULT_AVATAR =
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80';

const COVER_BY_CATEGORY = {
  Travel: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1000&q=80',
  Food: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80',
  Accommodation: 'https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&w=1000&q=80',
  Shopping: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1000&q=80',
};

function mapSpaceFromBackend(space) {
  const category = space.category || 'Travel';
  return {
    id: String(space.id),
    name: space.name,
    description: space.description || 'Shared group expenses & trip balances',
    category,
    coverImage: COVER_BY_CATEGORY[category] || COVER_BY_CATEGORY.Travel,
    status: 'Active',
    createdAt: space.createdAt ? new Date(space.createdAt).toLocaleDateString('en-IN') : 'Today',
    members: (space.members || []).map((m) => ({
      id: String(m.userId),
      userId: m.userId,
      name: m.fullName,
      email: m.email,
      role: m.role,
      avatar: DEFAULT_AVATAR,
      avatarSticker: getStickerForUser(m.email),
    })),
  };
}

function mapExpenseFromBackend(exp) {
  return {
    id: String(exp.id),
    groupId: String(exp.spaceId),
    name: exp.title,
    amount: Number(exp.totalAmount || 0),
    date: exp.expenseDate || '',
    category: exp.category || 'Others',
    paidById: String(exp.paidByUserId),
    paidByName: exp.paidByName || '',
    splitType: exp.splitType === 'EQUAL' ? 'EQUAL' : 'CUSTOM',
    participantIds: (exp.splits || []).map((s) => String(s.userId)),
    customShares: Object.fromEntries(
      (exp.splits || []).map((s) => [String(s.userId), Number(s.shareAmount || 0)])
    ),
    notes: exp.description || '',
  };
}

function mapSettlementFromBackend(st) {
  return {
    id: String(st.id),
    groupId: String(st.spaceId),
    fromId: String(st.payerId),
    fromName: st.payerName,
    toId: String(st.payeeId),
    toName: st.payeeName,
    amount: Number(st.amount || 0),
    status: st.status === 'CONFIRMED' ? 'COMPLETED' : st.status,
    settledAt: st.confirmedAt || st.markedPaidAt || null,
  };
}

export function EquiBalanceProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('equibalance_user');
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        ...parsed,
        avatarSticker: parsed.avatarSticker || getStickerForUser(parsed.email),
      };
    }
    return {
      id: null,
      name: 'Guest',
      email: '',
      avatar: DEFAULT_AVATAR,
      avatarSticker: 'woman-classic',
    };
  });
  const [isAuthenticated, setIsAuthenticated] = useState(() => Boolean(getAuthToken()));
  const [groups, setGroups] = useState([]);
  const [selectedGroupId, setSelectedGroupId] = useState('');
  const [expenses, setExpenses] = useState([]);
  const [settlements, setSettlements] = useState([]);
  const [settlementSummary, setSettlementSummary] = useState(null);
  const [loading, setLoading] = useState(false);

  const activeGroup = useMemo(
    () => groups.find((g) => g.id === String(selectedGroupId)) || groups[0] || null,
    [groups, selectedGroupId]
  );

  // Load spaces for authenticated user
  const refreshSpaces = useCallback(async () => {
    if (!getAuthToken()) return [];
    setLoading(true);
    try {
      const data = await equibalanceApi.getMySpaces();
      const mapped = (data || []).map(mapSpaceFromBackend);
      setGroups(mapped);
      if (mapped.length > 0 && !selectedGroupId) {
        setSelectedGroupId(mapped[0].id);
      }
      return mapped;
    } finally {
      setLoading(false);
    }
  }, [selectedGroupId]);

  // Refresh a single space's details (including latest members list)
  const refreshSpaceDetails = useCallback(async (spaceId) => {
    if (!getAuthToken() || !spaceId) return null;
    const updated = await equibalanceApi.getSpaceDetails(spaceId);
    const mapped = mapSpaceFromBackend(updated);
    setGroups((prev) => prev.map((g) => (g.id === mapped.id ? mapped : g)));
    return mapped;
  }, []);

  // Load expenses & settlement summary for a space
  const refreshSpaceData = useCallback(async (spaceId) => {
    if (!getAuthToken() || !spaceId) return;
    try {
      const [expData, sumData] = await Promise.all([
        equibalanceApi.getExpenses(spaceId),
        equibalanceApi.getSettlementSummary(spaceId),
      ]);
      const mappedExp = (expData || []).map(mapExpenseFromBackend);
      setExpenses((prev) => {
        const others = prev.filter((e) => e.groupId !== String(spaceId));
        return [...mappedExp, ...others];
      });
      setSettlementSummary(sumData || null);
      if (sumData?.settlementHistory) {
        const mappedSt = sumData.settlementHistory.map(mapSettlementFromBackend);
        setSettlements((prev) => {
          const others = prev.filter((s) => s.groupId !== String(spaceId));
          return [...mappedSt, ...others];
        });
      }
    } catch (err) {
      console.error('Failed to load space data:', err);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      refreshSpaces();
    }
  }, [isAuthenticated, refreshSpaces]);

  useEffect(() => {
    if (isAuthenticated && selectedGroupId) {
      refreshSpaceData(selectedGroupId);
    }
  }, [isAuthenticated, selectedGroupId, refreshSpaceData]);

  // Auth actions matching AuthController
  async function login({ email, password }) {
    const auth = await equibalanceApi.login({ email, password });
    setAuthToken(auth.token);
    const stickerId = getStickerForUser(auth.email);
    const nextUser = {
      id: String(auth.userId),
      userId: auth.userId,
      name: auth.fullName,
      email: auth.email,
      avatar: DEFAULT_AVATAR,
      avatarSticker: stickerId,
    };
    localStorage.setItem('equibalance_user', JSON.stringify(nextUser));
    setUser(nextUser);
    setIsAuthenticated(true);
    return nextUser;
  }

  async function register({ fullName, email, password, avatarSticker }) {
    const auth = await equibalanceApi.register({ fullName, email, password });
    setAuthToken(auth.token);
    const chosenSticker = avatarSticker || 'woman-classic';
    saveStickerForUser(auth.email, chosenSticker);
    const nextUser = {
      id: String(auth.userId),
      userId: auth.userId,
      name: auth.fullName,
      email: auth.email,
      avatar: DEFAULT_AVATAR,
      avatarSticker: chosenSticker,
    };
    localStorage.setItem('equibalance_user', JSON.stringify(nextUser));
    setUser(nextUser);
    setIsAuthenticated(true);
    return nextUser;
  }

  function updateProfileSticker(stickerId) {
    if (user?.email) {
      saveStickerForUser(user.email, stickerId);
    }
    const nextUser = { ...user, avatarSticker: stickerId };
    localStorage.setItem('equibalance_user', JSON.stringify(nextUser));
    setUser(nextUser);
    setGroups((prev) =>
      prev.map((g) => ({
        ...g,
        members: g.members.map((m) =>
          m.email === user.email ? { ...m, avatarSticker: stickerId } : m
        ),
      }))
    );
  }

  function updateProfileDetails({ name, email, avatarSticker }) {
    const prevEmail = user?.email;
    const nextEmail = (email ?? user?.email ?? '').trim();
    const nextName = (name ?? user?.name ?? '').trim() || user?.name;
    const nextSticker = avatarSticker || user?.avatarSticker || 'man-classic';

    if (nextEmail) {
      saveStickerForUser(nextEmail, nextSticker);
    }

    const nextUser = {
      ...user,
      name: nextName,
      email: nextEmail,
      avatarSticker: nextSticker,
    };
    localStorage.setItem('equibalance_user', JSON.stringify(nextUser));
    setUser(nextUser);

    setGroups((prev) =>
      prev.map((g) => ({
        ...g,
        members: g.members.map((m) =>
          m.email === prevEmail || m.email === nextEmail
            ? { ...m, name: nextName, email: nextEmail, avatarSticker: nextSticker }
            : m
        ),
      }))
    );
  }

  async function resetPassword({ currentPassword, newPassword, confirmPassword }) {
    if (!currentPassword || !newPassword || !confirmPassword) {
      throw new Error('Please fill in current, new, and confirm password.');
    }
    if (newPassword.length < 6) {
      throw new Error('New password must be at least 6 characters.');
    }
    if (newPassword !== confirmPassword) {
      throw new Error('New passwords do not match.');
    }

    const resetLog = {
      email: user?.email || '',
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem('equibalance_last_pw_reset', JSON.stringify(resetLog));
    return true;
  }

  function logout() {
    setAuthToken(null);
    localStorage.removeItem('equibalance_user');
    setUser({
      id: null,
      name: 'Guest',
      email: '',
      avatar: DEFAULT_AVATAR,
      avatarSticker: 'woman-classic',
    });
    setIsAuthenticated(false);
    setGroups([]);
    setExpenses([]);
    setSettlements([]);
    setSettlementSummary(null);
    setSelectedGroupId('');
  }

  // Space creation matching CreateSpaceRequest
  async function createGroup({ name, description, category }) {
    const created = await equibalanceApi.createSpace({
      name: name.trim(),
      description: description?.trim() || '',
      category: category || 'Travel',
    });
    const mapped = mapSpaceFromBackend(created);
    setGroups((prev) => [mapped, ...prev]);
    setSelectedGroupId(mapped.id);
    return mapped;
  }

  // Add member matching AddMemberRequest
  async function addMemberToGroup(spaceId, email) {
    const updated = await equibalanceApi.addMember(spaceId, { email: email.trim() });
    const mapped = mapSpaceFromBackend(updated);
    setGroups((prev) => prev.map((g) => (g.id === mapped.id ? mapped : g)));
    return mapped;
  }

  // Expense creation matching CreateExpenseRequest
  async function addExpense(newExpense) {
    const spaceId = Number(newExpense.groupId || selectedGroupId);
    const payload = {
      title: newExpense.name,
      description: newExpense.notes || '',
      totalAmount: Number(newExpense.amount),
      paidByUserId: Number(newExpense.paidById),
      splitType: newExpense.splitType === 'CUSTOM' ? 'EXACT' : 'EQUAL',
      category: newExpense.category || 'Food',
      expenseDate: newExpense.date,
      participantUserIds: (newExpense.participantIds || []).map(Number),
      memberValues:
        newExpense.splitType === 'CUSTOM'
          ? Object.fromEntries(
              Object.entries(newExpense.customShares || {}).map(([k, v]) => [
                Number(k),
                Number(v),
              ])
            )
          : {},
    };

    const saved = await equibalanceApi.createExpense(spaceId, payload);
    const mapped = mapExpenseFromBackend(saved);
    setExpenses((prev) => [mapped, ...prev]);
    await refreshSpaceData(spaceId);
    return mapped;
  }

  // Mark settlement paid & refresh balances from MySQL
  async function markSettlementCompleted(_settlementId, groupId, _fromId, toId, amount) {
    const spaceId = Number(groupId || selectedGroupId);
    const record = await equibalanceApi.markSettlementPaid(spaceId, {
      payeeUserId: Number(toId),
      amount: Number(amount),
    });
    await refreshSpaceData(spaceId);
    return mapSettlementFromBackend(record);
  }

  async function confirmSettlement(groupId, settlementId) {
    const spaceId = Number(groupId || selectedGroupId);
    const record = await equibalanceApi.confirmSettlement(spaceId, Number(settlementId));
    await refreshSpaceData(spaceId);
    return mapSettlementFromBackend(record);
  }

  const value = {
    user,
    setUser,
    isAuthenticated,
    setIsAuthenticated,
    loading,
    groups,
    activeGroup,
    selectedGroupId,
    setSelectedGroupId,
    expenses,
    settlements,
    settlementSummary,
    login,
    register,
    updateProfileSticker,
    updateProfileDetails,
    resetPassword,
    logout,
    refreshSpaces,
    refreshSpaceDetails,
    refreshSpaceData,
    addExpense,
    createGroup,
    addMemberToGroup,
    markSettlementCompleted,
    confirmSettlement,
  };

  return (
    <EquiBalanceContext.Provider value={value}>
      {children}
    </EquiBalanceContext.Provider>
  );
}

export function useEquiBalance() {
  const ctx = useContext(EquiBalanceContext);
  if (!ctx) throw new Error('useEquiBalance must be used inside EquiBalanceProvider');
  return ctx;
}
