import api from './api';

export const userService = {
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
};