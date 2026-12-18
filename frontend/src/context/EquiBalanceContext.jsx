import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { equibalanceApi, getAuthToken, setAuthToken } from '../services/api';

const EquiBalanceContext = createContext(null);

const STICKER_STORAGE_KEY = 'equibalance_user_stickers';
const COVERS_STORAGE_KEY = 'equibalance_group_covers';
const KNOWN_USERS_KEY = 'equibalance_known_users';

export const COVER_PRESETS = [
  {
    id: 'goa-palms',
    label: 'Goa Palms',
    category: 'Travel',
    url: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'turquoise-bay',
    label: 'Turquoise Bay',
    category: 'Travel',
    url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'cliff-villa',
    label: 'Cliff Stay',
    category: 'Accommodation',
    url: 'https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'beach-shack',
    label: 'Beach Shack',
    category: 'Food',
    url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'night-market',
    label: 'Night Bazaar',
    category: 'Shopping',
    url: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'mountain-road',
    label: 'Ghat Drive',
    category: 'Travel',
    url: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'sunset-cafe',
    label: 'Sunset Cafe',
    category: 'Food',
    url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'pool-resort',
    label: 'Poolside',
    category: 'Accommodation',
    url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=80',
  },
];

const DEFAULT_AVATAR =
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80';

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function readJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback));
  } catch {
    return fallback;
  }
}

function getStickerForUser(userKey) {
  const map = readJson(STICKER_STORAGE_KEY, {});
  const normalized = normalizeEmail(userKey);
  return map[normalized] || map[String(userKey)] || 'woman-classic';
}

function saveStickerForUser(userKey, stickerId) {
  if (!userKey) return;
  const map = readJson(STICKER_STORAGE_KEY, {});
  map[normalizeEmail(userKey)] = stickerId;
  localStorage.setItem(STICKER_STORAGE_KEY, JSON.stringify(map));
}

function getCoverMap() {
  return readJson(COVERS_STORAGE_KEY, {});
}

function saveCoverForGroup(groupId, coverUrl) {
  if (!groupId || !coverUrl) return;
  const map = getCoverMap();
  map[String(groupId)] = coverUrl;
  localStorage.setItem(COVERS_STORAGE_KEY, JSON.stringify(map));
}

