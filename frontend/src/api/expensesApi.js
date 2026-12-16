import axiosClient from './axiosClient';

export const expensesApi = {
  getExpensesBySpace: async (spaceId) => {
    const response = await axiosClient.get(`/spaces/${spaceId}/expenses`);
    return response.data;
  },

  createExpense: async (spaceId, payload) => {
    const response = await axiosClient.post(`/spaces/${spaceId}/expenses`, payload);
    return response.data;
  },

  deleteExpense: async (spaceId, expenseId) => {
    const response = await axiosClient.delete(`/spaces/${spaceId}/expenses/${expenseId}`);
    return response.data;
  },
};
