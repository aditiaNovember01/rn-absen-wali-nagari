import {API_CONFIG} from './api.config';
import authService from './authService';

interface NotificationListParams {
  per_page?: number;
  type?: 'general' | 'attendance' | 'leave' | 'field_duty' | 'announcement';
}

interface NotificationResponse {
  success: boolean;
  data?: any;
  message?: string;
}

interface UnreadCountResponse {
  success: boolean;
  data?: {
    unread_count: number;
  };
  message?: string;
}

const notificationService = {
  /**
   * Get list of notifications
   */
  getList: async (params?: NotificationListParams): Promise<NotificationResponse> => {
    try {
      const token = await authService.getToken();
      const queryParams = new URLSearchParams();
      
      if (params?.per_page) {
        queryParams.append('per_page', params.per_page.toString());
      }
      if (params?.type) {
        queryParams.append('type', params.type);
      }

      const url = `${API_CONFIG.BASE_URL}/notifications${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();
      return data;
    } catch (error: any) {
      return {
        success: false,
        message: error.message || 'Gagal memuat notifikasi',
      };
    }
  },

  /**
   * Get unread notification count
   */
  getUnreadCount: async (): Promise<UnreadCountResponse> => {
    try {
      const token = await authService.getToken();
      const response = await fetch(`${API_CONFIG.BASE_URL}/notifications/unread-count`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();
      return data;
    } catch (error: any) {
      return {
        success: false,
        message: error.message || 'Gagal memuat jumlah notifikasi',
      };
    }
  },

  /**
   * Mark single notification as read
   */
  markAsRead: async (id: number): Promise<NotificationResponse> => {
    try {
      const token = await authService.getToken();
      const response = await fetch(`${API_CONFIG.BASE_URL}/notifications/${id}/read`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();
      return data;
    } catch (error: any) {
      return {
        success: false,
        message: error.message || 'Gagal menandai notifikasi',
      };
    }
  },

  /**
   * Mark all notifications as read
   */
  markAllAsRead: async (): Promise<NotificationResponse> => {
    try {
      const token = await authService.getToken();
      const response = await fetch(`${API_CONFIG.BASE_URL}/notifications/read-all`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();
      return data;
    } catch (error: any) {
      return {
        success: false,
        message: error.message || 'Gagal menandai semua notifikasi',
      };
    }
  },
};

export default notificationService;
