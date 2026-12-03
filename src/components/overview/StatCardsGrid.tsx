import {
  AlertTriangle,
  BookOpenCheck,
  CalendarCheck,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react';
import type { ComponentType } from 'react';
import type { OverviewMetric } from '../../types/dashboard';
import { cn } from '../../utils/cn';

const ICON_MAP: Record<string, ComponentType<{ className?: string }>> = {
  'total-students': Users,
  'low-risk': ShieldCheck,
  'medium-risk': AlertTriangle,
  'high-risk': ShieldAlert,
  'avg-attendance': CalendarCheck,
  'avg-marks': BookOpenCheck,
};

const ICON_TONE_MAP: Record<OverviewMetric['tone'], string> = {
  blue: 'bg-blue-50 text-blue-700',
  emerald: 'bg-emerald-50 text-emerald-700',
  amber: 'bg-amber-50 text-amber-700',
  rose: 'bg-rose-50 text-rose-700',
  slate: 'bg-slate-100 text-slate-700',
};

interface StatCardsGridProps {
  metrics: OverviewMetric[];
}

export function StatCardsGrid({ metrics }: StatCardsGridProps) {
  return (
    <section aria-label="Key academic statistics">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {metrics.map((metric) => {
          const Icon = ICON_MAP[metric.id] ?? Users;
          const iconTone = ICON_TONE_MAP[metric.tone];

          return (
            <article
              key={metric.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {metric.label}
                  </p>
                  <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
                    {metric.value}
                  </p>
                </div>

                <span
                  className={cn(
                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg',
                    iconTone
                  )}
                  aria-hidden="true"
                >
                  <Icon className="h-5 w-5" />
                </span>
              </div>

              <p className="mt-4 border-t border-slate-100 pt-3 text-xs font-medium text-slate-500">
                {metric.changeLabel}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
