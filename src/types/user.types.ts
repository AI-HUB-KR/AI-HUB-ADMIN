export type UserRole = 'ROLE_USER' | 'ROLE_ADMIN';
export type CoinType = 'PAID' | 'PROMOTION';

export interface UserListItem {
  userId: number;
  name: string;
  email: string;
  role: UserRole;
  paidCoin: number;
  promotionCoin: number;
  createdAt: string;
}

export interface UpdateRoleRequest {
  userId: number;
  role: UserRole;
}

export interface UpdateWalletRequest {
  userId: number;
  coinType: CoinType;
  amount: number;
}
