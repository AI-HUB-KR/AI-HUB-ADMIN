import { useState, useEffect } from 'react';
import { getDashboardUsage } from '../api/dashboard.api';
import type { DashboardUsageStat } from '../types/dashboard.types';
import UsageTrendChart from '../components/charts/UsageTrendChart';
import LoadingSpinner from '../components/ui/LoadingSpinner';

function formatDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

interface StatCardProps {
  label: string;
  value: string | number;
  sub?: string;
  icon: React.ReactNode;
  color: 'indigo' | 'emerald' | 'amber' | 'violet';
  trend?: { value: string; positive: boolean };
}

const colorMap = {
  indigo: {
    bg: 'bg-indigo-50',
    icon: 'text-indigo-600',
    iconBg: 'bg-indigo-100',
    trend: 'text-indigo-600',
  },
  emerald: {
    bg: 'bg-emerald-50',
    icon: 'text-emerald-600',
    iconBg: 'bg-emerald-100',
    trend: 'text-emerald-600',
  },
  amber: {
    bg: 'bg-amber-50',
    icon: 'text-amber-600',
    iconBg: 'bg-amber-100',
    trend: 'text-amber-600',
  },
  violet: {
    bg: 'bg-violet-50',
    icon: 'text-violet-600',
    iconBg: 'bg-violet-100',
    trend: 'text-violet-600',
  },
};

function StatCard({ label, value, sub, icon, color, trend }: StatCardProps) {
  const c = colorMap[color];
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className={`w-10 h-10 ${c.iconBg} rounded-xl flex items-center justify-center`}>
          <span className={c.icon}>{icon}</span>
        </div>
        {trend && (
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${trend.positive ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
            {trend.positive ? '▲' : '▼'} {trend.value}
          </span>
        )}
      </div>
      <p className="text-2xl font-bold text-gray-900 mb-1">{typeof value === 'number' ? value.toLocaleString() : value}</p>
      <p className="text-sm text-gray-500">{label}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  );
}

const QUICK_RANGES = [
  { label: '7일', days: 7 },
  { label: '14일', days: 14 },
  { label: '30일', days: 30 },
  { label: '90일', days: 90 },
];

export default function DashboardPage() {
  const [data, setData] = useState<DashboardUsageStat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeRange, setActiveRange] = useState(30);

  const today = new Date();
  const defaultEnd = formatDate(today);
  const [startDate, setStartDate] = useState(formatDate(new Date(today.getTime() - 29 * 86400000)));
  const [endDate, setEndDate] = useState(defaultEnd);

  const fetchData = async (start: string, end: string) => {
    setLoading(true);
    setError(null);
    try {
      const result = await getDashboardUsage(start, end);
      setData(result);
    } catch {
      setError('데이터를 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(startDate, endDate);
  }, []);

  const handleQuickRange = (days: number) => {
    setActiveRange(days);
    const end = formatDate(today);
    const start = formatDate(new Date(today.getTime() - (days - 1) * 86400000));
    setStartDate(start);
    setEndDate(end);
    fetchData(start, end);
  };

  const handleSearch = () => fetchData(startDate, endDate);

  const summary = {
    totalCoinUsed: data.reduce((s, d) => s + d.totalCoinUsed, 0),
    totalNewUsers: data.reduce((s, d) => s + d.newUsers, 0),
    averageDAU: data.length > 0 ? Math.round(data.reduce((s, d) => s + d.activeUsers, 0) / data.length) : 0,
    maxDAU: data.length > 0 ? Math.max(...data.map((d) => d.activeUsers)) : 0,
  };

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">대시보드</h1>
          <p className="text-sm text-gray-400 mt-0.5">AI-HUB 사용 현황을 확인하세요</p>
        </div>

        {/* Date filter */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Quick ranges */}
          <div className="flex rounded-xl border border-gray-200 overflow-hidden bg-white">
            {QUICK_RANGES.map((r) => (
              <button
                key={r.days}
                onClick={() => handleQuickRange(r.days)}
                className={`px-3 py-1.5 text-sm font-medium transition-colors ${
                  activeRange === r.days
                    ? 'bg-indigo-600 text-white'
                    : 'text-gray-500 hover:bg-gray-50'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          {/* Custom range */}
          <div className="flex items-center gap-1.5 bg-white border border-gray-200 rounded-xl px-3 py-1.5">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="text-sm text-gray-700 outline-none bg-transparent w-32"
            />
            <span className="text-gray-300">—</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="text-sm text-gray-700 outline-none bg-transparent w-32"
            />
          </div>
          <button
            onClick={handleSearch}
            className="bg-indigo-600 text-white text-sm font-medium px-4 py-1.5 rounded-xl hover:bg-indigo-700 transition-colors shadow-sm"
          >
            조회
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="총 코인 사용량"
          value={summary.totalCoinUsed}
          sub="기간 합계"
          color="indigo"
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <StatCard
          label="신규 가입자"
          value={summary.totalNewUsers}
          sub="기간 합계"
          color="emerald"
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
            </svg>
          }
        />
        <StatCard
          label="평균 DAU"
          value={summary.averageDAU}
          sub="일 평균 활성 사용자"
          color="amber"
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          }
        />
        <StatCard
          label="최대 DAU"
          value={summary.maxDAU}
          sub="기간 최대 활성 사용자"
          color="violet"
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          }
        />
      </div>

      {/* Chart */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-base font-semibold text-gray-900">일별 추이</h2>
            <p className="text-xs text-gray-400 mt-0.5">코인 사용량, 신규 가입, 활성 사용자 변화</p>
          </div>
          <div className="flex items-center gap-4 text-xs text-gray-500">
            <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-indigo-500 inline-block rounded" />코인 사용</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-emerald-500 inline-block rounded" />신규 가입</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-amber-500 inline-block rounded" />활성 사용자</span>
          </div>
        </div>
        {loading ? (
          <LoadingSpinner className="h-[280px]" />
        ) : error ? (
          <div className="flex flex-col items-center justify-center h-[280px] gap-3 text-gray-400">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <p className="text-sm">{error}</p>
          </div>
        ) : data.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-[280px] gap-3 text-gray-400">
            <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="text-sm">선택 기간에 데이터가 없습니다</p>
          </div>
        ) : (
          <UsageTrendChart data={data} />
        )}
      </div>
    </div>
  );
}
