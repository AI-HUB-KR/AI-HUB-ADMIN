import apiClient from './client';
import type { DashboardUsageStat, DailyModelUsage, CumulativeModelUsage } from '../types/dashboard.types';
import type { ApiResponse, LegacyApiResponse } from '../types/api.types';
import { extractApiData } from './response';

interface BackendDashboardUsageStat {
  date: string;
  totalCoinUsage: number | string;
  newSignups: number | string;
  dau: number | string;
  totalUsers: number | string;
}

interface BackendDailyModelUsageDetail {
  modelName: string;
  coinUsage: number | string;
}

interface BackendDailyModelUsage {
  date: string;
  models: BackendDailyModelUsageDetail[];
}

interface BackendCumulativeModelUsageDetail {
  modelName: string;
  totalUsage: number | string;
}

interface BackendCumulativeModelUsage {
  models: BackendCumulativeModelUsageDetail[];
}

const toNumber = (value: number | string | null | undefined): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const toDateString = (value: unknown): string =>
  typeof value === 'string' ? value : String(value ?? '');

export const getDashboardUsage = async (startDate: string, endDate: string): Promise<DashboardUsageStat[]> => {
  const response = await apiClient.get<ApiResponse<BackendDashboardUsageStat[]> | LegacyApiResponse<BackendDashboardUsageStat[]>>(
    `/api/v1/admin/dashboard/usage`,
    { params: { startDate, endDate } }
  );

  const stats = extractApiData<BackendDashboardUsageStat[]>(response.data);
  if (!Array.isArray(stats)) {
    return [];
  }

  return stats.map((stat) => ({
    date: toDateString(stat.date),
    totalCoinUsed: toNumber(stat.totalCoinUsage),
    newUsers: toNumber(stat.newSignups),
    activeUsers: toNumber(stat.dau),
    totalUsers: toNumber(stat.totalUsers),
  }));
};

export const getDailyModelUsage = async (startDate: string, endDate: string): Promise<DailyModelUsage[]> => {
  const response = await apiClient.get<ApiResponse<BackendDailyModelUsage[]> | LegacyApiResponse<BackendDailyModelUsage[]>>(
    `/api/v1/admin/dashboard/model-usage/daily`,
    { params: { startDate, endDate } }
  );

  const dailyUsage = extractApiData<BackendDailyModelUsage[]>(response.data);
  if (!Array.isArray(dailyUsage)) {
    return [];
  }

  return dailyUsage.map((usage) => ({
    date: toDateString(usage.date),
    modelUsages: Array.isArray(usage.models)
      ? usage.models.map((model) => ({
          modelName: model.modelName,
          displayName: model.modelName,
          coinUsed: toNumber(model.coinUsage),
          requestCount: 0,
        }))
      : [],
  }));
};

export const getCumulativeModelUsage = async (startDate: string, endDate: string): Promise<CumulativeModelUsage[]> => {
  const response = await apiClient.get<ApiResponse<BackendCumulativeModelUsage> | LegacyApiResponse<BackendCumulativeModelUsage>>(
    `/api/v1/admin/dashboard/model-usage/cumulative`,
    { params: { startDate, endDate } }
  );

  const cumulativeUsage = extractApiData<BackendCumulativeModelUsage>(response.data);
  const models = cumulativeUsage?.models;

  if (!Array.isArray(models)) {
    return [];
  }

  return models.map((model) => ({
    modelName: model.modelName,
    displayName: model.modelName,
    totalCoinUsed: toNumber(model.totalUsage),
    totalRequests: 0,
  }));
};
