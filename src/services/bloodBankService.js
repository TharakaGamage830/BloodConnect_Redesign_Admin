import api from './api';

export const bloodBankService = {
  getDashboard: async (userId) => {
    const response = await api.get('/bloodbank/dashboard', {
      params: { userId },
    });
    return response.data;
  },

  getInventory: async (userId) => {
    const response = await api.get('/bloodbank/inventory', {
      params: { userId },
    });
    return response.data;
  },

  updateInventory: async (inventoryId, updateData) => {
    const response = await api.put(`/bloodbank/inventory/${inventoryId}`, updateData);
    return response.data;
  },

  createBloodRequest: async (requestData) => {
    const response = await api.post('/bloodbank/requests/create', requestData);
    return response.data;
  },

  getBloodRequests: async (userId) => {
    const response = await api.get('/bloodbank/requests', {
      params: { userId },
    });
    return response.data;
  },

  cancelBloodRequest: async (requestId) => {
    const response = await api.delete(`/bloodbank/requests/${requestId}/cancel`);
    return response.data;
  },

  getRequestHistory: async (userId) => {
    const response = await api.get('/bloodbank/request-history', {
      params: { userId },
    });
    return response.data;
  },

  exportHistory: async () => {
    const response = await api.get('/bloodbank/export-history');
    return response.data;
  },

  downloadReceipt: async (requestId) => {
    const response = await api.get(`/bloodbank/requests/${requestId}/receipt`);
    return response.data;
  },

  // ✅ Get assigned donor for a request (returns single donor as array)
  getAssignedDonors: async (requestId) => {
    const response = await api.get(`/bloodbank/requests/${requestId}/assigned-donors`);
    return response.data;
  },

  // ✅ Accept a donor with specified units
  acceptDonor: async (requestId, donorId, units) => {
    const response = await api.post(`/bloodbank/requests/${requestId}/donors/${donorId}/accept`, {
      units
    });
    return response.data;
  },

  // ✅ Reject a donor
  rejectDonor: async (requestId, donorId) => {
    const response = await api.post(`/bloodbank/requests/${requestId}/donors/${donorId}/reject`);
    return response.data;
  },

  // ✅ Complete the blood request
  completeRequest: async (requestId, totalUnits) => {
    const response = await api.post(`/bloodbank/requests/${requestId}/complete`, {
      totalUnits
    });
    return response.data;
  }
};