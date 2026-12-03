import { AlertTriangle, X } from 'lucide-react';
import type { StudentRecord } from '../../types/dashboard';

interface DeleteStudentModalProps {
  student: StudentRecord | null;
  onCancel: () => void;
  onConfirm: (student: StudentRecord) => void;
}

export function DeleteStudentModal({
  student,
  onCancel,
  onConfirm,
}: DeleteStudentModalProps) {
  if (!student) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-700"
              aria-hidden="true"
            >
              <AlertTriangle className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="delete-modal-title"
                className="text-base font-semibold text-slate-900"
              >
                Delete Student Record
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Are you sure you want to remove{' '}
                <strong className="font-semibold text-slate-900">
                  {student.name}
                </strong>{' '}
                (<span className="font-mono text-xs">{student.studentCode}</span>)
                from the demo roster?
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="Close confirmation dialog"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(student)}
            className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 transition-colors"
          >
            Delete Student
          </button>
        </div>
      </div>
    </div>
  );
}
