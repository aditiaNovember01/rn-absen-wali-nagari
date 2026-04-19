import AsyncStorage from '@react-native-async-storage/async-storage';
import {API_CONFIG} from './api.config';

const STORAGE_KEYS = {
  TOKEN: '@auth_token',
  USER: '@auth_user',
};

export interface User {
  id: number;
  username: string;
  name: string;
  email: string;
  nip: string;
  position: string;
  department: string;
  avatar?: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  data?: {
    token: string;
    user: User;
  };
  message?: string;
}

const authService = {
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(credentials),
      });

      const data = await response.json();

      if (data.success && data.data) {
        await this.saveToken(data.data.token);
        await this.saveUser(data.data.user);
      }

      return data;
    } catch {
      return {
        success: false,
        message: 'Terjadi kesalahan saat login',
      };
    }
  },

  async logout(): Promise<void> {
    try {
      const token = await this.getToken();
      
      if (token) {
        await fetch(`${API_CONFIG.BASE_URL}/auth/logout`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
          },
        });
      }
    } catch {
    } finally {
      // Clear FCM token
      const notificationService = require('./notificationService').default;
      await notificationService.deleteToken();
      
      await this.clearAuth();
    }
  },

  async getAuthenticatedUser(): Promise<User | null> {
    try {
      const token = await this.getToken();
      
      if (!token) {
        return null;
      }

      const response = await fetch(`${API_CONFIG.BASE_URL}/auth/user`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (data.success && data.data) {
        await this.saveUser(data.data);
        return data.data;
      }

      return null;
    } catch {
      return null;
    }
  },

  async saveToken(token: string): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.TOKEN, token);
    } catch {
      // Error handled silently
    }
  },

  async getToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(STORAGE_KEYS.TOKEN);
    } catch {
      return null;
    }
  },

  async saveUser(user: User): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    } catch {
      // Error handled silently
    }
  },

  async getUser(): Promise<User | null> {
    try {
      const userJson = await AsyncStorage.getItem(STORAGE_KEYS.USER);
      return userJson ? JSON.parse(userJson) : null;
    } catch {
      return null;
    }
  },

  async clearAuth(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.TOKEN);
      await AsyncStorage.removeItem(STORAGE_KEYS.USER);
    } catch {
      // Error handled silently
    }
  },

  async isAuthenticated(): Promise<boolean> {
    const token = await this.getToken();
    return token !== null;
  },
};

export default authService;
