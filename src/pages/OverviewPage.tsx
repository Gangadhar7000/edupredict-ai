import { useMemo } from 'react';
import { FlaggedStudentsTable } from '../components/overview/FlaggedStudentsTable';
import { PerformanceTrendsChart } from '../components/overview/PerformanceTrendsChart';
import { RiskDistributionChart } from '../components/overview/RiskDistributionChart';
import { StatCardsGrid } from '../components/overview/StatCardsGrid';
import { PERFORMANCE_TRENDS } from '../data/demoData';
import type { OverviewMetric, RiskDistributionPoint, StudentRecord } from '../types/dashboard';

interface OverviewPageProps {
  students: StudentRecord[];
  searchQuery: string;
  onNavigateToStudents: () => void;
}

export function OverviewPage({
  students,
  searchQuery,
  onNavigateToStudents,
}: OverviewPageProps) {
  const flaggedStudents = useMemo(
    () => students.filter((student) => student.riskLevel !== 'Low').slice(0, 6),
    [students]
  );

  const totalStudents = students.length;

  const { lowCount, medCount, highCount, avgAttendance, avgMarks } = useMemo(() => {
    let attSum = 0;
    let markSum = 0;
    let low = 0;
    let med = 0;
    let high = 0;

    for (const s of students) {
      attSum += s.attendance;
      markSum += s.internalMarks;
      if (s.riskLevel === 'Low') low++;
      else if (s.riskLevel === 'Medium') med++;
      else high++;
    }

    return {
      lowCount: low,
      medCount: med,
      highCount: high,
      avgAttendance: totalStudents ? attSum / totalStudents : 0,
      avgMarks: totalStudents ? markSum / totalStudents : 0,
    };
  }, [students, totalStudents]);

  const overviewMetrics: OverviewMetric[] = useMemo(
    () => [
      {
        id: 'total-students',
        label: 'Total Students',
        value: totalStudents.toLocaleString(),
        changeLabel: 'Active enrolled cohort',
        trendDirection: 'up',
        tone: 'blue',
      },
      {
        id: 'low-risk',
        label: 'Low Risk Students',
        value: lowCount.toLocaleString(),
        changeLabel: `${totalStudents ? ((lowCount / totalStudents) * 100).toFixed(1) : 0}% of cohort`,
        trendDirection: 'up',
        tone: 'emerald',
      },
      {
        id: 'medium-risk',
        label: 'Medium Risk Students',
        value: medCount.toLocaleString(),
        changeLabel: `${totalStudents ? ((medCount / totalStudents) * 100).toFixed(1) : 0}% of cohort`,
        trendDirection: 'neutral',
        tone: 'amber',
      },
      {
        id: 'high-risk',
        label: 'High Risk Students',
        value: highCount.toLocaleString(),
        changeLabel: 'Needs academic intervention',
        trendDirection: 'down',
        tone: 'rose',
      },
      {
        id: 'avg-attendance',
        label: 'Average Attendance',
        value: `${avgAttendance.toFixed(1)}%`,
        changeLabel: 'Cohort average across terms',
        trendDirection: 'up',
        tone: 'blue',
      },
      {
        id: 'avg-marks',
        label: 'Average Internal Marks',
        value: `${avgMarks.toFixed(1)}%`,
        changeLabel: 'Across continuous assessments',
        trendDirection: 'up',
        tone: 'slate',
      },
    ],
    [totalStudents, lowCount, medCount, highCount, avgAttendance, avgMarks]
  );

  const riskDistribution: RiskDistributionPoint[] = useMemo(
    () => [
      {
        level: 'Low',
        count: lowCount,
        percentage: totalStudents ? Number(((lowCount / totalStudents) * 100).toFixed(1)) : 0,
        color: '#2563EB',
      },
      {
        level: 'Medium',
        count: medCount,
        percentage: totalStudents ? Number(((medCount / totalStudents) * 100).toFixed(1)) : 0,
        color: '#D97706',
      },
      {
        level: 'High',
        count: highCount,
        percentage: totalStudents ? Number(((highCount / totalStudents) * 100).toFixed(1)) : 0,
        color: '#DC2626',
      },
    ],
    [lowCount, medCount, highCount, totalStudents]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Overview
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Student performance summary and early warning indicators across active cohorts.
          </p>
        </div>
        <p className="text-xs font-medium text-slate-500">
          SQLite Persistent Backend · Fall 2026 Preview
        </p>
      </div>

      <StatCardsGrid metrics={overviewMetrics} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 min-w-0">
          <PerformanceTrendsChart data={PERFORMANCE_TRENDS} />
        </div>
        <div className="lg:col-span-4 min-w-0">
          <RiskDistributionChart data={riskDistribution} />
        </div>
      </div>

      <FlaggedStudentsTable
        students={flaggedStudents}
        searchQuery={searchQuery}
        onViewAllStudents={onNavigateToStudents}
      />
    </div>
  );
}
