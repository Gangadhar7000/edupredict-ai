import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import type { RiskLevel, StudentRecord } from '../../types/dashboard';
import { cn } from '../../utils/cn';
import { RiskLabel } from '../common/RiskLabel';

interface FlaggedStudentsTableProps {
  students: StudentRecord[];
  searchQuery: string;
  onViewAllStudents: () => void;
}

type RiskFilter = 'All' | Extract<RiskLevel, 'High' | 'Medium'>;

export function FlaggedStudentsTable({
  students,
  searchQuery,
  onViewAllStudents,
}: FlaggedStudentsTableProps) {
  const [riskFilter, setRiskFilter] = useState<RiskFilter>('All');

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredStudents = students.filter((student) => {
    const matchesRisk =
      riskFilter === 'All' || student.riskLevel === riskFilter;

    if (!matchesRisk) return false;
    if (!normalizedQuery) return true;

    return (
      student.name.toLowerCase().includes(normalizedQuery) ||
      student.studentCode.toLowerCase().includes(normalizedQuery) ||
      student.department.toLowerCase().includes(normalizedQuery) ||
      student.primaryFactor.toLowerCase().includes(normalizedQuery)
    );
  });

  return (
    <section className="rounded-xl border border-slate-200 bg-white">
      <div className="flex flex-col gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Recently Flagged Students
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Students identified for early academic outreach · Static demo records
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label="Filter flagged students by risk tier"
            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1"
          >
            {(['All', 'High', 'Medium'] as const).map((tier) => (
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
                {tier === 'All' ? 'All Flagged' : `${tier} Risk`}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onViewAllStudents}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-blue-700 transition-colors whitespace-nowrap shrink-0"
          >
            View All Students
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {filteredStudents.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <p className="text-sm font-medium text-slate-900">
            No flagged students match your current filters
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Try clearing the search query or switching the risk tier filter.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500">
                <th scope="col" className="px-6 py-3">
                  Student
                </th>
                <th scope="col" className="px-4 py-3">
                  Department
                </th>
                <th scope="col" className="px-4 py-3 text-right">
                  Attendance
                </th>
                <th scope="col" className="px-4 py-3 text-right">
                  Internal Marks
                </th>
                <th scope="col" className="px-4 py-3">
                  Risk Status
                </th>
                <th scope="col" className="px-4 py-3">
                  Primary Warning Factor
                </th>
                <th scope="col" className="px-6 py-3 text-right">
                  Flagged
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredStudents.map((student) => (
                <tr
                  key={student.id}
                  className="hover:bg-slate-50/80 transition-colors"
                >
                  <td className="px-6 py-3.5">
                    <div className="font-semibold text-slate-900">
                      {student.name}
                    </div>
                    <div className="font-mono text-xs text-slate-500">
                      {student.studentCode}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                    <span>{student.department}</span>
                    <span aria-hidden="true" className="mx-1.5 text-slate-300">
                      ·
                    </span>
                    <span className="text-xs text-slate-500">
                      {student.semester}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-xs font-medium text-slate-900 tabular-nums">
                    {student.attendance.toFixed(1)}%
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-xs font-medium text-slate-900 tabular-nums">
                    {student.internalMarks.toFixed(1)}%
                  </td>
                  <td className="px-4 py-3.5">
                    <RiskLabel level={student.riskLevel} score={student.riskScore} />
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-600 max-w-xs">
                    {student.primaryFactor}
                  </td>
                  <td className="px-6 py-3.5 text-right text-xs text-slate-500 whitespace-nowrap tabular-nums">
                    {student.flaggedDate}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
