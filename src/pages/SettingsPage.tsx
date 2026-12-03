import { Check } from 'lucide-react';
import { useState } from 'react';
import { cn } from '../utils/cn';

export function SettingsPage() {
  const [institutionName, setInstitutionName] = useState(
    'Northbridge Institute of Technology'
  );
  const [attendanceThreshold, setAttendanceThreshold] = useState(75);
  const [marksThreshold, setMarksThreshold] = useState(60);
  const [weeklyDigest, setWeeklyDigest] = useState(true);
  const [highRiskAlerts, setHighRiskAlerts] = useState(true);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Configure UI preferences and early warning display thresholds (demo state only).
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-200"
      >
        <div className="p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900">
            Academic Profile
          </h2>
          <div>
            <label
              htmlFor="institution-name"
              className="block text-xs font-medium text-slate-700"
            >
              Institution Name
            </label>
            <input
              id="institution-name"
              type="text"
              value={institutionName}
              onChange={(e) => setInstitutionName(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900">
            Early Warning Alert Thresholds
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="min-attendance"
                className="block text-xs font-medium text-slate-700"
              >
                Minimum Attendance Alert (%)
              </label>
              <input
                id="min-attendance"
                type="number"
                min={40}
                max={95}
                value={attendanceThreshold}
                onChange={(e) => setAttendanceThreshold(Number(e.target.value))}
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="min-marks"
                className="block text-xs font-medium text-slate-700"
              >
                Internal Marks Warning Floor (%)
              </label>
              <input
                id="min-marks"
                type="number"
                min={30}
                max={90}
                value={marksThreshold}
                onChange={(e) => setMarksThreshold(Number(e.target.value))}
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900">
            Notification Preferences
          </h2>

          <label className="flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <span className="block text-sm font-medium text-slate-800">
                High-risk student alerts
              </span>
              <span className="block text-xs text-slate-500">
                Highlight newly flagged students in the dashboard header bell.
              </span>
            </div>
            <input
              type="checkbox"
              checked={highRiskAlerts}
              onChange={(e) => setHighRiskAlerts(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-blue-600 accent-blue-600"
            />
          </label>

          <label className="flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <span className="block text-sm font-medium text-slate-800">
                Weekly cohort digest
              </span>
              <span className="block text-xs text-slate-500">
                Summarize weekly attendance and internal marks trends.
              </span>
            </div>
            <input
              type="checkbox"
              checked={weeklyDigest}
              onChange={(e) => setWeeklyDigest(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-blue-600 accent-blue-600"
            />
          </label>
        </div>

        <div className="flex items-center justify-between gap-4 px-6 py-4 bg-slate-50/70 rounded-b-xl">
          <span
            className={cn(
              'inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 transition-opacity',
              savedNotice ? 'opacity-100' : 'opacity-0'
            )}
            aria-live="polite"
          >
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            Preferences updated in demo session
          </span>

          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
          >
            Save Preferences
          </button>
        </div>
      </form>
    </div>
  );
}
