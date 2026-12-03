import {
  ArrowLeft,
  BookOpen,
  CalendarCheck,
  ClipboardCheck,
  Clock,
  GraduationCap,
  Mail,
  Pencil,
  Trash2,
  UserCheck,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { StudentRecord } from '../../types/dashboard';
import { RiskLabel } from '../common/RiskLabel';

interface StudentProfileViewProps {
  student: StudentRecord;
  onBack: () => void;
  onEdit: (student: StudentRecord) => void;
  onDelete: (student: StudentRecord) => void;
}

const RECOMMENDED_STUDY_HOURS = 15;

export function StudentProfileView({
  student,
  onBack,
  onEdit,
  onDelete,
}: StudentProfileViewProps) {
  const studyHoursRatio = Math.min(
    100,
    Math.round((student.studyHours / RECOMMENDED_STUDY_HOURS) * 100)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-blue-700 transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Students
          </button>
          <span className="text-xs text-slate-400">
            Student Profile · Static Demo Record
          </span>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => onEdit(student)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            Edit Details
          </button>
          <button
            type="button"
            onClick={() => onDelete(student)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 transition-colors whitespace-nowrap"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Delete Student
          </button>
        </div>
      </div>

      {/* Personal & Academic Information */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                {student.name}
              </h1>
              <RiskLabel level={student.riskLevel} />
            </div>
            <p className="mt-1 text-sm text-slate-500">
              <span className="font-mono text-slate-700">{student.studentCode}</span>
              <span aria-hidden="true" className="mx-2">·</span>
              <span>{student.department}</span>
              <span aria-hidden="true" className="mx-2">·</span>
              <span>{student.semester}</span>
            </p>
          </div>

          <p className="text-xs text-slate-500">
            Record updated: <span className="font-medium text-slate-700">{student.flaggedDate}</span>
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex items-start gap-2.5">
            <Mail className="mt-0.5 h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-xs text-slate-500">Email Address</p>
              <p className="mt-0.5 text-sm font-medium text-slate-900 truncate">
                {student.email}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <GraduationCap className="mt-0.5 h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
            <div>
              <p className="text-xs text-slate-500">Enrollment Cohort</p>
              <p className="mt-0.5 text-sm font-medium text-slate-900 tabular-nums">
                Class of {student.enrollmentYear}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <UserCheck className="mt-0.5 h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
            <div>
              <p className="text-xs text-slate-500">Faculty Advisor</p>
              <p className="mt-0.5 text-sm font-medium text-slate-900">
                {student.advisor}
              </p>
            </div>
          </div>

          <div>
            <p className="text-xs text-slate-500">Academic Note</p>
            <p className="mt-0.5 text-sm font-medium text-slate-900">
              {student.primaryFactor}
            </p>
          </div>
        </div>
      </section>

      {/* Core Metric Strip */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <article className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Attendance</span>
            <CalendarCheck className="h-4 w-4 text-blue-600" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {student.attendance.toFixed(1)}%
          </p>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Internal Marks</span>
            <BookOpen className="h-4 w-4 text-blue-600" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {student.internalMarks.toFixed(1)}%
          </p>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Assignments</span>
            <ClipboardCheck className="h-4 w-4 text-blue-600" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {student.assignmentCompletion}%
          </p>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Study Hours</span>
            <Clock className="h-4 w-4 text-blue-600" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {student.studyHours.toFixed(1)}{' '}
            <span className="text-xs font-normal text-slate-500">hrs/wk</span>
          </p>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Previous Score</span>
            <GraduationCap className="h-4 w-4 text-blue-600" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {student.previousAcademicScore.toFixed(1)}%
          </p>
        </article>
      </section>

      {/* Attendance History & Internal Marks */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 min-w-0">
          <h2 className="text-base font-semibold text-slate-900">
            Attendance History
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Monthly attendance progression during the current term
          </p>

          <div className="mt-4 h-64 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={student.attendanceHistory}
                margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="studentAttendanceFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0.01} />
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
                  domain={[30, 100]}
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
                  formatter={(value) => [`${Number(value).toFixed(1)}%`, 'Attendance']}
                />
                <Area
                  type="monotone"
                  dataKey="percentage"
                  stroke="#2563EB"
                  strokeWidth={2.25}
                  fill="url(#studentAttendanceFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
          <h2 className="text-base font-semibold text-slate-900">
            Internal Marks Breakdown
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Recorded component scores out of 100
          </p>

          <div className="mt-5 space-y-4">
            {student.internalMarksBreakdown.map((item, index) => (
              <div key={`${item.assessment}-${index}`}>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700">
                    {item.assessment}
                  </span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {item.score} / {item.maxScore}
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-blue-600 transition-all"
                    style={{ width: `${Math.min(100, item.score)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Assignment Completion, Study Hours & Previous Academic Performance */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-6">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Assignment Completion &amp; Study Hours
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Coursework completion rate and weekly study commitment
            </p>
          </div>

          <div>
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-slate-700">
                Assignment Completion
              </span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {student.assignmentCompletion}%
              </span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-blue-600"
                style={{ width: `${student.assignmentCompletion}%` }}
              />
            </div>
            <p className="mt-1.5 text-xs text-slate-500">
              {student.assignmentCompletion >= 80
                ? 'Meeting expected coursework submission schedule.'
                : 'Below recommended 80% assignment completion threshold.'}
            </p>
          </div>

          <div className="border-t border-slate-100 pt-5">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-slate-700">
                Weekly Study Hours
              </span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {student.studyHours.toFixed(1)} / {RECOMMENDED_STUDY_HOURS} hrs
              </span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-sky-500"
                style={{ width: `${studyHoursRatio}%` }}
              />
            </div>
            <p className="mt-1.5 text-xs text-slate-500">
              Compared against {RECOMMENDED_STUDY_HOURS} hrs/week departmental guideline.
            </p>
          </div>
        </section>

        <section className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 min-w-0">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Previous Academic Performance
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Historical term averages prior to the current semester
              </p>
            </div>
            <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums">
              Prior Avg: {student.previousAcademicScore.toFixed(1)}%
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-12 items-center">
            <div className="sm:col-span-7 h-48 min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={[
                    ...student.previousTerms,
                    {
                      term: 'Current',
                      score: student.internalMarks,
                      credits: 20,
                    },
                  ]}
                  margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="term"
                    tick={{ fill: '#64748B', fontSize: 12 }}
                    axisLine={{ stroke: '#E2E8F0' }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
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
                    formatter={(value) => [`${Number(value).toFixed(1)}%`, 'Score']}
                  />
                  <Bar
                    dataKey="score"
                    fill="#2563EB"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={40}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="sm:col-span-5 divide-y divide-slate-100 border border-slate-200/80 rounded-lg">
              {student.previousTerms.map((term) => (
                <div
                  key={term.term}
                  className="flex items-center justify-between px-4 py-3 text-xs"
                >
                  <div>
                    <p className="font-semibold text-slate-900">{term.term}</p>
                    <p className="text-slate-500 tabular-nums">
                      {term.credits} credits
                    </p>
                  </div>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {term.score.toFixed(1)}%
                  </span>
                </div>
              ))}
              <div className="flex items-center justify-between px-4 py-3 text-xs bg-slate-50/70">
                <div>
                  <p className="font-semibold text-blue-700">Current Term</p>
                  <p className="text-slate-500">In progress</p>
                </div>
                <span className="font-mono font-semibold text-blue-700 tabular-nums">
                  {student.internalMarks.toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
