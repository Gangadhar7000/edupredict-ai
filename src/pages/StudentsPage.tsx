import { ChevronLeft, ChevronRight, Plus, Search, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { DeleteStudentModal } from '../components/students/DeleteStudentModal';
import { StudentFormModal } from '../components/students/StudentFormModal';
import { StudentProfileView } from '../components/students/StudentProfileView';
import {
  StudentTable,
  type SortDirection,
  type SortField,
} from '../components/students/StudentTable';
import { DEPARTMENTS } from '../data/demoData';
import type {
  RiskLevel,
  StudentFormValues,
  StudentRecord,
} from '../types/dashboard';
import { cn } from '../utils/cn';

interface StudentsPageProps {
  students: StudentRecord[];
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onAddStudent: (values: StudentFormValues) => StudentRecord;
  onUpdateStudent: (id: string, values: StudentFormValues) => void;
  onDeleteStudent: (id: string) => void;
}

const RISK_SORT_ORDER: Record<RiskLevel, number> = {
  Low: 1,
  Medium: 2,
  High: 3,
};

export function StudentsPage({
  students,
  searchQuery,
  onSearchChange,
  onAddStudent,
  onUpdateStudent,
  onDeleteStudent,
}: StudentsPageProps) {
  const [riskFilter, setRiskFilter] = useState<'All' | RiskLevel>('All');
  const [departmentFilter, setDepartmentFilter] = useState('All Departments');
  const [sortField, setSortField] = useState<SortField>('studentCode');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);

  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [formModalState, setFormModalState] = useState<{
    open: boolean;
    mode: 'add' | 'edit';
    student: StudentRecord | null;
  }>({ open: false, mode: 'add', student: null });
  const [studentToDelete, setStudentToDelete] = useState<StudentRecord | null>(null);

  const selectedStudent = useMemo(
    () => students.find((s) => s.id === selectedStudentId) ?? null,
    [students, selectedStudentId]
  );

  const filteredAndSortedStudents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = students.filter((student) => {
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
        student.email.toLowerCase().includes(query) ||
        student.department.toLowerCase().includes(query)
      );
    });

    const sorted = [...filtered].sort((a, b) => {
      let comparison = 0;

      switch (sortField) {
        case 'studentCode':
          comparison = a.studentCode.localeCompare(b.studentCode);
          break;
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        case 'email':
          comparison = a.email.localeCompare(b.email);
          break;
        case 'attendance':
          comparison = a.attendance - b.attendance;
          break;
        case 'internalMarks':
          comparison = a.internalMarks - b.internalMarks;
          break;
        case 'assignmentCompletion':
          comparison = a.assignmentCompletion - b.assignmentCompletion;
          break;
        case 'studyHours':
          comparison = a.studyHours - b.studyHours;
          break;
        case 'previousAcademicScore':
          comparison = a.previousAcademicScore - b.previousAcademicScore;
          break;
        case 'riskLevel':
          comparison = RISK_SORT_ORDER[a.riskLevel] - RISK_SORT_ORDER[b.riskLevel];
          break;
      }

      return sortDirection === 'asc' ? comparison : -comparison;
    });

    return sorted;
  }, [students, searchQuery, riskFilter, departmentFilter, sortField, sortDirection]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredAndSortedStudents.length / pageSize)
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, riskFilter, departmentFilter, pageSize]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedStudents = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredAndSortedStudents.slice(start, start + pageSize);
  }, [filteredAndSortedStudents, currentPage, pageSize]);

  const suggestedStudentCode = useMemo(() => {
    const maxSuffix = students.reduce((max, item) => {
      const match = item.studentCode.match(/(\d+)$/);
      const num = match ? Number(match[1]) : 0;
      return Math.max(max, num);
    }, 469);
    return `EDU-2026-${String(maxSuffix + 1).padStart(3, '0')}`;
  }, [students]);

  const handleSortChange = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleFormSubmit = (values: StudentFormValues) => {
    if (formModalState.mode === 'add') {
      onAddStudent(values);
    } else if (formModalState.student) {
      onUpdateStudent(formModalState.student.id, values);
    }
    setFormModalState({ open: false, mode: 'add', student: null });
  };

  const handleConfirmDelete = (student: StudentRecord) => {
    onDeleteStudent(student.id);
    if (selectedStudentId === student.id) {
      setSelectedStudentId(null);
    }
    setStudentToDelete(null);
  };

  const startIndex =
    filteredAndSortedStudents.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endIndex = Math.min(
    filteredAndSortedStudents.length,
    currentPage * pageSize
  );

  return (
    <>
      {selectedStudent ? (
        <StudentProfileView
          student={selectedStudent}
          onBack={() => setSelectedStudentId(null)}
          onEdit={(student) =>
            setFormModalState({ open: true, mode: 'edit', student })
          }
          onDelete={(student) => setStudentToDelete(student)}
        />
      ) : (
        <div className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Students
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Manage student academic records and illustrative demo risk statuses · Live SQLite Roster ({students.length} records).
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                setFormModalState({ open: true, mode: 'add', student: null })
              }
              className="inline-flex items-center gap-2 self-start rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add Student
            </button>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white">
            {/* Search, Filter & Page Size Toolbar */}
            <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="relative w-full sm:w-64">
                  <label htmlFor="students-page-search" className="sr-only">
                    Search students by name or ID
                  </label>
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="students-page-search"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="Search name or Student ID..."
                    className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => onSearchChange('')}
                      aria-label="Clear student search"
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-700"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>

                <div
                  role="group"
                  aria-label="Filter students by risk category"
                  className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 self-start"
                >
                  {(['All', 'Low', 'Medium', 'High'] as const).map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setRiskFilter(level)}
                      className={cn(
                        'rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0',
                        riskFilter === level
                          ? 'bg-white text-blue-700 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      )}
                    >
                      {level === 'All' ? 'All Tiers' : `${level} Risk`}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <label
                    htmlFor="department-select"
                    className="text-xs font-medium text-slate-500 whitespace-nowrap"
                  >
                    Department
                  </label>
                  <select
                    id="department-select"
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

                <div className="flex items-center gap-2">
                  <label
                    htmlFor="page-size-select"
                    className="text-xs font-medium text-slate-500 whitespace-nowrap"
                  >
                    Rows
                  </label>
                  <select
                    id="page-size-select"
                    value={pageSize}
                    onChange={(e) => setPageSize(Number(e.target.value))}
                    className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-mono font-medium text-slate-800 focus:border-blue-600 focus:bg-white focus:outline-none"
                  >
                    <option value={8}>8</option>
                    <option value={12}>12</option>
                    <option value={25}>25</option>
                  </select>
                </div>
              </div>
            </div>

            {filteredAndSortedStudents.length === 0 ? (
              <div className="px-6 py-14 text-center">
                <p className="text-sm font-medium text-slate-900">
                  No matching demo student records
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Clear your search query or filters, or add a new student record.
                </p>
              </div>
            ) : (
              <>
                <StudentTable
                  students={paginatedStudents}
                  sortField={sortField}
                  sortDirection={sortDirection}
                  onSortChange={handleSortChange}
                  onViewProfile={(student) => setSelectedStudentId(student.id)}
                  onEditStudent={(student) =>
                    setFormModalState({ open: true, mode: 'edit', student })
                  }
                  onDeleteStudent={(student) => setStudentToDelete(student)}
                />

                {/* Pagination Bar */}
                <div className="flex flex-col gap-3 border-t border-slate-200 px-6 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-slate-500 tabular-nums">
                    Showing{' '}
                    <span className="font-semibold text-slate-800">
                      {startIndex}–{endIndex}
                    </span>{' '}
                    of{' '}
                    <span className="font-semibold text-slate-800">
                      {filteredAndSortedStudents.length}
                    </span>{' '}
                    students
                  </p>

                  <nav
                    aria-label="Students table pagination"
                    className="inline-flex items-center gap-1"
                  >
                    <button
                      type="button"
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                      aria-label="Previous page"
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      Prev
                    </button>

                    {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                      (page) => (
                        <button
                          key={page}
                          type="button"
                          onClick={() => setCurrentPage(page)}
                          aria-current={page === currentPage ? 'page' : undefined}
                          className={cn(
                            'inline-flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-xs font-mono font-medium transition-colors tabular-nums',
                            page === currentPage
                              ? 'bg-blue-600 text-white'
                              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          )}
                        >
                          {page}
                        </button>
                      )
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        setCurrentPage((p) => Math.min(totalPages, p + 1))
                      }
                      disabled={currentPage === totalPages}
                      aria-label="Next page"
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      Next
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </nav>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <StudentFormModal
        isOpen={formModalState.open}
        mode={formModalState.mode}
        initialStudent={formModalState.student}
        existingCodes={students.map((s) => s.studentCode)}
        suggestedCode={suggestedStudentCode}
        onClose={() =>
          setFormModalState({ open: false, mode: 'add', student: null })
        }
        onSubmit={handleFormSubmit}
      />

      <DeleteStudentModal
        student={studentToDelete}
        onCancel={() => setStudentToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
