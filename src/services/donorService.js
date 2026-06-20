// services/donorService.js
// Complete service with all API calls

import api from './api';

export const donorService = {
  getDashboard: async (userId) => {
    const response = await api.get(`/donor/dashboard/${userId}`);
    return response.data;
  },

  getBloodRequests: async (userId) => {
    const response = await api.get('/donor/blood-requests', {
      params: { userId },
    });
    return response.data;
  },

  assignToRequest: async (requestId, userId) => {
    const response = await api.post(`/donor/blood-requests/${requestId}/assign`, {
      userId,
    });
    return response.data;
  },

  // ✅ NEW: Cancel blood request assignment
  cancelBloodRequestAssignment: async (requestId, userId) => {
    const response = await api.delete(`/donor/blood-requests/${requestId}/cancel`, {
      data: { userId } // ✅ IMPORTANT: Use 'data' for DELETE requests with body
    });
    return response.data;
  },

  getEvents: async (userId) => {
    const response = await api.get('/donor/events', {
      params: { userId },
    });
    return response.data;
  },

  registerForEvent: async (eventId, userId) => {
    const response = await api.post(`/donor/events/${eventId}/register`, {
      userId,
    });
    return response.data;
  },

 cancelEventRegistration: async (eventId, userId) => {
  const response = await api.delete(`/donor/events/${eventId}/cancel`, {
    data: { userId }
  });
  return response.data;
}
,

  getDonationHistory: async (userId) => {
    const response = await api.get('/donor/donation-history', {
      params: { userId },
    });
    return response.data;
  },

  getNotifications: async () => {
    const response = await api.get('/donor/notifications');
    return response.data;
  },

  markNotificationAsRead: async (notificationId) => {
    const response = await api.put(`/donor/notifications/${notificationId}/read`);
    return response.data;
  }
};