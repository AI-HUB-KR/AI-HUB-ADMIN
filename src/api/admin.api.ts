import apiClient from './client';
import type { UserListItem, UpdateRoleRequest, UpdateWalletRequest } from '../types/user.types';
import type { ApiResponse } from '../types/api.types';

export const getAdminUsers = async (): Promise<UserListItem[]> => {
  const response = await apiClient.get<ApiResponse<UserListItem[]>>('/api/v1/admin/users');
  return response.data.data;
};

export const updateUserRole = async (request: UpdateRoleRequest): Promise<void> => {
  await apiClient.patch('/api/v1/admin/authority', request);
};

export const updateUserWallet = async (request: UpdateWalletRequest): Promise<void> => {
  await apiClient.patch('/api/v1/admin/wallet', request);
};
