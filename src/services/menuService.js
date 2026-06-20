import api from './api';

export const menuService = {
  /**
   * @param {string} role
   * @returns {Promise<Array>} 
   */
  getMenuByRole: async (role) => {
    try {
      const response = await api.get(`/menu/${role}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching menu:', error);
      throw error;
    }
  },

  /**
   * Get menu item by ID
   * @param {string} role 
   * @param {string} itemId 
   * @returns {Promise<Object>} 
   */
  getMenuItem: async (role, itemId) => {
    try {
      const response = await api.get(`/menu/${role}/${itemId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching menu item:', error);
      throw error;
    }
  },

  _menuCache: {},

  /**
   * Get menu with caching
   * @param {string} role - User role
   * @returns {Promise<Array>} Cached or fresh menu items
   */
  getMenuWithCache: async (role) => {

    if (menuService._menuCache[role]) {
      return menuService._menuCache[role];
    }

    const menuItems = await menuService.getMenuByRole(role);
    menuService._menuCache[role] = menuItems;
    return menuItems;
  },

 
  clearCache: () => {
    menuService._menuCache = {};
  },

  /**
   * Clear cache for specific role
   * @param {string} role 
   */
  clearRoleCache: (role) => {
    delete menuService._menuCache[role];
  }
};