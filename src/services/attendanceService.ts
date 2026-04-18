import {API_CONFIG} from './api.config';
import authService from './authService';

interface CheckInData {
  latitude: number;
  longitude: number;
  photo: {
    uri: string;
    type: string;
    name: string;
  };
}

interface CheckOutData {
  latitude: number;
  longitude: number;
  photo: {
    uri: string;
    type: string;
    name: string;
  };
}

interface AttendanceResponse {
  success: boolean;
  data?: any;
  message?: string;
}

interface AttendanceRecapParams {
  month: string;
}

interface AttendanceStatisticsParams {
  month?: string;
  year?: string;
}

class AttendanceService {
  async checkIn(data: CheckInData): Promise<AttendanceResponse> {
    try {
      const token = await authService.getToken();
      
      if (!token) {
        return {
          success: false,
          message: 'Sesi login telah berakhir. Silakan login kembali.',
        };
      }

      const formData = new FormData();
      formData.append('latitude', data.latitude.toString());
      formData.append('longitude', data.longitude.toString());
      formData.append('photo', {
        uri: data.photo.uri,
        type: data.photo.type,
        name: data.photo.name,
      } as any);

      const response = await fetch(`${API_CONFIG.BASE_URL}/attendance/check-in`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
          'ngrok-skip-browser-warning': 'true',
        },
        body: formData,
      });

      const responseData = await response.json();
      return responseData;
    } catch (error: any) {
      return {
        success: false,
        message: error.message || 'Gagal melakukan absen masuk',
      };
    }
  }

  async checkOut(data: CheckOutData): Promise<AttendanceResponse> {
    try {
      const token = await authService.getToken();
      
      if (!token) {
        return {
          success: false,
          message: 'Sesi login telah berakhir. Silakan login kembali.',
        };
      }

      const formData = new FormData();
      formData.append('latitude', data.latitude.toString());
      formData.append('longitude', data.longitude.toString());
      formData.append('photo', {
        uri: data.photo.uri,
        type: data.photo.type,
        name: data.photo.name,
      } as any);

      const response = await fetch(`${API_CONFIG.BASE_URL}/attendance/check-out`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
          'ngrok-skip-browser-warning': 'true',
        },
        body: formData,
      });

      const responseData = await response.json();
      return responseData;
    } catch (error: any) {
      return {
        success: false,
        message: error.message || 'Gagal melakukan absen keluar',
      };
    }
  }

  async getTodayStatus(): Promise<AttendanceResponse> {
    try {
      const token = await authService.getToken();
      
      if (!token) {
        return {
          success: false,
          message: 'Sesi login telah berakhir. Silakan login kembali.',
        };
      }

      const response = await fetch(`${API_CONFIG.BASE_URL}/attendance/today`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
          'ngrok-skip-browser-warning': 'true',
        },
      });

      const responseData = await response.json();
      return responseData;
    } catch (error: any) {
      return {
        success: false,
        message: error.message || 'Gagal mendapatkan status absensi hari ini',
      };
    }
  }

  async getMonthlyRecap(params: AttendanceRecapParams): Promise<AttendanceResponse> {
    try {
      const token = await authService.getToken();
      
      if (!token) {
        return {
          success: false,
          message: 'Sesi login telah berakhir. Silakan login kembali.',
        };
      }

      const queryParams = new URLSearchParams({
        month: params.month,
      });

      const response = await fetch(
        `${API_CONFIG.BASE_URL}/attendance/recap?${queryParams.toString()}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
            'ngrok-skip-browser-warning': 'true',
          },
        }
      );

      const responseData = await response.json();
      return responseData;
    } catch (error: any) {
      return {
        success: false,
        message: error.message || 'Gagal mendapatkan rekapitulasi absensi',
      };
    }
  }

  async getAttendanceDetail(date: string): Promise<AttendanceResponse> {
    try {
      const token = await authService.getToken();
      
      if (!token) {
        return {
          success: false,
          message: 'Sesi login telah berakhir. Silakan login kembali.',
        };
      }

      const response = await fetch(
        `${API_CONFIG.BASE_URL}/attendance/detail/${date}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
            'ngrok-skip-browser-warning': 'true',
          },
        }
      );

      const responseData = await response.json();
      return responseData;
    } catch (error: any) {
      return {
        success: false,
        message: error.message || 'Gagal mendapatkan detail absensi',
      };
    }
  }

  async getStatistics(params?: AttendanceStatisticsParams): Promise<AttendanceResponse> {
    try {
      const token = await authService.getToken();
      
      if (!token) {
        return {
          success: false,
          message: 'Sesi login telah berakhir. Silakan login kembali.',
        };
      }

      const queryParams = new URLSearchParams();
      if (params?.month) {
        queryParams.append('month', params.month);
      }
      if (params?.year) {
        queryParams.append('year', params.year);
      }

      const queryString = queryParams.toString();
      const url = queryString
        ? `${API_CONFIG.BASE_URL}/attendance/statistics?${queryString}`
        : `${API_CONFIG.BASE_URL}/attendance/statistics`;

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
          'ngrok-skip-browser-warning': 'true',
        },
      });

      const responseData = await response.json();
      return responseData;
    } catch (error: any) {
      return {
        success: false,
        message: error.message || 'Gagal mendapatkan statistik absensi',
      };
    }
  }
}

export default new AttendanceService();
