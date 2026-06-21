import api from './api';

export const adminService = {
  getSettings: async () => {
    const response = await api.get('/user/settings');
    return response.data;
  },

  updateProfile: async (profileData) => {
    const response = await api.put('/user/profile', profileData);
    return response.data;
  },

  changePassword: async (passwordData) => {
    const response = await api.put('/user/change-password', passwordData);
    return response.data;
  },

  updateNotificationSettings: async (notificationSettings) => {
    const response = await api.put('/user/notification-settings', notificationSettings);
    return response.data;
  },

  updatePrivacySettings: async (privacySettings) => {
    const response = await api.put('/user/privacy-settings', privacySettings);
    return response.data;
  },

  getNotifications: async () => {
    const response = await api.get('/user/notifications');
    return response.data;
  },

  markNotificationAsRead: async (notificationId) => {
    const response = await api.put(`/user/notifications/${notificationId}/read`);
    return response.data;
  },

  uploadProfilePicture: async (formData) => {
    const response = await api.post('/user/profile-picture', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },
};