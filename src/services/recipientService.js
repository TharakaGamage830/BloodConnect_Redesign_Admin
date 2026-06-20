import api from './api';

export const recipientService = {
  getProfile: async () => {
    const response = await api.get('/recipient/profile');
    return response.data;
  },

  findCompatibleDonors: async (filters = {}) => {
    const response = await api.get('/recipient/donors/compatible', {
      params: filters
    });
    return response.data;
  },

  getDonorContact: async (donorId) => {
    const response = await api.get(`/recipient/donors/${donorId}/contact`);
    return response.data;
  },

  sendMessageToDonor: async (donorId, message) => {
    const response = await api.post(`/recipient/donors/${donorId}/message`, {
      message
    });
    return response.data;
  },

  getHistory: async () => {
    const response = await api.get('/recipient/history');
    return response.data;
  },

  exportHistory: async () => {
    const response = await api.get('/recipient/history/export', {
      responseType: 'blob'
    });
    return response.data;
  },

  downloadReport: async (recordId) => {
    const response = await api.get(`/recipient/history/${recordId}/report`, {
      responseType: 'blob'
    });
    return response.data;
  },

  createBloodRequest: async (requestData) => {
    const response = await api.post('/recipient/blood-request', requestData);
    return response.data;
  },
};