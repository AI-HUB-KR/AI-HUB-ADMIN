import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { DailyModelUsage } from '../../types/dashboard.types';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

interface ModelUsageBarChartProps {
  data: DailyModelUsage[];
}

export default function ModelUsageBarChart({ data }: ModelUsageBarChartProps) {
  const modelNames = Array.from(
    new Set(data.flatMap((d) => d.modelUsages.map((m) => m.displayName)))
  );

  const chartData = data.map((d) => {
    const entry: Record<string, string | number> = { date: d.date };
    d.modelUsages.forEach((m) => {
      entry[m.displayName] = m.coinUsed;
    });
    return entry;
  });

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="date" tick={{ fontSize: 12 }} tickFormatter={(v) => v.slice(5)} />
        <YAxis tick={{ fontSize: 12 }} />
        <Tooltip labelFormatter={(label) => `날짜: ${label}`} />
        <Legend />
        {modelNames.map((name, idx) => (
          <Bar key={name} dataKey={name} stackId="a" fill={COLORS[idx % COLORS.length]} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}
