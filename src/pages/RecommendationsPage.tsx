import { CheckCircle2, Clock } from 'lucide-react';
import { useState } from 'react';
import { RiskLabel } from '../components/common/RiskLabel';
import { DEMO_RECOMMENDATIONS } from '../data/demoData';
import type { RecommendationItem } from '../types/dashboard';
import { cn } from '../utils/cn';

type StatusFilter = 'All' | RecommendationItem['status'];

export function RecommendationsPage() {
  const [items, setItems] = useState<RecommendationItem[]>(DEMO_RECOMMENDATIONS);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');

  const handleStatusUpdate = (
    id: string,
    nextStatus: RecommendationItem['status']
  ) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: nextStatus } : item
      )
    );
  };

  const filteredItems = items.filter(
    (item) => statusFilter === 'All' || item.status === statusFilter
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            AI Recommendations
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Sample intervention plans and faculty support suggestions · Static demo data.
          </p>
        </div>

        <div
          role="group"
          aria-label="Filter recommendations by status"
          className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 self-start"
        >
          {(['All', 'Pending Review', 'Assigned', 'Completed'] as const).map(
            (status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={cn(
                  'rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0',
                  statusFilter === status
                    ? 'bg-white text-blue-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                )}
              >
                {status}
              </button>
            )
          )}
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center">
          <p className="text-sm font-medium text-slate-900">
            No recommendations in "{statusFilter}"
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Select another filter tab to inspect sample intervention cards.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filteredItems.map((rec) => (
            <article
              key={rec.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">
                      {rec.studentName}
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      <span className="font-mono">{rec.studentCode}</span>
                      <span aria-hidden="true" className="mx-1.5">·</span>
                      <span>{rec.department}</span>
                      <span aria-hidden="true" className="mx-1.5">·</span>
                      <span>{rec.priority}</span>
                    </p>
                  </div>
                  <RiskLabel level={rec.riskLevel} />
                </div>

                <div className="mt-4 border-t border-slate-100 pt-4">
                  <p className="text-xs font-semibold text-blue-700">
                    {rec.focusArea}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                    {rec.suggestedAction}
                  </p>
                  <p className="mt-2 text-xs text-slate-500">
                    Expected outcome: {rec.expectedImpact}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
                  {rec.status === 'Completed' ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  ) : (
                    <Clock className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
                  )}
                  Status: <strong className="text-slate-900">{rec.status}</strong>
                </span>

                <div className="flex items-center gap-2">
                  {rec.status !== 'Assigned' && rec.status !== 'Completed' && (
                    <button
                      type="button"
                      onClick={() => handleStatusUpdate(rec.id, 'Assigned')}
                      className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-100 transition-colors whitespace-nowrap"
                    >
                      Assign Advisor
                    </button>
                  )}
                  {rec.status !== 'Completed' && (
                    <button
                      type="button"
                      onClick={() => handleStatusUpdate(rec.id, 'Completed')}
                      className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 transition-colors whitespace-nowrap"
                    >
                      Mark Completed
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
