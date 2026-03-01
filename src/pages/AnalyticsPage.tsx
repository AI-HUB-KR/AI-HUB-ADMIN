import { useState, useEffect } from 'react';
import { getDailyModelUsage, getCumulativeModelUsage } from '../api/dashboard.api';
import type { DailyModelUsage, CumulativeModelUsage } from '../types/dashboard.types';
import ModelUsageBarChart from '../components/charts/ModelUsageBarChart';
import ModelUsagePieChart from '../components/charts/ModelUsagePieChart';
import LoadingSpinner from '../components/ui/LoadingSpinner';

function formatDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

const QUICK_RANGES = [
  { label: '7일', days: 7 },
  { label: '30일', days: 30 },
  { label: '90일', days: 90 },
];

export default function AnalyticsPage() {
  const [dailyData, setDailyData] = useState<DailyModelUsage[]>([]);
  const [cumulativeData, setCumulativeData] = useState<CumulativeModelUsage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeRange, setActiveRange] = useState(30);

  const today = new Date();
  const [startDate, setStartDate] = useState(formatDate(new Date(today.getTime() - 29 * 86400000)));
  const [endDate, setEndDate] = useState(formatDate(today));

  const fetchData = async (start: string, end: string) => {
    setLoading(true);
    setError(null);
    try {
      const [daily, cumulative] = await Promise.all([
        getDailyModelUsage(start, end),
        getCumulativeModelUsage(start, end),
      ]);
      setDailyData(daily);
      setCumulativeData(cumulative);
    } catch {
      setError('데이터를 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(startDate, endDate); }, []);

  const handleQuickRange = (days: number) => {
    setActiveRange(days);
    const end = formatDate(today);
    const start = formatDate(new Date(today.getTime() - (days - 1) * 86400000));
    setStartDate(start);
    setEndDate(end);
    fetchData(start, end);
  };

  const totalCoin = cumulativeData.reduce((s, d) => s + d.totalCoinUsed, 0);
  const totalReq = cumulativeData.reduce((s, d) => s + d.totalRequests, 0);

  const EmptyChart = () => (
    <div className="flex flex-col items-center justify-center h-[280px] gap-3 text-gray-400">
      <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
      <p className="text-sm">선택 기간에 데이터가 없습니다</p>
    </div>
  );

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">사용량 분석</h1>
          <p className="text-sm text-gray-400 mt-0.5">AI 모델별 상세 사용량 통계</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl border border-gray-200 overflow-hidden bg-white">
            {QUICK_RANGES.map((r) => (
              <button
                key={r.days}
                onClick={() => handleQuickRange(r.days)}
                className={`px-3 py-1.5 text-sm font-medium transition-colors ${activeRange === r.days ? 'bg-indigo-600 text-white' : 'text-gray-500 hover:bg-gray-50'}`}
              >
                {r.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5 bg-white border border-gray-200 rounded-xl px-3 py-1.5">
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="text-sm text-gray-700 outline-none bg-transparent w-32" />
            <span className="text-gray-300">—</span>
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="text-sm text-gray-700 outline-none bg-transparent w-32" />
          </div>
          <button onClick={() => fetchData(startDate, endDate)} className="bg-indigo-600 text-white text-sm font-medium px-4 py-1.5 rounded-xl hover:bg-indigo-700 transition-colors shadow-sm">
            조회
          </button>
        </div>
      </div>

      {/* Summary */}
      {!loading && !error && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-white rounded-xl border border-gray-100 px-4 py-3 shadow-sm">
            <p className="text-xs text-gray-400 mb-1">총 코인 사용</p>
            <p className="text-xl font-bold text-indigo-600">{totalCoin.toLocaleString()}</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 px-4 py-3 shadow-sm">
            <p className="text-xs text-gray-400 mb-1">총 요청 수</p>
            <p className="text-xl font-bold text-gray-900">{totalReq.toLocaleString()}</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 px-4 py-3 shadow-sm">
            <p className="text-xs text-gray-400 mb-1">사용 모델 수</p>
            <p className="text-xl font-bold text-gray-900">{cumulativeData.length}</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 px-4 py-3 shadow-sm">
            <p className="text-xs text-gray-400 mb-1">요청당 평균 코인</p>
            <p className="text-xl font-bold text-gray-900">{totalReq > 0 ? (totalCoin / totalReq).toFixed(1) : '0'}</p>
          </div>
        </div>
      )}

      {loading ? (
        <LoadingSpinner className="h-48" />
      ) : error ? (
        <div className="text-center py-12 text-gray-400 bg-white rounded-2xl border border-gray-100">
          <p className="text-sm">{error}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* Bar Chart */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <div className="mb-5">
              <h2 className="text-base font-semibold text-gray-900">날짜별 모델 사용량</h2>
              <p className="text-xs text-gray-400 mt-0.5">일별 코인 사용량 (모델별 적층)</p>
            </div>
            {dailyData.length === 0 ? <EmptyChart /> : <ModelUsageBarChart data={dailyData} />}
          </div>

          {/* Pie Chart + Table */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <div className="mb-5">
              <h2 className="text-base font-semibold text-gray-900">누적 모델 사용 비중</h2>
              <p className="text-xs text-gray-400 mt-0.5">선택 기간 전체 누적 집계</p>
            </div>
            {cumulativeData.length === 0 ? (
              <EmptyChart />
            ) : (
              <>
                <ModelUsagePieChart data={cumulativeData} />
                <div className="mt-4 space-y-2">
                  {cumulativeData.map((item, idx) => (
                    <div key={item.modelName} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                      <div className="flex items-center gap-2.5">
                        <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                        <div>
                          <p className="text-sm font-medium text-gray-900">{item.displayName}</p>
                          <code className="text-xs text-gray-400">{item.modelName}</code>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-gray-900">{item.totalCoinUsed.toLocaleString()} 코인</p>
                        <p className="text-xs text-gray-400">{item.totalRequests.toLocaleString()}회 요청</p>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
