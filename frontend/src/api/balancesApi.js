import axiosClient from './axiosClient';

export const balancesApi = {
  getSpaceBalances: async (spaceId) => {
    const response = await axiosClient.get(`/spaces/${spaceId}/balances`);
    return response.data;
  },

  getSettlements: async (spaceId) => {
    const response = await axiosClient.get(`/spaces/${spaceId}/settlements`);
    return response.data;
  },

  recordSettlement: async (spaceId, payload) => {
    const response = await axiosClient.post(`/spaces/${spaceId}/settlements`, payload);
    return response.data;
  },
};
