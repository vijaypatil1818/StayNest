import { apiClient } from './apiClient';
import { UserRole } from '../types';

export interface BackendUserResponse {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: 'ADMIN' | 'OWNER' | 'TENANT' | 'SECURITY';
}

export interface BackendAuthResponse {
  token: string;
  user: BackendUserResponse;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  phone: string;
  role: 'ADMIN' | 'OWNER' | 'TENANT' | 'SECURITY';
}

class AuthService {
  public async login(payload: LoginPayload): Promise<BackendAuthResponse> {
    const response = await apiClient.post<BackendAuthResponse>('/api/v1/auth/login', payload);
    if (response.token) {
      apiClient.setToken(response.token);
    }
    return response;
  }

  public async register(payload: RegisterPayload): Promise<BackendAuthResponse> {
    const response = await apiClient.post<BackendAuthResponse>('/api/v1/auth/register', payload);
    if (response.token) {
      apiClient.setToken(response.token);
    }
    return response;
  }

  public async getMe(): Promise<BackendUserResponse> {
    return await apiClient.get<BackendUserResponse>('/api/v1/auth/me');
  }

  public async testAuth(): Promise<{ message: string }> {
    return await apiClient.get<{ message: string }>('/api/v1/auth/test');
  }

  public logout(): void {
    apiClient.clearToken();
  }
}

export const authService = new AuthService();
