import axiosClient from './axiosClient';

export const spacesApi = {
  getAllSpaces: async () => {
    const response = await axiosClient.get('/spaces');
    return response.data;
  },

  getSpaceById: async (spaceId) => {
    const response = await axiosClient.get(`/spaces/${spaceId}`);
    return response.data;
  },

  createSpace: async ({ name, description }) => {
    const response = await axiosClient.post('/spaces', { name, description });
    return response.data;
  },

  addMember: async (spaceId, { email, fullName }) => {
    const response = await axiosClient.post(`/spaces/${spaceId}/members`, {
      email,
      fullName,
    });
    return response.data;
  },
};
