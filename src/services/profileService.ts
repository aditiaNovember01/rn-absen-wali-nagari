import {API_CONFIG} from './api.config';
import authService from './authService';

// Interface for updating profile - NIP is required but read-only in UI
interface UpdateProfileData {
  name: string;
  email: string;
  nip: string;
  position?: string;
  department?: string;
}

interface UpdatePasswordData {
  current_password: string;
  new_password: string;
  new_password_confirmation: string;
}

interface ProfileResponse {
  success: boolean;
  data?: any;
  message?: string;
}

class ProfileService {
  async updateProfile(data: UpdateProfileData): Promise<ProfileResponse> {
    try {
      const token = await authService.getToken();
      
      if (!token) {
        return {
          success: false,
          message: 'Sesi login telah berakhir. Silakan login kembali.',
        };
      }

      const response = await fetch(`${API_CONFIG.BASE_URL}/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();
      
      if (result.success) {
        // Update user data in storage
        await authService.saveUser(result.data);
        return {
          success: true,
          data: result.data,
          message: result.message || 'Profil berhasil diperbarui',
        };
      }
      
      return {
        success: false,
        message: result.message || 'Gagal memperbarui profil',
      };
    } catch {
      return {
        success: false,
        message: 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      };
    }
  }

  async updateAvatar(imageUri: string): Promise<ProfileResponse> {
    try {
      const token = await authService.getToken();
      
      if (!token) {
        return {
          success: false,
          message: 'Sesi login telah berakhir. Silakan login kembali.',
        };
      }

      const formData = new FormData();
      formData.append('avatar', {
        uri: imageUri,
        type: 'image/jpeg',
        name: 'avatar.jpg',
      } as any);

      const response = await fetch(`${API_CONFIG.BASE_URL}/profile/avatar`, {
        method: 'POST',
        headers: {
          'Content-Type': 'multipart/form-data',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const result = await response.json();
      
      if (result.success) {
        // Update user avatar in storage
        const currentUser = await authService.getUser();
        if (currentUser) {
          currentUser.avatar = result.data.avatar;
          await authService.saveUser(currentUser);
        }
        
        return {
          success: true,
          data: result.data,
          message: result.message || 'Avatar berhasil diperbarui',
        };
      }
      
      return {
        success: false,
        message: result.message || 'Gagal memperbarui avatar',
      };
    } catch {
      return {
        success: false,
        message: 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      };
    }
  }

  async updatePassword(data: UpdatePasswordData): Promise<ProfileResponse> {
    try {
      const token = await authService.getToken();
      
      if (!token) {
        return {
          success: false,
          message: 'Sesi login telah berakhir. Silakan login kembali.',
        };
      }

      const response = await fetch(`${API_CONFIG.BASE_URL}/profile/password`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();
      
      return {
        success: result.success,
        message: result.message || (result.success ? 'Password berhasil diperbarui' : 'Gagal memperbarui password'),
      };
    } catch {
      return {
        success: false,
        message: 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      };
    }
  }
}

export default new ProfileService();