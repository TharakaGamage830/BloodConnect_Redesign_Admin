import api from './api';

export const adminService = {
  getDashboardSummary: async () => {
    const response = await api.get('/admin/summary');
    return response.data;
  },

  getOverview: async () => {
    const response = await api.get('/admin/overview');
    return response.data;
  },

  getPendingUsers: async () => {
    const response = await api.get('/admin/users/pending');
    return response.data;
  },

  approveUser: async (userId) => {
    const response = await api.post(`/admin/users/${userId}/approve`);
    return response.data;
  },

  rejectUser: async (userId) => {
    const response = await api.post(`/admin/users/${userId}/reject`);
    return response.data;
  },

  getPendingEvents: async () => {
    const response = await api.get('/admin/events/pending');
    return response.data;
  },

  approveEvent: async (eventId, note) => {
    const response = await api.post(`/admin/events/${eventId}/approve`, { note });
    return response.data;
  },

  rejectEvent: async (eventId, note) => {
    const response = await api.post(`/admin/events/${eventId}/reject`, { note });
    return response.data;
  },

  getEventStats: async () => {
    const response = await api.get('/admin/events/stats');
    return response.data;
  },

  getDonors: async () => {
    const response = await api.get('/admin/users/donors');
    return response.data;
  },

  getRecipients: async () => {
    const response = await api.get('/admin/users/recipients');
    return response.data;
  },
  disableUser: async (userId) => {
    const response = await api.post(`/admin/users/${userId}/disable`);
    return response.data;
  },

  enableUser: async (userId) => {
    const response = await api.post(`/admin/users/${userId}/enable`);
    return response.data;
  },

  updateUser: async (userId, userData) => {
    const response = await api.put(`/admin/users/${userId}`, userData);
    return response.data;
  },

  getReportSummary: async (filters) => {
    const response = await api.post('/admin/reports/summary', filters);
    return response.data;
  },

  generateReport: async (filters) => {
    const response = await api.post('/admin/reports/generate', filters);
    return response.data;
  },
  
  getAuditLogs: async () => {
    const response = await api.get('/admin/audit-logs');
    return response.data;
  }
};