function recordKnownUsers(entries = []) {
  const current = readJson(KNOWN_USERS_KEY, []);
  const byEmail = new Map(
    current.map((u) => [normalizeEmail(u.email), u])
  );
  for (const item of entries) {
    if (!item?.email) continue;
    const key = normalizeEmail(item.email);
    const prev = byEmail.get(key) || {};
    byEmail.set(key, {
      id: item.id ?? prev.id ?? key,
      name: item.name || prev.name || key,
      email: item.email.trim(),
      avatarSticker:
        item.avatarSticker || prev.avatarSticker || getStickerForUser(key),
    });
  }
  const next = Array.from(byEmail.values());
  localStorage.setItem(KNOWN_USERS_KEY, JSON.stringify(next));
  return next;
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

export function computeShares({
  amount,
  splitType = 'EQUAL',
  participantIds = [],
  customShares = {},
}) {
  const totalPaise = toPaise(amount);
  if (
    totalPaise <= 0 ||
    !Array.isArray(participantIds) ||
    participantIds.length === 0
  ) {
    return {
      valid: false,
      error: 'Enter a valid amount and select at least one participant.',
      shares: {},
    };
  }

  if (splitType === 'CUSTOM' || splitType === 'EXACT') {
    let sum = 0;
    const shares = {};
    for (const id of participantIds) {
      const p = toPaise(customShares[id] ?? 0);
      if (p < 0) {
        return {
          valid: false,
          error: 'Shares cannot be negative.',
          shares: {},
        };
      }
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

function resolveCoverImage(spaceId, category) {
  const covers = getCoverMap();
  if (covers[String(spaceId)]) return covers[String(spaceId)];
  const preset = COVER_PRESETS.find((p) => p.category === category);
  return preset ? preset.url : COVER_PRESETS[0].url;
}

function mapSpaceFromBackend(space) {
  const category = space.category || 'Travel';
  return {
    id: String(space.id),
    name: space.name,
    description: space.description || 'Shared group expenses & trip balances',
    category,
    coverImage: resolveCoverImage(space.id, category),
    status: 'Active',
    createdAt: space.createdAt
      ? new Date(space.createdAt).toLocaleDateString('en-IN')
      : 'Today',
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
      (exp.splits || []).map((s) => [
        String(s.userId),
        Number(s.shareAmount || 0),
      ])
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
  const [isAuthenticated, setIsAuthenticated] = useState(() =>
    Boolean(getAuthToken())
  );
  const [groups, setGroups] = useState([]);
  const [selectedGroupId, setSelectedGroupId] = useState('');
  const [expenses, setExpenses] = useState([]);
  const [settlements, setSettlements] = useState([]);
  const [settlementSummary, setSettlementSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [knownUsers, setKnownUsers] = useState(() =>
    readJson(KNOWN_USERS_KEY, [])
  );

  const activeGroup = useMemo(
    () =>
      groups.find((g) => g.id === String(selectedGroupId)) || groups[0] || null,
    [groups, selectedGroupId]
  );

  const scopedExpenses = useMemo(() => {
    const allowedIds = new Set(groups.map((g) => String(g.id)));
    return expenses.filter((e) => allowedIds.has(String(e.groupId)));
  }, [expenses, groups]);

  const scopedSettlements = useMemo(() => {
    const allowedIds = new Set(groups.map((g) => String(g.id)));
    return settlements.filter((s) => allowedIds.has(String(s.groupId)));
  }, [settlements, groups]);

  const resolveMemberSticker = useCallback(
    (email, fallbackSticker) => {
      const key = normalizeEmail(email);
      if (key && key === normalizeEmail(user?.email) && user?.avatarSticker) {
        return user.avatarSticker;
      }
      if (key) {
        const saved = getStickerForUser(key);
        if (saved) return saved;
      }
      return fallbackSticker || 'woman-classic';
    },
    [user?.email, user?.avatarSticker]
  );

  const clearAccountState = useCallback(() => {
    setGroups([]);
    setSelectedGroupId('');
    setExpenses([]);
    setSettlements([]);
    setSettlementSummary(null);
  }, []);

  const refreshSpaces = useCallback(async () => {
    if (!getAuthToken()) return [];
    setLoading(true);
    try {
      const data = await equibalanceApi.getMySpaces();
      const mapped = (data || []).map(mapSpaceFromBackend);
      setGroups(mapped);

      const discovered = mapped.flatMap((g) =>
        g.members.map((m) => ({
          id: m.id,
          name: m.name,
          email: m.email,
          avatarSticker: m.avatarSticker,
        }))
      );
      setKnownUsers(recordKnownUsers(discovered));

      if (mapped.length > 0) {
        setSelectedGroupId((prev) =>
          mapped.some((g) => g.id === String(prev)) ? String(prev) : mapped[0].id
        );
      } else {
        setSelectedGroupId('');
        setExpenses([]);
        setSettlements([]);
      }
      return mapped;
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshSpaceDetails = useCallback(async (spaceId) => {
    if (!getAuthToken() || !spaceId) return null;
    const updated = await equibalanceApi.getSpaceDetails(spaceId);
    const mapped = mapSpaceFromBackend(updated);
    setGroups((prev) => prev.map((g) => (g.id === mapped.id ? mapped : g)));
    setKnownUsers(recordKnownUsers(mapped.members));
    return mapped;
  }, []);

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
    } else {
      clearAccountState();
    }
  }, [isAuthenticated, refreshSpaces, clearAccountState]);

  useEffect(() => {
    if (isAuthenticated && selectedGroupId) {
      refreshSpaceData(selectedGroupId);
    }
  }, [isAuthenticated, selectedGroupId, refreshSpaceData]);

  async function login({ email, password }) {
    clearAccountState();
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
    setKnownUsers(recordKnownUsers([nextUser]));
    setUser(nextUser);
    setIsAuthenticated(true);
    return nextUser;
  }

  async function register({ fullName, email, password, avatarSticker }) {
    clearAccountState();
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
    setKnownUsers(recordKnownUsers([nextUser]));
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
    setKnownUsers(recordKnownUsers([nextUser]));
    setUser(nextUser);
    setGroups((prev) =>
      prev.map((g) => ({
        ...g,
        members: g.members.map((m) =>
          normalizeEmail(m.email) === normalizeEmail(user.email)
            ? { ...m, avatarSticker: stickerId }
            : m
        ),
      }))
    );
  }

  function updateProfileDetails({ name, email, avatarSticker }) {
    const prevEmail = normalizeEmail(user?.email);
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
    setKnownUsers(recordKnownUsers([nextUser]));
    setUser(nextUser);

    setGroups((prev) =>
      prev.map((g) => ({
        ...g,
        members: g.members.map((m) => {
          const mKey = normalizeEmail(m.email);
          return mKey === prevEmail || mKey === normalizeEmail(nextEmail)
            ? {
                ...m,
                name: nextName,
                email: nextEmail,
                avatarSticker: nextSticker,
              }
            : m;
        }),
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
    clearAccountState();
  }

  async function createGroup({
    name,
    description,
    category,
    coverImage,
    memberEmails = [],
  }) {
    const created = await equibalanceApi.createSpace({
      name: name.trim(),
      description: description?.trim() || '',
      category: category || 'Travel',
    });

    if (coverImage) {
      saveCoverForGroup(created.id, coverImage);
    }

    let latestSpace = created;
    const uniqueEmails = Array.from(
      new Set(
        (memberEmails || [])
          .map((e) => normalizeEmail(e))
          .filter((e) => e && e !== normalizeEmail(user?.email))
      )
    );

    for (const email of uniqueEmails) {
      try {
        latestSpace = await equibalanceApi.addMember(created.id, { email });
      } catch (err) {
        console.warn(`Could not add member ${email}:`, err);
      }
    }

    const mapped = mapSpaceFromBackend(latestSpace);
    if (coverImage) mapped.coverImage = coverImage;

    setGroups((prev) => [mapped, ...prev]);
    setSelectedGroupId(mapped.id);
    setKnownUsers(recordKnownUsers(mapped.members));
    return mapped;
  }

  async function deleteGroup(spaceId) {
    const idStr = String(spaceId);
    if (equibalanceApi.deleteSpace) {
      await equibalanceApi.deleteSpace(spaceId);
    }

    const covers = getCoverMap();
    delete covers[idStr];
    localStorage.setItem(COVERS_STORAGE_KEY, JSON.stringify(covers));

    setGroups((prev) => {
      const remaining = prev.filter((g) => String(g.id) !== idStr);
      setSelectedGroupId((curr) =>
        String(curr) === idStr ? remaining[0]?.id || '' : curr
      );
      return remaining;
    });
    setExpenses((prev) => prev.filter((e) => String(e.groupId) !== idStr));
    setSettlements((prev) => prev.filter((s) => String(s.groupId) !== idStr));
  }

  async function updateGroupCover(spaceId, coverImage) {
    saveCoverForGroup(spaceId, coverImage);
    setGroups((prev) =>
      prev.map((g) => (g.id === String(spaceId) ? { ...g, coverImage } : g))
    );
  }

  async function addMemberToGroup(spaceId, email) {
    const updated = await equibalanceApi.addMember(spaceId, {
      email: email.trim(),
    });
    const mapped = mapSpaceFromBackend(updated);
    setGroups((prev) => prev.map((g) => (g.id === mapped.id ? mapped : g)));
    setKnownUsers(recordKnownUsers(mapped.members));
    return mapped;
  }

  async function removeMemberFromGroup(spaceId, memberIdOrEmail) {
    const idStr = String(spaceId);
    if (equibalanceApi.removeMember) {
      const updated = await equibalanceApi.removeMember(
        spaceId,
        memberIdOrEmail
      );
      if (updated?.members) {
        const mapped = mapSpaceFromBackend(updated);
        setGroups((prev) => prev.map((g) => (g.id === mapped.id ? mapped : g)));
        return mapped;
      }
    }

    let updatedGroup = null;
    setGroups((prev) =>
      prev.map((g) => {
        if (String(g.id) !== idStr) return g;
        const nextMembers = (g.members || []).filter(
          (m) =>
            String(m.id) !== String(memberIdOrEmail) &&
            normalizeEmail(m.email) !== normalizeEmail(memberIdOrEmail)
        );
        updatedGroup = { ...g, members: nextMembers };
        return updatedGroup;
      })
    );
    return updatedGroup;
  }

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

  async function markSettlementCompleted(
    _settlementId,
    groupId,
    _fromId,
    toId,
    amount
  ) {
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
    const record = await equibalanceApi.confirmSettlement(
      spaceId,
      Number(settlementId)
    );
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
    expenses: scopedExpenses,
    settlements: scopedSettlements,
    settlementSummary,
    knownUsers,
    resolveMemberSticker,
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
    deleteGroup,
    updateGroupCover,
    addMemberToGroup,
    removeMemberFromGroup,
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
  if (!ctx) {
    throw new Error('useEquiBalance must be used inside EquiBalanceProvider');
  }
  return ctx;
}
