import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { DEPARTMENTS, SEMESTERS } from '../../data/demoData';
import type {
  RiskLevel,
  StudentFormValues,
  StudentRecord,
} from '../../types/dashboard';
import { cn } from '../../utils/cn';

interface StudentFormModalProps {
  isOpen: boolean;
  mode: 'add' | 'edit';
  initialStudent?: StudentRecord | null;
  existingCodes: string[];
  suggestedCode: string;
  onClose: () => void;
  onSubmit: (values: StudentFormValues) => void;
}

interface FormState {
  studentCode: string;
  name: string;
  email: string;
  department: string;
  semester: string;
  advisor: string;
  attendance: string;
  internalMarks: string;
  assignmentCompletion: string;
  studyHours: string;
  previousAcademicScore: string;
  riskLevel: RiskLevel;
  primaryFactor: string;
}

type FormErrors = Partial<Record<keyof FormState, string>>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function buildInitialState(
  mode: 'add' | 'edit',
  student: StudentRecord | null | undefined,
  suggestedCode: string
): FormState {
  if (mode === 'edit' && student) {
    return {
      studentCode: student.studentCode,
      name: student.name,
      email: student.email,
      department: student.department,
      semester: student.semester,
      advisor: student.advisor,
      attendance: String(student.attendance),
      internalMarks: String(student.internalMarks),
      assignmentCompletion: String(student.assignmentCompletion),
      studyHours: String(student.studyHours),
      previousAcademicScore: String(student.previousAcademicScore),
      riskLevel: student.riskLevel,
      primaryFactor: student.primaryFactor,
    };
  }

  return {
    studentCode: suggestedCode,
    name: '',
    email: '',
    department: DEPARTMENTS[0],
    semester: 'Sem 4',
    advisor: 'Dr. R. Subramanian',
    attendance: '85',
    internalMarks: '75',
    assignmentCompletion: '82',
    studyHours: '14',
    previousAcademicScore: '76',
    riskLevel: 'Low',
    primaryFactor: 'All coursework on schedule',
  };
}

