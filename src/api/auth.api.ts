import apiClient from './client';
import { extractApiData } from './response';
import type { ApiResponse, LegacyApiResponse } from '../types/api.types';

export interface MeResponse {
  userId: number;
  username: string;
  email: string;
  profileImageUrl?: string | null;
  isActivated: boolean;
  createdAt: string;
}

export const logout = async (): Promise<void> => {
  await apiClient.post('/api/v1/auth/logout');
};

export const getMe = async (): Promise<MeResponse> => {
  const response = await apiClient.get<ApiResponse<MeResponse> | LegacyApiResponse<MeResponse>>('/api/v1/users/me');
  return extractApiData(response.data);
};
