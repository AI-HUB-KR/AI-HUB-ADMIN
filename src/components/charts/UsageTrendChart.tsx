import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { DashboardUsageStat } from '../../types/dashboard.types';

interface UsageTrendChartProps {
  data: DashboardUsageStat[];
}

export default function UsageTrendChart({ data }: UsageTrendChartProps) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis
          dataKey="date"
          tick={{ fontSize: 12 }}
          tickFormatter={(v) => v.slice(5)}
        />
        <YAxis tick={{ fontSize: 12 }} />
        <Tooltip
          labelFormatter={(label) => `날짜: ${label}`}
          formatter={(value, name) => {
            const labels: Record<string, string> = {
              totalCoinUsed: '코인 사용량',
              newUsers: '신규 가입',
              activeUsers: '활성 사용자',
            };
            return [value, labels[name as string] ?? name];
          }}
        />
        <Legend
          formatter={(value) => {
            const labels: Record<string, string> = {
              totalCoinUsed: '코인 사용량',
              newUsers: '신규 가입',
              activeUsers: '활성 사용자',
            };
            return labels[value] ?? value;
          }}
        />
        <Line type="monotone" dataKey="totalCoinUsed" stroke="#6366f1" strokeWidth={2} dot={false} />
        <Line type="monotone" dataKey="newUsers" stroke="#10b981" strokeWidth={2} dot={false} />
        <Line type="monotone" dataKey="activeUsers" stroke="#f59e0b" strokeWidth={2} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}
