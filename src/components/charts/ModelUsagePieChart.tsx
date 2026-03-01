import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { CumulativeModelUsage } from '../../types/dashboard.types';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

interface ModelUsagePieChartProps {
  data: CumulativeModelUsage[];
}

export default function ModelUsagePieChart({ data }: ModelUsagePieChartProps) {
  const chartData = data.map((item) => ({
    name: item.displayName,
    value: item.totalCoinUsed,
  }));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          outerRadius={100}
          dataKey="value"
          label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(1)}%`}
          labelLine={false}
        >
          {chartData.map((_, index) => (
            <Cell key={index} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip formatter={(value) => [`${value} 코인`, '사용량']} />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}
