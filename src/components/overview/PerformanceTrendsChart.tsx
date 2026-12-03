import { useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { PerformanceTrendPoint } from '../../types/dashboard';
import { cn } from '../../utils/cn';

interface PerformanceTrendsChartProps {
  data: PerformanceTrendPoint[];
}

type SeriesFilter = 'all' | 'marks' | 'attendance';

export function PerformanceTrendsChart({ data }: PerformanceTrendsChartProps) {
  const [seriesFilter, setSeriesFilter] = useState<SeriesFilter>('all');

  return (
    <section className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 sm:p-6 min-w-0">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Academic Performance Trends
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Internal marks &amp; attendance progression · Fall 2026 demo cohort
          </p>
        </div>

        <div
          role="group"
          aria-label="Filter trend series"
          className="inline-flex items-center gap-1 self-start rounded-lg bg-slate-100 p-1"
        >
          {(
            [
              { id: 'all', label: 'Combined' },
              { id: 'marks', label: 'Marks' },
              { id: 'attendance', label: 'Attendance' },
            ] as const
          ).map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setSeriesFilter(option.id)}
              className={cn(
                'rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0',
                seriesFilter === option.id
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 h-72 w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
          >
            <defs>
              <linearGradient id="marksGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2563EB" stopOpacity={0.18} />
                <stop offset="95%" stopColor="#2563EB" stopOpacity={0.01} />
              </linearGradient>
              <linearGradient id="attendanceGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0284C7" stopOpacity={0.14} />
                <stop offset="95%" stopColor="#0284C7" stopOpacity={0.01} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
            <XAxis
              dataKey="period"
              tick={{ fill: '#64748B', fontSize: 12 }}
              axisLine={{ stroke: '#E2E8F0' }}
              tickLine={false}
            />
            <YAxis
              domain={[50, 100]}
              tick={{ fill: '#64748B', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              unit="%"
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#FFFFFF',
                borderColor: '#E2E8F0',
                borderRadius: '0.5rem',
                fontSize: '12px',
                boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
              }}
              formatter={(value) => [`${Number(value)}%`, undefined]}
            />
            <Legend
              verticalAlign="top"
              height={32}
              iconType="circle"
              wrapperStyle={{ fontSize: '12px', color: '#475569' }}
            />

            {(seriesFilter === 'all' || seriesFilter === 'marks') && (
              <Area
                type="monotone"
                dataKey="avgMarks"
                name="Average Internal Marks"
                stroke="#2563EB"
                strokeWidth={2.25}
                fillOpacity={1}
                fill="url(#marksGradient)"
                activeDot={{ r: 5 }}
              />
            )}

            {(seriesFilter === 'all' || seriesFilter === 'attendance') && (
              <Area
                type="monotone"
                dataKey="avgAttendance"
                name="Average Attendance"
                stroke="#0EA5E9"
                strokeWidth={2.25}
                fillOpacity={1}
                fill="url(#attendanceGradient)"
                activeDot={{ r: 5 }}
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
