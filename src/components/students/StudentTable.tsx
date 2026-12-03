import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Eye,
  Pencil,
  Trash2,
} from 'lucide-react';
import type { StudentRecord } from '../../types/dashboard';
import { cn } from '../../utils/cn';
import { RiskLabel } from '../common/RiskLabel';

export type SortField =
  | 'studentCode'
  | 'name'
  | 'email'
  | 'attendance'
  | 'internalMarks'
  | 'assignmentCompletion'
  | 'studyHours'
  | 'previousAcademicScore'
  | 'riskLevel';

export type SortDirection = 'asc' | 'desc';

interface StudentTableProps {
  students: StudentRecord[];
  sortField: SortField;
  sortDirection: SortDirection;
  onSortChange: (field: SortField) => void;
  onViewProfile: (student: StudentRecord) => void;
  onEditStudent: (student: StudentRecord) => void;
  onDeleteStudent: (student: StudentRecord) => void;
}

interface SortableHeaderProps {
  label: string;
  field: SortField;
  activeField: SortField;
  direction: SortDirection;
  onSort: (field: SortField) => void;
  align?: 'left' | 'right';
  className?: string;
}

function SortableHeader({
  label,
  field,
  activeField,
  direction,
  onSort,
  align = 'left',
  className,
}: SortableHeaderProps) {
  const isActive = activeField === field;

  return (
    <th
      scope="col"
      aria-sort={
        isActive ? (direction === 'asc' ? 'ascending' : 'descending') : 'none'
      }
      className={cn(
        'py-3 text-xs font-semibold text-slate-600 whitespace-nowrap',
        align === 'right' ? 'text-right' : 'text-left',
        className
      )}
    >
      <button
        type="button"
        onClick={() => onSort(field)}
        className={cn(
          'inline-flex items-center gap-1 rounded px-1 py-0.5 hover:bg-slate-200/60 hover:text-slate-900 transition-colors focus-visible:outline-2 focus-visible:outline-blue-600',
          align === 'right' && 'flex-row-reverse'
        )}
      >
        <span>{label}</span>
        {isActive ? (
          direction === 'asc' ? (
            <ArrowUp className="h-3.5 w-3.5 text-blue-600 shrink-0" aria-hidden="true" />
          ) : (
            <ArrowDown className="h-3.5 w-3.5 text-blue-600 shrink-0" aria-hidden="true" />
          )
        ) : (
          <ArrowUpDown className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
        )}
      </button>
    </th>
  );
}

export function StudentTable({
  students,
  sortField,
  sortDirection,
  onSortChange,
  onViewProfile,
  onEditStudent,
  onDeleteStudent,
}: StudentTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[1080px] border-collapse text-left">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50/80">
            <SortableHeader
              label="Student ID"
              field="studentCode"
              activeField={sortField}
              direction={sortDirection}
              onSort={onSortChange}
              className="pl-6 pr-3"
            />
            <SortableHeader
              label="Student Name"
              field="name"
              activeField={sortField}
              direction={sortDirection}
              onSort={onSortChange}
              className="px-3"
            />
            <SortableHeader
              label="Email"
              field="email"
              activeField={sortField}
              direction={sortDirection}
              onSort={onSortChange}
              className="px-3"
            />
            <SortableHeader
              label="Attendance"
              field="attendance"
              activeField={sortField}
              direction={sortDirection}
              onSort={onSortChange}
              align="right"
              className="px-3"
            />
            <SortableHeader
              label="Internal Marks"
              field="internalMarks"
              activeField={sortField}
              direction={sortDirection}
              onSort={onSortChange}
              align="right"
              className="px-3"
            />
            <SortableHeader
              label="Assignments"
              field="assignmentCompletion"
              activeField={sortField}
              direction={sortDirection}
              onSort={onSortChange}
              align="right"
              className="px-3"
            />
            <SortableHeader
              label="Study Hours"
              field="studyHours"
              activeField={sortField}
              direction={sortDirection}
              onSort={onSortChange}
              align="right"
              className="px-3"
            />
            <SortableHeader
              label="Prev. Score"
              field="previousAcademicScore"
              activeField={sortField}
              direction={sortDirection}
              onSort={onSortChange}
              align="right"
              className="px-3"
            />
            <SortableHeader
              label="Risk Status"
              field="riskLevel"
              activeField={sortField}
              direction={sortDirection}
              onSort={onSortChange}
              className="px-3"
            />
            <th
              scope="col"
              className="pl-3 pr-6 py-3 text-right text-xs font-semibold text-slate-600 whitespace-nowrap"
            >
              Actions
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100 text-sm">
          {students.map((student) => (
            <tr
              key={student.id}
              className="group hover:bg-slate-50/90 transition-colors"
            >
              <td className="pl-6 pr-3 py-3.5 font-mono text-xs font-medium text-slate-700 whitespace-nowrap">
                {student.studentCode}
              </td>

              <td className="px-3 py-3.5">
                <button
                  type="button"
                  onClick={() => onViewProfile(student)}
                  className="text-left font-semibold text-slate-900 hover:text-blue-700 transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 rounded"
                >
                  {student.name}
                </button>
                <div className="text-xs text-slate-500 whitespace-nowrap">
                  {student.department} · {student.semester}
                </div>
              </td>

              <td className="px-3 py-3.5 text-xs text-slate-600 whitespace-nowrap">
                {student.email}
              </td>

              <td className="px-3 py-3.5 text-right font-mono text-xs font-medium text-slate-900 tabular-nums whitespace-nowrap">
                {student.attendance.toFixed(1)}%
              </td>

              <td className="px-3 py-3.5 text-right font-mono text-xs font-medium text-slate-900 tabular-nums whitespace-nowrap">
                {student.internalMarks.toFixed(1)}%
              </td>

              <td className="px-3 py-3.5 text-right font-mono text-xs font-medium text-slate-900 tabular-nums whitespace-nowrap">
                {student.assignmentCompletion}%
              </td>

              <td className="px-3 py-3.5 text-right font-mono text-xs font-medium text-slate-900 tabular-nums whitespace-nowrap">
                {student.studyHours.toFixed(1)}h/wk
              </td>

              <td className="px-3 py-3.5 text-right font-mono text-xs font-medium text-slate-900 tabular-nums whitespace-nowrap">
                {student.previousAcademicScore.toFixed(1)}%
              </td>

              <td className="px-3 py-3.5 whitespace-nowrap">
                <RiskLabel level={student.riskLevel} />
              </td>

              <td className="pl-3 pr-6 py-3.5 text-right whitespace-nowrap">
                <div className="inline-flex items-center justify-end gap-1">
                  <button
                    type="button"
                    onClick={() => onViewProfile(student)}
                    aria-label={`View profile for ${student.name}`}
                    title="View profile"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-blue-50 hover:text-blue-700 transition-colors focus-visible:outline-2 focus-visible:outline-blue-600"
                  >
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onEditStudent(student)}
                    aria-label={`Edit ${student.name}`}
                    title="Edit student"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors focus-visible:outline-2 focus-visible:outline-blue-600"
                  >
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteStudent(student)}
                    aria-label={`Delete ${student.name}`}
                    title="Delete student"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-700 transition-colors focus-visible:outline-2 focus-visible:outline-blue-600"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
