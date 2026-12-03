import { Download } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts';
import { PERFORMANCE_TRENDS } from '../data/demoData';
import type { RiskLevel, StudentRecord } from '../types/dashboard';
import { cn } from '../utils/cn';

interface AnalyticsReportsPageProps {
  students: StudentRecord[];
}

type DateRangeOption = 'all' | 'midterm' | 'recent';

const DATE_RANGE_LABELS: Record<DateRangeOption, string> = {
  all: 'Full Term (Weeks 1–11)',
  midterm: 'Mid-Term Window (Weeks 5–9)',
  recent: 'Recent Weeks (Weeks 7–11)',
};

const RISK_COLORS: Record<RiskLevel, string> = {
  Low: '#2563EB',
  Medium: '#D97706',
  High: '#DC2626',
};

function getTrendsForRange(range: DateRangeOption) {
  if (range === 'midterm') {
    return PERFORMANCE_TRENDS.slice(2, 5);
  }
  if (range === 'recent') {
    return PERFORMANCE_TRENDS.slice(3);
  }
  return PERFORMANCE_TRENDS;
}

export function AnalyticsReportsPage({ students }: AnalyticsReportsPageProps) {
  const [dateRange, setDateRange] = useState<DateRangeOption>('all');
  const [riskFilter, setRiskFilter] = useState<'All' | RiskLevel>('All');

  const filteredStudents = useMemo(() => {
    if (riskFilter === 'All') return students;
    return students.filter((s) => s.riskLevel === riskFilter);
  }, [students, riskFilter]);

  const summaryStats = useMemo(() => {
    const count = filteredStudents.length;
    if (count === 0) {
      return {
        count: 0,
        avgAttendance: 0,
        avgMarks: 0,
        avgAssignments: 0,
        avgDailyStudy: 0,
        avgPreviousScore: 0,
      };
    }

    const sum = filteredStudents.reduce(
      (acc, s) => ({
        attendance: acc.attendance + s.attendance,
        marks: acc.marks + s.internalMarks,
        assignments: acc.assignments + s.assignmentCompletion,
        studyHours: acc.studyHours + s.studyHours,
        prevScore: acc.prevScore + s.previousAcademicScore,
      }),
      { attendance: 0, marks: 0, assignments: 0, studyHours: 0, prevScore: 0 }
    );

    return {
      count,
      avgAttendance: sum.attendance / count,
      avgMarks: sum.marks / count,
      avgAssignments: sum.assignments / count,
      avgDailyStudy: sum.studyHours / 7 / count,
      avgPreviousScore: sum.prevScore / count,
    };
  }, [filteredStudents]);

  // 1. Attendance distribution buckets
  const attendanceDistribution = useMemo(() => {
    const brackets = [
      { range: '<60%', min: 0, max: 60 },
      { range: '60–69%', min: 60, max: 70 },
      { range: '70–79%', min: 70, max: 80 },
      { range: '80–89%', min: 80, max: 90 },
      { range: '90–100%', min: 90, max: 101 },
    ];

    return brackets.map((b) => ({
      bracket: b.range,
      students: filteredStudents.filter(
        (s) => s.attendance >= b.min && s.attendance < b.max
      ).length,
    }));
  }, [filteredStudents]);

  // 2. Internal marks distribution buckets
  const marksDistribution = useMemo(() => {
    const brackets = [
      { range: '<50%', min: 0, max: 50 },
      { range: '50–59%', min: 50, max: 60 },
      { range: '60–69%', min: 60, max: 70 },
      { range: '70–79%', min: 70, max: 80 },
      { range: '80–89%', min: 80, max: 90 },
      { range: '90–100%', min: 90, max: 101 },
    ];

    return brackets.map((b) => ({
      bracket: b.range,
      students: filteredStudents.filter(
        (s) => s.internalMarks >= b.min && s.internalMarks < b.max
      ).length,
    }));
  }, [filteredStudents]);

  // 3. Academic performance trends (filtered by date range)
  const performanceTrends = useMemo(() => getTrendsForRange(dateRange), [dateRange]);

  // 4. Risk category distribution
  const riskDistribution = useMemo(() => {
    const tiers: RiskLevel[] = ['Low', 'Medium', 'High'];
    const total = filteredStudents.length || 1;
    return tiers
      .map((level) => {
        const count = filteredStudents.filter((s) => s.riskLevel === level).length;
        return {
          level,
          count,
          percentage: Number(((count / total) * 100).toFixed(1)),
          color: RISK_COLORS[level],
        };
      })
      .filter((item) => item.count > 0);
  }, [filteredStudents]);

  // 5. Assignment completion analysis by department
  const assignmentAnalysis = useMemo(() => {
    const grouped = new Map<string, { total: number; count: number }>();

    for (const student of filteredStudents) {
      const current = grouped.get(student.department) ?? { total: 0, count: 0 };
      grouped.set(student.department, {
        total: current.total + student.assignmentCompletion,
        count: current.count + 1,
      });
    }

    return Array.from(grouped.entries()).map(([department, data]) => ({
      department: department.replace(' Engineering', ' Eng.'),
      avgCompletion: Number((data.total / data.count).toFixed(1)),
      students: data.count,
    }));
  }, [filteredStudents]);

  // 6. Attendance vs. academic performance scatter points grouped by risk tier
  const scatterByRisk = useMemo(() => {
    const mapPoints = (tier: RiskLevel) =>
      filteredStudents
        .filter((s) => s.riskLevel === tier)
        .map((s) => ({
          name: s.name,
          studentCode: s.studentCode,
          attendance: s.attendance,
          internalMarks: s.internalMarks,
          riskLevel: s.riskLevel,
        }));

    return {
      Low: mapPoints('Low'),
      Medium: mapPoints('Medium'),
      High: mapPoints('High'),
    };
  }, [filteredStudents]);

  const handleDownloadCsv = () => {
    const headers = [
      'Student ID',
      'Name',
      'Email',
      'Department',
      'Semester',
      'Attendance (%)',
      'Internal Marks (%)',
      'Assignment Completion (%)',
      'Daily Study Hours',
      'Previous Academic Score (%)',
      'Illustrative Demo Risk Status',
      'Report Window',
    ];

    const rows = filteredStudents.map((s) => [
      s.studentCode,
      `"${s.name.replace(/"/g, '""')}"`,
      s.email,
      `"${s.department}"`,
      s.semester,
      s.attendance.toFixed(1),
      s.internalMarks.toFixed(1),
      String(s.assignmentCompletion),
      (s.studyHours / 7).toFixed(1),
      s.previousAcademicScore.toFixed(1),
      s.riskLevel,
      `"${DATE_RANGE_LABELS[dateRange]}"`,
    ]);

    const csvContent = [headers, ...rows].map((line) => line.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `edupredict-analytics-${riskFilter.toLowerCase()}-${dateRange}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header & Export Action */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Analytics &amp; Reports
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Interactive distributions and cohort summaries built from static demo student records.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadCsv}
          disabled={filteredStudents.length === 0}
          className="inline-flex items-center gap-2 self-start rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Download CSV Report
        </button>
      </div>

      {/* Filters Toolbar */}
      <section
        aria-label="Analytics filters"
        className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"
      >
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label
              htmlFor="analytics-date-range"
              className="text-xs font-medium text-slate-500 whitespace-nowrap"
            >
              Date Range
            </label>
            <select
              id="analytics-date-range"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as DateRangeOption)}
              className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-800 focus:border-blue-600 focus:bg-white focus:outline-none"
            >
              <option value="all">Full Term (Weeks 1–11)</option>
              <option value="midterm">Mid-Term Window (Weeks 5–9)</option>
              <option value="recent">Recent Weeks (Weeks 7–11)</option>
            </select>
          </div>
        </div>

        <div
          role="group"
          aria-label="Filter analytics by illustrative risk category"
          className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 self-start sm:self-auto"
        >
          {(['All', 'Low', 'Medium', 'High'] as const).map((tier) => (
            <button
              key={tier}
              type="button"
              onClick={() => setRiskFilter(tier)}
              className={cn(
                'rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0',
                riskFilter === tier
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              )}
            >
              {tier === 'All' ? 'All Categories' : `${tier} Risk`}
            </button>
          ))}
        </div>
      </section>

      {/* Summary of Academic Statistics */}
      <section
        aria-label="Summary of academic statistics"
        className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6"
      >
        <article className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Demo Records</p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {summaryStats.count}
          </p>
        </article>
        <article className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Avg. Attendance</p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {summaryStats.avgAttendance.toFixed(1)}%
          </p>
        </article>
        <article className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Avg. Internal Marks</p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {summaryStats.avgMarks.toFixed(1)}%
          </p>
        </article>
        <article className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Avg. Assignments</p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {summaryStats.avgAssignments.toFixed(1)}%
          </p>
        </article>
        <article className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Avg. Daily Study</p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {summaryStats.avgDailyStudy.toFixed(1)}h
          </p>
        </article>
        <article className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Avg. Prev. Score</p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {summaryStats.avgPreviousScore.toFixed(1)}%
          </p>
        </article>
      </section>

      {/* Row 1: 1. Attendance Distribution + 2. Internal Marks Distribution */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 min-w-0">
          <h2 className="text-base font-semibold text-slate-900">
            Attendance Distribution
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Student count grouped by attendance percentage bracket
          </p>

          <div className="mt-4 h-72 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={attendanceDistribution}
                margin={{ top: 10, right: 12, left: -18, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="bracket"
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  axisLine={{ stroke: '#E2E8F0' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E2E8F0',
                    borderRadius: '0.5rem',
                    fontSize: '12px',
                  }}
                  formatter={(value) => [`${Number(value)} students`, 'Count']}
                />
                <Bar
                  dataKey="students"
                  name="Students"
                  fill="#2563EB"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={42}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 min-w-0">
          <h2 className="text-base font-semibold text-slate-900">
            Internal Marks Distribution
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Student count grouped by internal assessment score bracket
          </p>

          <div className="mt-4 h-72 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={marksDistribution}
                margin={{ top: 10, right: 12, left: -18, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="bracket"
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  axisLine={{ stroke: '#E2E8F0' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E2E8F0',
                    borderRadius: '0.5rem',
                    fontSize: '12px',
                  }}
                  formatter={(value) => [`${Number(value)} students`, 'Count']}
                />
                <Bar
                  dataKey="students"
                  name="Students"
                  fill="#0284C7"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={42}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Row 2: 3. Academic Performance Trends + 4. Risk Category Distribution */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="lg:col-span-8 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 min-w-0">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Academic Performance Trends
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {DATE_RANGE_LABELS[dateRange]} · Demo cohort trend progression
              </p>
            </div>
          </div>

          <div className="mt-4 h-72 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={performanceTrends}
                margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="analyticsMarksGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0.01} />
                  </linearGradient>
                  <linearGradient id="analyticsAttGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0EA5E9" stopOpacity={0.14} />
                    <stop offset="95%" stopColor="#0EA5E9" stopOpacity={0.01} />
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
                  }}
                  formatter={(value) => [`${Number(value).toFixed(1)}%`, undefined]}
                />
                <Legend
                  verticalAlign="top"
                  height={32}
                  wrapperStyle={{ fontSize: '12px', color: '#475569' }}
                />
                <Area
                  type="monotone"
                  dataKey="avgMarks"
                  name="Average Internal Marks (%)"
                  stroke="#2563EB"
                  strokeWidth={2.25}
                  fill="url(#analyticsMarksGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="avgAttendance"
                  name="Average Attendance (%)"
                  stroke="#0EA5E9"
                  strokeWidth={2.25}
                  fill="url(#analyticsAttGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="lg:col-span-4 flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 sm:p-6 min-w-0">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Risk Category Distribution
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Illustrative demo classifications ({filteredStudents.length} students)
            </p>
          </div>

          <div className="mt-3 h-52 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={riskDistribution}
                  dataKey="count"
                  nameKey="level"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={3}
                  strokeWidth={0}
                >
                  {riskDistribution.map((entry) => (
                    <Cell key={entry.level} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E2E8F0',
                    borderRadius: '0.5rem',
                    fontSize: '12px',
                  }}
                  formatter={(value, name) => [
                    `${Number(value)} students`,
                    `${String(name)} Risk`,
                  ]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 divide-y divide-slate-100 border-t border-slate-100">
            {riskDistribution.map((item) => (
              <div
                key={item.level}
                className="flex items-center justify-between py-2 text-xs"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-sm shrink-0"
                    style={{ backgroundColor: item.color }}
                    aria-hidden="true"
                  />
                  <span className="font-medium text-slate-700">
                    {item.level} Risk
                  </span>
                </div>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {item.count} ({item.percentage}%)
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Row 3: 5. Assignment Completion Analysis + 6. Attendance vs. Academic Performance */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 min-w-0">
          <h2 className="text-base font-semibold text-slate-900">
            Assignment Completion Analysis
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Average assignment completion rate by department
          </p>

          <div className="mt-4 h-72 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={assignmentAnalysis}
                layout="vertical"
                margin={{ top: 8, right: 20, left: 12, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  axisLine={{ stroke: '#E2E8F0' }}
                  tickLine={false}
                  unit="%"
                />
                <YAxis
                  type="category"
                  dataKey="department"
                  width={106}
                  tick={{ fill: '#475569', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E2E8F0',
                    borderRadius: '0.5rem',
                    fontSize: '12px',
                  }}
                  formatter={(value) => [`${Number(value).toFixed(1)}%`, 'Avg. Completion']}
                />
                <Bar
                  dataKey="avgCompletion"
                  name="Avg. Assignment Completion"
                  fill="#3B82F6"
                  radius={[0, 4, 4, 0]}
                  barSize={22}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 min-w-0">
          <h2 className="text-base font-semibold text-slate-900">
            Attendance vs. Academic Performance
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Student attendance (%) plotted against internal marks (%) by demo risk tier
          </p>

          <div className="mt-4 h-72 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 10, right: 16, left: -12, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis
                  type="number"
                  dataKey="attendance"
                  name="Attendance"
                  domain={[50, 100]}
                  unit="%"
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  axisLine={{ stroke: '#E2E8F0' }}
                  tickLine={false}
                />
                <YAxis
                  type="number"
                  dataKey="internalMarks"
                  name="Internal Marks"
                  domain={[40, 100]}
                  unit="%"
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <ZAxis range={[60, 60]} />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E2E8F0',
                    borderRadius: '0.5rem',
                    fontSize: '12px',
                  }}
                  formatter={(value, name) => [`${Number(value).toFixed(1)}%`, String(name)]}
                  labelFormatter={(_label, payload) => {
                    const point = payload?.[0]?.payload as
                      | { name?: string; studentCode?: string }
                      | undefined;
                    return point?.name
                      ? `${point.name} (${point.studentCode ?? ''})`
                      : '';
                  }}
                />
                <Legend
                  verticalAlign="top"
                  height={32}
                  wrapperStyle={{ fontSize: '12px', color: '#475569' }}
                />
                {scatterByRisk.Low.length > 0 && (
                  <Scatter
                    name="Low Risk"
                    data={scatterByRisk.Low}
                    fill="#2563EB"
                  />
                )}
                {scatterByRisk.Medium.length > 0 && (
                  <Scatter
                    name="Medium Risk"
                    data={scatterByRisk.Medium}
                    fill="#D97706"
                  />
                )}
                {scatterByRisk.High.length > 0 && (
                  <Scatter
                    name="High Risk"
                    data={scatterByRisk.High}
                    fill="#DC2626"
                  />
                )}
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  );
}
