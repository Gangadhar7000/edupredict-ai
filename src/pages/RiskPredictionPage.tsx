import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CalendarCheck,
  ClipboardCheck,
  Clock,
  Eye,
  GraduationCap,
  Play,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { RiskLabel } from '../components/common/RiskLabel';
import { DEPARTMENTS } from '../data/demoData';
import { assessAllStudentsApi, assessStudentApi, fetchStudentRiskHistory } from '../services/api';
import type { RiskLevel, StudentRecord } from '../types/dashboard';
import { cn } from '../utils/cn';

interface RiskPredictionPageProps {
  students: StudentRecord[];
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onRefreshStudents?: () => void;
}

interface LiveRiskAssessment {
  assessmentId?: number;
  studentId: string;
  riskScore: number;
  riskCategory: RiskLevel;
  contributingFactors: string[];
  assessmentDate: string;
  assessmentMethod: string;
}

function toDailyHours(weeklyHours: number): number {
  return Number((weeklyHours / 7).toFixed(1));
}

function getIllustrativeThresholdChecks(student: StudentRecord) {
  const dailyHours = toDailyHours(student.studyHours);

  return [
    {
      label: 'Attendance Percentage',
      value: `${student.attendance.toFixed(1)}%`,
      benchmark: '75.0% target',
      flagged: student.attendance < 75,
    },
    {
      label: 'Internal Marks',
      value: `${student.internalMarks.toFixed(1)}%`,
      benchmark: '60.0% minimum',
      flagged: student.internalMarks < 60,
    },
    {
      label: 'Assignment Completion Rate',
      value: `${student.assignmentCompletion}%`,
      benchmark: '75% target',
      flagged: student.assignmentCompletion < 75,
    },
    {
      label: 'Daily Study Hours',
      value: `${dailyHours.toFixed(1)} hrs/day`,
      benchmark: '2.0 hrs/day guideline',
      flagged: dailyHours < 1.8,
    },
    {
      label: 'Previous Academic Score',
      value: `${student.previousAcademicScore.toFixed(1)}%`,
      benchmark: '65.0% baseline',
      flagged: student.previousAcademicScore < 65,
    },
  ];
}

