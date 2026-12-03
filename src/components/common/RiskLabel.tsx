import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import type { RiskLevel } from '../../types/dashboard';
import { cn } from '../../utils/cn';

interface RiskLabelProps {
  level: RiskLevel | string;
  score?: number;
  className?: string;
}

const RISK_STYLES: Record<
  RiskLevel,
  {
    textClass: string;
    icon: typeof CheckCircle2;
    label: string;
  }
> = {
  Low: {
    textClass: 'text-emerald-700',
    icon: CheckCircle2,
    label: 'Low Risk',
  },
  Medium: {
    textClass: 'text-amber-700',
    icon: AlertTriangle,
    label: 'Medium Risk',
  },
  High: {
    textClass: 'text-rose-700',
    icon: ShieldAlert,
    label: 'High Risk',
  },
};

export function RiskLabel({ level, score, className }: RiskLabelProps) {
  const rawLevelStr = String(level ?? 'Low');
  const normalizedLevel = (rawLevelStr.charAt(0).toUpperCase() +
    rawLevelStr.slice(1).toLowerCase()) as RiskLevel;
  const config = RISK_STYLES[normalizedLevel] ?? RISK_STYLES.Low;
  const Icon = config.icon;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0',
        config.textClass,
        className
      )}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{config.label}</span>
      {typeof score === 'number' && (
        <span className="font-mono font-medium tabular-nums text-slate-500">
          ({score})
        </span>
      )}
    </span>
  );
}
