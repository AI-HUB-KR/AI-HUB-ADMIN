export interface DashboardUsageStat {
  date: string;
  totalCoinUsed: number;
  newUsers: number;
  activeUsers: number;
  totalUsers: number;
}

export interface DashboardSummary {
  totalCoinUsed: number;
  totalNewUsers: number;
  averageDAU: number;
  totalUsers: number;
}

export interface DailyModelUsage {
  date: string;
  modelUsages: ModelUsageEntry[];
}

export interface CumulativeModelUsage {
  modelName: string;
  displayName: string;
  totalCoinUsed: number;
  totalRequests: number;
}

export interface ModelUsageEntry {
  modelName: string;
  displayName: string;
  coinUsed: number;
  requestCount: number;
}
