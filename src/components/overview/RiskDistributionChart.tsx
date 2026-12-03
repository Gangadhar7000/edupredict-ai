import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import type { RiskDistributionPoint } from '../../types/dashboard';

interface RiskDistributionChartProps {
  data: RiskDistributionPoint[];
}

export function RiskDistributionChart({ data }: RiskDistributionChartProps) {
  const totalStudents = data.reduce((sum, item) => sum + item.count, 0);

  return (
    <section className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 sm:p-6 min-w-0">
      <div>
        <h2 className="text-base font-semibold text-slate-900">
          Risk Distribution
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Student risk tier breakdown across {totalStudents.toLocaleString()} records
        </p>
      </div>

      <div className="mt-4 h-56 w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="count"
              nameKey="level"
              cx="50%"
              cy="50%"
              innerRadius={56}
              outerRadius={84}
              paddingAngle={3}
              strokeWidth={0}
            >
              {data.map((entry) => (
                <Cell key={entry.level} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: '#FFFFFF',
                borderColor: '#E2E8F0',
                borderRadius: '0.5rem',
                fontSize: '12px',
                boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
              }}
              formatter={(value, name) => [
                `${Number(value).toLocaleString()} students`,
                `${String(name)} Risk`,
              ]}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 divide-y divide-slate-100 border-t border-slate-100">
        {data.map((item) => (
          <div
            key={item.level}
            className="flex items-center justify-between py-2.5 text-sm"
          >
            <div className="flex items-center gap-2.5">
              <span
                className="h-2.5 w-2.5 rounded-sm shrink-0"
                style={{ backgroundColor: item.color }}
                aria-hidden="true"
              />
              <span className="font-medium text-slate-700">
                {item.level} Risk
              </span>
            </div>

            <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
              <span className="font-semibold text-slate-900">
                {item.count.toLocaleString()}
              </span>
              <span className="w-12 text-right text-slate-500">
                {item.percentage.toFixed(1)}%
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
