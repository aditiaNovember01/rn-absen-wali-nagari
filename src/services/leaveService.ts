import authService from './authService';
import {API_CONFIG} from './api.config';

interface LeaveSubmit {
  start_date: string;
  end_date: string;
  type: 'sakit' | 'izin' | 'cuti';
  reason: string;
  document?: {
    uri: string;
    type: string;
    name: string;
  };
}

export const leaveService = {
  async submit(data: LeaveSubmit) {
    try {
      const token = await authService.getToken();
      
      const formData = new FormData();
      formData.append('start_date', data.start_date);
      formData.append('end_date', data.end_date);
      formData.append('type', data.type);
      formData.append('reason', data.reason);
      
      if (data.document) {
        formData.append('document', {
          uri: data.document.uri,
          type: data.document.type,
          name: data.document.name,
        } as any);
      }

      const response = await fetch(`${API_CONFIG.BASE_URL}/leave`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
          'ngrok-skip-browser-warning': 'true',
        },
        body: formData,
      });

      const result = await response.json();
      return result;
    } catch {
      return {
        success: false,
        message: 'Terjadi kesalahan saat mengirim pengajuan',
      };
    }
  },

  async getHistory(limit: number = 3) {
    try {
      const token = await authService.getToken();
      
      const response = await fetch(`${API_CONFIG.BASE_URL}/leave?limit=${limit}`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true',
        },
      });

      const result = await response.json();
      return result;
    } catch {
      return {
        success: false,
        message: 'Terjadi kesalahan saat mengambil data',
        data: [],
      };
    }
  },
};

