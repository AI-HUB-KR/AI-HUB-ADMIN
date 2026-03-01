import apiClient from './client';
import type { DashboardUsageStat, DailyModelUsage, CumulativeModelUsage } from '../types/dashboard.types';
import type { ApiResponse } from '../types/api.types';

export const getDashboardUsage = async (startDate: string, endDate: string): Promise<DashboardUsageStat[]> => {
  const response = await apiClient.get<ApiResponse<DashboardUsageStat[]>>(
    `/api/v1/admin/dashboard/usage`,
    { params: { startDate, endDate } }
  );
  return response.data.data;
};

export const getDailyModelUsage = async (startDate: string, endDate: string): Promise<DailyModelUsage[]> => {
  const response = await apiClient.get<ApiResponse<DailyModelUsage[]>>(
    `/api/v1/admin/dashboard/model-usage/daily`,
    { params: { startDate, endDate } }
  );
  return response.data.data;
};

export const getCumulativeModelUsage = async (startDate: string, endDate: string): Promise<CumulativeModelUsage[]> => {
  const response = await apiClient.get<ApiResponse<CumulativeModelUsage[]>>(
    `/api/v1/admin/dashboard/model-usage/cumulative`,
    { params: { startDate, endDate } }
  );
  return response.data.data;
};
