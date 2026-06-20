// services/organizationService.js
import api from './api';

export const organizationService = {
  // Dashboard
  getDashboard: async (userId) => {
    const response = await api.get('/organization/dashboard', {
      params: { userId },
    });
    return response.data;
  },

  // Events
  getEvents: async (userId) => {
    const response = await api.get('/organization/events', {
      params: { userId },
    });
    return response.data;
  },

  createEvent: async (eventData) => {
    const response = await api.post('/organization/events/create', eventData);
    return response.data;
  },

  // Event Registrations (Donor Management)
  getEventRegistrations: async (eventId) => {
    const response = await api.get(`/organization/events/${eventId}/registrations`);
    return response.data;
  },

  acceptDonor: async (eventId, registrationId) => {
    const response = await api.post(
      `/organization/events/${eventId}/registrations/${registrationId}/accept`
    );
    return response.data;
  },

  declineDonor: async (eventId, registrationId) => {
    const response = await api.delete(
      `/organization/events/${eventId}/registrations/${registrationId}`
    );
    return response.data;
  },

  acceptAllDonors: async (eventId) => {
    const response = await api.post(
      `/organization/events/${eventId}/registrations/accept-all`
    );
    return response.data;
  },

  declineAllDonors: async (eventId) => {
    const response = await api.delete(
      `/organization/events/${eventId}/registrations/decline-all`
    );
    return response.data;
  },

  // Event Actions
  completeEvent: async (eventId) => {
    const response = await api.post(`/organization/events/${eventId}/complete`);
    return response.data;
  },

  cancelEvent: async (eventId, data) => {
    const response = await api.post(`/organization/events/${eventId}/cancel`, data);
    return response.data;
  },

  // Event History
  getEventHistory: async (userId) => {
    const response = await api.get('/organization/event-history', {
      params: { userId },
    });
    return response.data;
  },

  // Reports & Certificates
  exportEventReport: async (eventId) => {
    const response = await api.get(`/organization/events/${eventId}/export-report`);
    return response.data;
  },

  getEventCertificate: async (eventId) => {
    const response = await api.get(`/organization/events/${eventId}/certificate`);
    return response.data;
  },
};