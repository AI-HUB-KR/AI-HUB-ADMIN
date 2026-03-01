import apiClient from './client';
import type { UserListItem, UpdateRoleRequest, UpdateWalletRequest } from '../types/user.types';
import type { ApiResponse, LegacyApiResponse } from '../types/api.types';
import { extractApiData } from './response';

interface BackendAdminUser {
  userId: number;
  username: string;
  role: UserListItem['role'];
  email: string;
  paidBalance: number | string;
  promotionBalance: number | string;
}

const toNumber = (value: number | string | null | undefined): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

export const getAdminUsers = async (): Promise<UserListItem[]> => {
  const response = await apiClient.get<ApiResponse<BackendAdminUser[]> | LegacyApiResponse<BackendAdminUser[]>>('/api/v1/admin/users');
  const users = extractApiData<BackendAdminUser[]>(response.data);

  if (!Array.isArray(users)) {
    return [];
  }

  return users.map((user) => ({
    userId: user.userId,
    name: user.username,
    email: user.email,
    role: user.role,
    paidCoin: toNumber(user.paidBalance),
    promotionCoin: toNumber(user.promotionBalance),
    createdAt: '',
  }));
};

export const updateUserRole = async (request: UpdateRoleRequest): Promise<void> => {
  await apiClient.patch('/api/v1/admin/authority', request);
};

export const updateUserWallet = async (request: UpdateWalletRequest): Promise<void> => {
  await apiClient.patch('/api/v1/admin/wallet', request);
};