export function StudentFormModal({
  isOpen,
  mode,
  initialStudent,
  existingCodes,
  suggestedCode,
  onClose,
  onSubmit,
}: StudentFormModalProps) {
  const [form, setForm] = useState<FormState>(() =>
    buildInitialState(mode, initialStudent, suggestedCode)
  );
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (isOpen) {
      setForm(buildInitialState(mode, initialStudent, suggestedCode));
      setErrors({});
    }
  }, [isOpen, mode, initialStudent, suggestedCode]);

  if (!isOpen) {
    return null;
  }

  const updateField = <K extends keyof FormState>(field: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const validate = (): StudentFormValues | null => {
    const nextErrors: FormErrors = {};

    const trimmedCode = form.studentCode.trim().toUpperCase();
    if (!trimmedCode || trimmedCode.length < 4) {
      nextErrors.studentCode = 'Student ID must be at least 4 characters.';
    } else if (!/^[A-Z0-9-]+$/.test(trimmedCode)) {
      nextErrors.studentCode = 'Use letters, numbers, and hyphens only.';
    } else {
      const normalizedCurrent = initialStudent?.studentCode.toUpperCase();
      const duplicate = existingCodes.some(
        (code) =>
          code.toUpperCase() === trimmedCode && code.toUpperCase() !== normalizedCurrent
      );
      if (duplicate) {
        nextErrors.studentCode = 'This Student ID already exists in the roster.';
      }
    }

    const trimmedName = form.name.trim();
    if (trimmedName.length < 2) {
      nextErrors.name = 'Full name must be at least 2 characters.';
    }

    const trimmedEmail = form.email.trim();
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = 'Enter a valid email address.';
    }

    if (form.advisor.trim().length < 2) {
      nextErrors.advisor = 'Faculty advisor name is required.';
    }

    const validateRange = (
      raw: string,
      field: keyof FormState,
      label: string,
      min: number,
      max: number
    ): number => {
      const trimmed = raw.trim();
      if (trimmed === '') {
        nextErrors[field] = `${label} is required.`;
        return 0;
      }
      const num = Number(trimmed);
      if (!Number.isFinite(num) || num < min || num > max) {
        nextErrors[field] = `${label} must be between ${min} and ${max}.`;
        return 0;
      }
      return Number(num.toFixed(1));
    };

    const attendance = validateRange(form.attendance, 'attendance', 'Attendance', 0, 100);
    const internalMarks = validateRange(
      form.internalMarks,
      'internalMarks',
      'Internal marks',
      0,
      100
    );
    const assignmentCompletion = Math.round(
      validateRange(
        form.assignmentCompletion,
        'assignmentCompletion',
        'Assignment completion',
        0,
        100
      )
    );
    const studyHours = validateRange(form.studyHours, 'studyHours', 'Study hours', 0, 80);
    const previousAcademicScore = validateRange(
      form.previousAcademicScore,
      'previousAcademicScore',
      'Previous score',
      0,
      100
    );

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return null;
    }

    return {
      studentCode: trimmedCode,
      name: trimmedName,
      email: trimmedEmail,
      department: form.department,
      semester: form.semester,
      advisor: form.advisor.trim(),
      attendance,
      internalMarks,
      assignmentCompletion,
      studyHours,
      previousAcademicScore,
      riskLevel: form.riskLevel,
      primaryFactor: form.primaryFactor.trim() || 'Academic record updated',
    };
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const validated = validate();
    if (!validated) return;
    onSubmit(validated);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-modal-title"
    >
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2
              id="student-modal-title"
              className="text-base font-semibold text-slate-900"
            >
              {mode === 'add' ? 'Add New Student' : 'Edit Student Details'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Changes apply to the current frontend demo roster.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="field-student-code"
                className="block text-xs font-medium text-slate-700"
              >
                Student ID
              </label>
              <input
                id="field-student-code"
                type="text"
                value={form.studentCode}
                onChange={(e) => updateField('studentCode', e.target.value)}
                aria-invalid={Boolean(errors.studentCode)}
                placeholder="EDU-2026-480"
                className={cn(
                  'mt-1 h-10 w-full rounded-lg border px-3 font-mono text-sm text-slate-900 focus:outline-none',
                  errors.studentCode
                    ? 'border-rose-500 bg-rose-50/40 focus:border-rose-600'
                    : 'border-slate-200 bg-slate-50 focus:border-blue-600 focus:bg-white'
                )}
              />
              {errors.studentCode && (
                <p className="mt-1 text-xs text-rose-600">{errors.studentCode}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="field-name"
                className="block text-xs font-medium text-slate-700"
              >
                Student Name
              </label>
              <input
                id="field-name"
                type="text"
                value={form.name}
                onChange={(e) => updateField('name', e.target.value)}
                aria-invalid={Boolean(errors.name)}
                placeholder="Full name"
                className={cn(
                  'mt-1 h-10 w-full rounded-lg border px-3 text-sm text-slate-900 focus:outline-none',
                  errors.name
                    ? 'border-rose-500 bg-rose-50/40 focus:border-rose-600'
                    : 'border-slate-200 bg-slate-50 focus:border-blue-600 focus:bg-white'
                )}
              />
              {errors.name && (
                <p className="mt-1 text-xs text-rose-600">{errors.name}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="field-email"
                className="block text-xs font-medium text-slate-700"
              >
                Email Address
              </label>
              <input
                id="field-email"
                type="email"
                value={form.email}
                onChange={(e) => updateField('email', e.target.value)}
                aria-invalid={Boolean(errors.email)}
                placeholder="student@edupredict.edu"
                className={cn(
                  'mt-1 h-10 w-full rounded-lg border px-3 text-sm text-slate-900 focus:outline-none',
                  errors.email
                    ? 'border-rose-500 bg-rose-50/40 focus:border-rose-600'
                    : 'border-slate-200 bg-slate-50 focus:border-blue-600 focus:bg-white'
                )}
              />
              {errors.email && (
                <p className="mt-1 text-xs text-rose-600">{errors.email}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="field-department"
                className="block text-xs font-medium text-slate-700"
              >
                Department
              </label>
              <select
                id="field-department"
                value={form.department}
                onChange={(e) => updateField('department', e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
              >
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="field-semester"
                className="block text-xs font-medium text-slate-700"
              >
                Semester
              </label>
              <select
                id="field-semester"
                value={form.semester}
                onChange={(e) => updateField('semester', e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
              >
                {SEMESTERS.map((sem) => (
                  <option key={sem} value={sem}>
                    {sem}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="field-advisor"
                className="block text-xs font-medium text-slate-700"
              >
                Faculty Advisor
              </label>
              <input
                id="field-advisor"
                type="text"
                value={form.advisor}
                onChange={(e) => updateField('advisor', e.target.value)}
                aria-invalid={Boolean(errors.advisor)}
                className={cn(
                  'mt-1 h-10 w-full rounded-lg border px-3 text-sm text-slate-900 focus:outline-none',
                  errors.advisor
                    ? 'border-rose-500 bg-rose-50/40 focus:border-rose-600'
                    : 'border-slate-200 bg-slate-50 focus:border-blue-600 focus:bg-white'
                )}
              />
              {errors.advisor && (
                <p className="mt-1 text-xs text-rose-600">{errors.advisor}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="field-risk-level"
                className="block text-xs font-medium text-slate-700"
              >
                Risk Status (Demo Classification)
              </label>
              <select
                id="field-risk-level"
                value={form.riskLevel}
                onChange={(e) => updateField('riskLevel', e.target.value as RiskLevel)}
                className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
              >
                <option value="Low">Low Risk</option>
                <option value="Medium">Medium Risk</option>
                <option value="High">High Risk</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="field-attendance"
                className="block text-xs font-medium text-slate-700"
              >
                Attendance Percentage (%)
              </label>
              <input
                id="field-attendance"
                type="number"
                step="0.1"
                min={0}
                max={100}
                value={form.attendance}
                onChange={(e) => updateField('attendance', e.target.value)}
                aria-invalid={Boolean(errors.attendance)}
                className={cn(
                  'mt-1 h-10 w-full rounded-lg border px-3 font-mono text-sm text-slate-900 tabular-nums focus:outline-none',
                  errors.attendance
                    ? 'border-rose-500 bg-rose-50/40 focus:border-rose-600'
                    : 'border-slate-200 bg-slate-50 focus:border-blue-600 focus:bg-white'
                )}
              />
              {errors.attendance && (
                <p className="mt-1 text-xs text-rose-600">{errors.attendance}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="field-internal-marks"
                className="block text-xs font-medium text-slate-700"
              >
                Internal Marks (%)
              </label>
              <input
                id="field-internal-marks"
                type="number"
                step="0.1"
                min={0}
                max={100}
                value={form.internalMarks}
                onChange={(e) => updateField('internalMarks', e.target.value)}
                aria-invalid={Boolean(errors.internalMarks)}
                className={cn(
                  'mt-1 h-10 w-full rounded-lg border px-3 font-mono text-sm text-slate-900 tabular-nums focus:outline-none',
                  errors.internalMarks
                    ? 'border-rose-500 bg-rose-50/40 focus:border-rose-600'
                    : 'border-slate-200 bg-slate-50 focus:border-blue-600 focus:bg-white'
                )}
              />
              {errors.internalMarks && (
                <p className="mt-1 text-xs text-rose-600">{errors.internalMarks}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="field-assignments"
                className="block text-xs font-medium text-slate-700"
              >
                Assignment Completion (%)
              </label>
              <input
                id="field-assignments"
                type="number"
                min={0}
                max={100}
                value={form.assignmentCompletion}
                onChange={(e) => updateField('assignmentCompletion', e.target.value)}
                aria-invalid={Boolean(errors.assignmentCompletion)}
                className={cn(
                  'mt-1 h-10 w-full rounded-lg border px-3 font-mono text-sm text-slate-900 tabular-nums focus:outline-none',
                  errors.assignmentCompletion
                    ? 'border-rose-500 bg-rose-50/40 focus:border-rose-600'
                    : 'border-slate-200 bg-slate-50 focus:border-blue-600 focus:bg-white'
                )}
              />
              {errors.assignmentCompletion && (
                <p className="mt-1 text-xs text-rose-600">
                  {errors.assignmentCompletion}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="field-study-hours"
                className="block text-xs font-medium text-slate-700"
              >
                Study Hours (hrs/week)
              </label>
              <input
                id="field-study-hours"
                type="number"
                step="0.5"
                min={0}
                max={80}
                value={form.studyHours}
                onChange={(e) => updateField('studyHours', e.target.value)}
                aria-invalid={Boolean(errors.studyHours)}
                className={cn(
                  'mt-1 h-10 w-full rounded-lg border px-3 font-mono text-sm text-slate-900 tabular-nums focus:outline-none',
                  errors.studyHours
                    ? 'border-rose-500 bg-rose-50/40 focus:border-rose-600'
                    : 'border-slate-200 bg-slate-50 focus:border-blue-600 focus:bg-white'
                )}
              />
              {errors.studyHours && (
                <p className="mt-1 text-xs text-rose-600">{errors.studyHours}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="field-prev-score"
                className="block text-xs font-medium text-slate-700"
              >
                Previous Academic Score (%)
              </label>
              <input
                id="field-prev-score"
                type="number"
                step="0.1"
                min={0}
                max={100}
                value={form.previousAcademicScore}
                onChange={(e) => updateField('previousAcademicScore', e.target.value)}
                aria-invalid={Boolean(errors.previousAcademicScore)}
                className={cn(
                  'mt-1 h-10 w-full rounded-lg border px-3 font-mono text-sm text-slate-900 tabular-nums focus:outline-none',
                  errors.previousAcademicScore
                    ? 'border-rose-500 bg-rose-50/40 focus:border-rose-600'
                    : 'border-slate-200 bg-slate-50 focus:border-blue-600 focus:bg-white'
                )}
              />
              {errors.previousAcademicScore && (
                <p className="mt-1 text-xs text-rose-600">
                  {errors.previousAcademicScore}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="field-note"
                className="block text-xs font-medium text-slate-700"
              >
                Academic Note / Factor
              </label>
              <input
                id="field-note"
                type="text"
                value={form.primaryFactor}
                onChange={(e) => updateField('primaryFactor', e.target.value)}
                placeholder="e.g., Consistent coursework progress"
                className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition-colors"
            >
              {mode === 'add' ? 'Add Student' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
