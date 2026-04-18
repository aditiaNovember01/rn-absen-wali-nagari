import authService from './authService';
import {API_CONFIG} from './api.config';

interface FieldDutySubmit {
  start_date: string;
  end_date: string;
  destination: string;
  purpose: string;
  document: {
    uri: string;
    type: string;
    name: string;
  };
}

export const fieldDutyService = {
  async submit(data: FieldDutySubmit) {
    try {
      const token = await authService.getToken();
      
      const formData = new FormData();
      formData.append('start_date', data.start_date);
      formData.append('end_date', data.end_date);
      formData.append('destination', data.destination);
      formData.append('purpose', data.purpose);
      formData.append('document', {
        uri: data.document.uri,
        type: data.document.type,
        name: data.document.name,
      } as any);

      const response = await fetch(`${API_CONFIG.BASE_URL}/field-duty`, {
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

  async getList(limit: number = 3) {
    try {
      const token = await authService.getToken();
      
      const response = await fetch(`${API_CONFIG.BASE_URL}/field-duty?limit=${limit}`, {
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

