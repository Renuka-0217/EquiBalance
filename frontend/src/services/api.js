const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

export function getAuthToken() {
  return localStorage.getItem('equibalance_token');
}

export function setAuthToken(token) {
  if (token) {
    localStorage.setItem('equibalance_token', token);
  } else {
    localStorage.removeItem('equibalance_token');
  }
}

async function request(path, options = {}) {
  const token = getAuthToken();
  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!res.ok) {
    const errorText = await res.text();
    let message = `Request failed with status ${res.status}`;
    try {
      const parsed = JSON.parse(errorText);
      message = parsed?.message || parsed?.error || message;
    } catch {
      if (errorText) message = errorText;
    }
    throw new Error(message);
  }

  if (res.status === 204) return null;
  return res.json();
}

export const equibalanceApi = {
  // AuthController
  register: (payload) =>
    request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  login: (payload) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // ExpenseSpaceController
  getMySpaces: () => request('/spaces'),
  createSpace: (payload) =>
    request('/spaces', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getSpaceDetails: (spaceId) => request(`/spaces/${spaceId}`),
  addMember: (spaceId, payload) =>
    request(`/spaces/${spaceId}/members`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // ExpenseController
  getExpenses: (spaceId) => request(`/spaces/${spaceId}/expenses`),
  createExpense: (spaceId, payload) =>
    request(`/spaces/${spaceId}/expenses`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateExpense: (spaceId, expenseId, payload) =>
    request(`/spaces/${spaceId}/expenses/${expenseId}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteExpense: (spaceId, expenseId) =>
    request(`/spaces/${spaceId}/expenses/${expenseId}`, {
      method: 'DELETE',
    }),

  // BalanceSettlementController
  getSettlementSummary: (spaceId) =>
    request(`/spaces/${spaceId}/settlements/summary`),
  markSettlementPaid: (spaceId, payload) =>
    request(`/spaces/${spaceId}/settlements/mark-paid`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  confirmSettlement: (spaceId, settlementId) =>
    request(`/spaces/${spaceId}/settlements/${settlementId}/confirm`, {
      method: 'POST',
    }),
};