export function RiskPredictionPage({
  students,
  searchQuery,
  onSearchChange,
  onRefreshStudents,
}: RiskPredictionPageProps) {
  const [riskFilter, setRiskFilter] = useState<'All' | RiskLevel>('All');
  const [departmentFilter, setDepartmentFilter] = useState('All Departments');
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);

  const [liveAssessment, setLiveAssessment] = useState<LiveRiskAssessment | null>(null);
  const [assessmentHistory, setAssessmentHistory] = useState<LiveRiskAssessment[]>([]);
  const [isAssessing, setIsAssessing] = useState(false);
  const [batchStatus, setBatchStatus] = useState<string | null>(null);

  const selectedStudent = useMemo(
    () => students.find((s) => s.id === selectedStudentId) ?? null,
    [students, selectedStudentId]
  );

  useEffect(() => {
    if (selectedStudent) {
      setIsAssessing(true);
      fetchStudentRiskHistory(selectedStudent.id)
        .then((data) => {
          if (data) {
            setLiveAssessment(data.latest ?? null);
            setAssessmentHistory(data.history ?? []);
          }
        })
        .catch((err) => {
          console.error('Failed to fetch risk history:', err);
        })
        .finally(() => {
          setIsAssessing(false);
        });
    } else {
      setLiveAssessment(null);
      setAssessmentHistory([]);
    }
  }, [selectedStudent]);

  const handleRunAssessment = async () => {
    if (!selectedStudent) return;
    setIsAssessing(true);
    try {
      const result = await assessStudentApi(selectedStudent.id);
      setLiveAssessment(result);
      const historyRes = await fetchStudentRiskHistory(selectedStudent.id);
      setAssessmentHistory(historyRes.history ?? []);
    } catch (error) {
      console.error('Failed to run risk assessment:', error);
    } finally {
      setIsAssessing(false);
    }
  };

  const handleBatchAssessAll = async () => {
    setBatchStatus('Running Rule-Based Demo Engine for all students...');
    try {
      const res = await assessAllStudentsApi();
      setBatchStatus(res.message || 'Batch assessment completed successfully.');
      if (onRefreshStudents) {
        onRefreshStudents();
      }
      setTimeout(() => setBatchStatus(null), 4000);
    } catch (error) {
      console.error('Batch assessment failed:', error);
      setBatchStatus('Batch assessment failed.');
    }
  };

  const summary = useMemo(() => {
    const total = students.length || 1;
    const byTier = (tier: RiskLevel) => {
      const list = students.filter((s) => s.riskLevel === tier);
      const count = list.length;
      const pct = ((count / total) * 100).toFixed(1);
      const avgAttendance =
        count > 0
          ? (list.reduce((acc, s) => acc + s.attendance, 0) / count).toFixed(1)
          : '0.0';
      const avgMarks =
        count > 0
          ? (list.reduce((acc, s) => acc + s.internalMarks, 0) / count).toFixed(1)
          : '0.0';

      return { count, pct, avgAttendance, avgMarks };
    };

    return {
      Low: byTier('Low'),
      Medium: byTier('Medium'),
      High: byTier('High'),
    };
  }, [students]);

  const filteredStudents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return students.filter((student) => {
      if (riskFilter !== 'All' && student.riskLevel !== riskFilter) {
        return false;
      }
      if (
        departmentFilter !== 'All Departments' &&
        student.department !== departmentFilter
      ) {
        return false;
      }
      if (!query) return true;

      return (
        student.name.toLowerCase().includes(query) ||
        student.studentCode.toLowerCase().includes(query) ||
        student.department.toLowerCase().includes(query)
      );
    });
  }, [students, riskFilter, departmentFilter, searchQuery]);

  if (selectedStudent) {
    const dailyStudyHours = toDailyHours(selectedStudent.studyHours);
    const thresholdChecks = getIllustrativeThresholdChecks(selectedStudent);

    return (
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={() => setSelectedStudentId(null)}
            className="inline-flex items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-blue-700 transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Risk Assessment
          </button>

          <div className="flex items-center gap-3">
            {batchStatus && (
              <span className="text-xs font-medium text-blue-700 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-200">
                {batchStatus}
              </span>
            )}
            <button
              type="button"
              onClick={handleRunAssessment}
              disabled={isAssessing}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              <RefreshCw className={cn('h-3.5 w-3.5', isAssessing && 'animate-spin')} />
              {isAssessing ? 'Assessing...' : 'Run Rule-Based Assessment'}
            </button>
          </div>
        </div>

        {/* Student Risk Summary Header */}
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                  {selectedStudent.name}
                </h1>
                <RiskLabel level={liveAssessment?.riskCategory ?? selectedStudent.riskLevel} />
              </div>
              <p className="mt-1 text-sm text-slate-500">
                <span className="font-mono text-slate-700">
                  {selectedStudent.studentCode}
                </span>
                <span aria-hidden="true" className="mx-2">·</span>
                <span>{selectedStudent.department}</span>
                <span aria-hidden="true" className="mx-2">·</span>
                <span>{selectedStudent.semester}</span>
                <span aria-hidden="true" className="mx-2">·</span>
                <span>Advisor: {selectedStudent.advisor}</span>
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-left sm:text-right">
                <p className="text-[11px] font-medium text-slate-500">
                  Live Engine Score
                </p>
                <p className="mt-0.5 font-mono text-xl font-bold text-slate-900 tabular-nums">
                  {liveAssessment ? liveAssessment.riskScore : selectedStudent.riskScore}
                  <span className="text-xs font-normal text-slate-500"> / 100</span>
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 border-t border-slate-100 pt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-semibold text-slate-700">Assessment Engine:</p>
              <p className="mt-1 text-xs font-mono text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md inline-block border border-blue-200">
                {liveAssessment?.assessmentMethod ?? 'Rule-Based Demo Engine'}
              </p>
              {liveAssessment?.assessmentDate && (
                <p className="mt-1.5 text-xs text-slate-500">
                  Last Assessed: <span className="font-mono text-slate-700">{liveAssessment.assessmentDate}</span>
                </p>
              )}
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-700">Contributing Factors (SQLite Roster):</p>
              <ul className="mt-1 list-disc list-inside text-xs text-slate-600 space-y-1">
                {liveAssessment?.contributingFactors?.length ? (
                  liveAssessment.contributingFactors.map((factor, idx) => (
                    <li key={idx}>{factor}</li>
                  ))
                ) : (
                  <li>{selectedStudent.primaryFactor}</li>
                )}
              </ul>
            </div>
          </div>
        </section>

        {/* Five Academic Indicators */}
        <section
          aria-label="Academic indicators"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5"
        >
          <article className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Attendance</span>
              <CalendarCheck className="h-4 w-4 text-blue-600" aria-hidden="true" />
            </div>
            <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
              {selectedStudent.attendance.toFixed(1)}%
            </p>
          </article>

          <article className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Internal Marks</span>
              <BookOpen className="h-4 w-4 text-blue-600" aria-hidden="true" />
            </div>
            <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
              {selectedStudent.internalMarks.toFixed(1)}%
            </p>
          </article>

          <article className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Assignment Completion</span>
              <ClipboardCheck className="h-4 w-4 text-blue-600" aria-hidden="true" />
            </div>
            <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
              {selectedStudent.assignmentCompletion}%
            </p>
          </article>

          <article className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Daily Study Hours</span>
              <Clock className="h-4 w-4 text-blue-600" aria-hidden="true" />
            </div>
            <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
              {dailyStudyHours.toFixed(1)}{' '}
              <span className="text-xs font-normal text-slate-500">hrs/day</span>
            </p>
          </article>

          <article className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Previous Score</span>
              <GraduationCap className="h-4 w-4 text-blue-600" aria-hidden="true" />
            </div>
            <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
              {selectedStudent.previousAcademicScore.toFixed(1)}%
            </p>
          </article>
        </section>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Threshold Reference Table */}
          <section className="lg:col-span-6 rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-6 py-4">
              <h2 className="text-base font-semibold text-slate-900">
                Academic Indicator Threshold Check
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Comparison of recorded demo values against institutional baseline targets
              </p>
            </div>
            <div className="divide-y divide-slate-100">
              {thresholdChecks.map((check) => (
                <div
                  key={check.label}
                  className="flex items-center justify-between gap-4 px-6 py-3.5 text-sm"
                >
                  <div>
                    <p className="font-medium text-slate-900">{check.label}</p>
                    <p className="text-xs text-slate-500">
                      Reference: {check.benchmark}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                      {check.value}
                    </p>
                    <p
                      className={cn(
                        'text-xs font-medium',
                        check.flagged ? 'text-rose-700' : 'text-emerald-700'
                      )}
                    >
                      {check.flagged ? 'Below target' : 'On target'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Assessment History */}
          <section className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 min-w-0">
            <h2 className="text-base font-semibold text-slate-900">
              Rule-Based Assessment History ({assessmentHistory.length})
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Saved evaluation runs in SQLite risk_assessments table
            </p>

            <div className="mt-4 max-h-64 overflow-y-auto divide-y divide-slate-100">
              {assessmentHistory.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-500">
                  No risk assessments recorded yet. Click Run Rule-Based Assessment above.
                </p>
              ) : (
                assessmentHistory.map((item, idx) => (
                  <div key={item.assessmentId ?? idx} className="py-3 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-mono text-slate-700">{item.assessmentDate}</p>
                      <p className="text-[11px] text-slate-500">{item.assessmentMethod}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-slate-900">Score: {item.riskScore}</span>
                      <RiskLabel level={item.riskCategory} />
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Risk Prediction
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Rule-based risk categories and academic indicator overview across the student roster.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {batchStatus && (
            <span className="text-xs font-medium text-blue-700 bg-blue-50 px-3 py-2 rounded-lg border border-blue-200">
              {batchStatus}
            </span>
          )}
          <button
            type="button"
            onClick={handleBatchAssessAll}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap shadow-sm"
          >
            <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            Batch Run Rule-Based Engine
          </button>
        </div>
      </div>

      {/* Risk Category Summary Cards */}
      <section
        aria-label="Risk category summary"
        className="grid grid-cols-1 gap-4 md:grid-cols-3"
      >
        {(
          [
            {
              tier: 'Low' as const,
              title: 'Low Risk',
              icon: ShieldCheck,
              iconClass: 'bg-emerald-50 text-emerald-700',
              subtitle: 'Meeting attendance & assessment benchmarks',
            },
            {
              tier: 'Medium' as const,
              title: 'Medium Risk',
              icon: AlertTriangle,
              iconClass: 'bg-amber-50 text-amber-700',
              subtitle: 'Early warning indicators require monitoring',
            },
            {
              tier: 'High' as const,
              title: 'High Risk',
              icon: ShieldAlert,
              iconClass: 'bg-rose-50 text-rose-700',
              subtitle: 'Priority academic outreach recommended',
            },
          ] as const
        ).map((card) => {
          const stats = summary[card.tier];
          const Icon = card.icon;
          const isSelected = riskFilter === card.tier;

          return (
            <button
              key={card.tier}
              type="button"
              onClick={() =>
                setRiskFilter((prev) => (prev === card.tier ? 'All' : card.tier))
              }
              className={cn(
                'flex flex-col justify-between rounded-xl border bg-white p-5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-blue-600',
                isSelected
                  ? 'border-blue-600 ring-2 ring-blue-600/15'
                  : 'border-slate-200 hover:border-slate-300'
              )}
            >
              <div className="flex items-start justify-between gap-4 w-full">
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {card.title}
                  </p>
                  <p className="mt-2 font-mono text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
                    {stats.count}
                    <span className="ml-2 text-sm font-normal text-slate-500">
                      ({stats.pct}%)
                    </span>
                  </p>
                </div>
                <span
                  className={cn(
                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg',
                    card.iconClass
                  )}
                  aria-hidden="true"
                >
                  <Icon className="h-5 w-5" />
                </span>
              </div>

              <div className="mt-4 w-full border-t border-slate-100 pt-3">
                <p className="text-xs text-slate-500">{card.subtitle}</p>
                <p className="mt-1 font-mono text-xs text-slate-700 tabular-nums">
                  Avg Attendance {stats.avgAttendance}% · Avg Marks {stats.avgMarks}%
                </p>
              </div>
            </button>
          );
        })}
      </section>

      {/* Filter & Risk Assessment Table */}
      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative w-full sm:w-64">
              <label htmlFor="risk-page-search" className="sr-only">
                Search students by name, ID, or department
              </label>
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="risk-page-search"
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search name, ID, or department..."
                className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-700"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <div
              role="group"
              aria-label="Filter assessment table by risk category"
              className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 self-start"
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
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="risk-department-select"
              className="text-xs font-medium text-slate-500 whitespace-nowrap"
            >
              Department
            </label>
            <select
              id="risk-department-select"
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-800 focus:border-blue-600 focus:bg-white focus:outline-none"
            >
              <option value="All Departments">All Departments</option>
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredStudents.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-slate-900">
              No students match the selected risk filters
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Adjust the search query, department, or risk category filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                  <th scope="col" className="pl-6 pr-3 py-3">
                    Student
                  </th>
                  <th scope="col" className="px-3 py-3 text-right">
                    Attendance
                  </th>
                  <th scope="col" className="px-3 py-3 text-right">
                    Internal Marks
                  </th>
                  <th scope="col" className="px-3 py-3 text-right">
                    Assignments
                  </th>
                  <th scope="col" className="px-3 py-3 text-right">
                    Daily Study
                  </th>
                  <th scope="col" className="px-3 py-3 text-right">
                    Prev. Score
                  </th>
                  <th scope="col" className="px-3 py-3">
                    Illustrative Risk Status
                  </th>
                  <th scope="col" className="pl-3 pr-6 py-3 text-right">
                    Detail
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredStudents.map((student) => (
                  <tr
                    key={student.id}
                    className="hover:bg-slate-50/90 transition-colors"
                  >
                    <td className="pl-6 pr-3 py-3.5">
                      <button
                        type="button"
                        onClick={() => setSelectedStudentId(student.id)}
                        className="text-left font-semibold text-slate-900 hover:text-blue-700 transition-colors"
                      >
                        {student.name}
                      </button>
                      <div className="text-xs text-slate-500">
                        <span className="font-mono">{student.studentCode}</span>
                        <span aria-hidden="true" className="mx-1.5">·</span>
                        <span>{student.department}</span>
                      </div>
                    </td>

                    <td className="px-3 py-3.5 text-right font-mono text-xs font-medium text-slate-900 tabular-nums">
                      {student.attendance.toFixed(1)}%
                    </td>

                    <td className="px-3 py-3.5 text-right font-mono text-xs font-medium text-slate-900 tabular-nums">
                      {student.internalMarks.toFixed(1)}%
                    </td>

                    <td className="px-3 py-3.5 text-right font-mono text-xs font-medium text-slate-900 tabular-nums">
                      {student.assignmentCompletion}%
                    </td>

                    <td className="px-3 py-3.5 text-right font-mono text-xs font-medium text-slate-900 tabular-nums whitespace-nowrap">
                      {toDailyHours(student.studyHours).toFixed(1)} hrs/day
                    </td>

                    <td className="px-3 py-3.5 text-right font-mono text-xs font-medium text-slate-900 tabular-nums">
                      {student.previousAcademicScore.toFixed(1)}%
                    </td>

                    <td className="px-3 py-3.5">
                      <RiskLabel level={student.riskLevel} score={student.riskScore} />
                    </td>

                    <td className="pl-3 pr-6 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedStudentId(student.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-700 transition-colors whitespace-nowrap"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
