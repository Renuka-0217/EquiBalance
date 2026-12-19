const RAW_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://equibalance-bn3v.onrender.com';
const API_BASE_URL = RAW_BASE_URL.replace(/\/+$/, '').replace(/\/api$/i, '');
const TOKEN_KEY = 'equibalance_token';

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function setAuthToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request(path, options = {}) {
  const normalizedPath = path.startsWith('/api/')
    ? path
    : `/api${path.startsWith('/') ? '' : '/'}${path}`;

  const isAuthRoute =
    normalizedPath.startsWith('/api/auth/login') ||
    normalizedPath.startsWith('/api/auth/register');

  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token && !isAuthRoute) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${normalizedPath}`, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return null;
  }

  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!response.ok) {
    const message =
      (data && typeof data === 'object' && (data.message || data.error)) ||
      (typeof data === 'string' && data) ||
      `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return data;
}

export const equibalanceApi = {
  // Auth
  login: (payload) =>
    request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  register: (payload) =>
    request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Users (for Google-style live search in Create Group)
  searchUsers: (query = '') =>
    request(`/api/users/search?q=${encodeURIComponent(query.trim())}`),

  // Spaces / Groups
  getMySpaces: () => request('/api/spaces'),

  getSpaceDetails: (spaceId) => request(`/api/spaces/${spaceId}`),

  createSpace: (payload) =>
    request('/api/spaces', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  deleteSpace: (spaceId) =>
    request(`/api/spaces/${spaceId}`, {
      method: 'DELETE',
    }),

  addMember: (spaceId, payload) =>
    request(`/api/spaces/${spaceId}/members`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  removeMember: (spaceId, memberIdOrEmail) =>
    request(
      `/api/spaces/${spaceId}/members/${encodeURIComponent(memberIdOrEmail)}`,
      {
        method: 'DELETE',
      }
    ),

  // Expenses
  getExpenses: (spaceId) => request(`/api/spaces/${spaceId}/expenses`),

  createExpense: (spaceId, payload) =>
    request(`/api/spaces/${spaceId}/expenses`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Settlements
  getSettlementSummary: (spaceId) =>
    request(`/api/spaces/${spaceId}/settlements/summary`),

  markSettlementPaid: (spaceId, payload) =>
    request(`/api/spaces/${spaceId}/settlements/mark-paid`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  confirmSettlement: (spaceId, settlementId) =>
    request(`/api/spaces/${spaceId}/settlements/${settlementId}/confirm`, {
      method: 'POST',
    }),
};
