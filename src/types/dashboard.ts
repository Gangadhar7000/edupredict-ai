export type NavSectionId =
  | 'overview'
  | 'students'
  | 'risk-prediction'
  | 'ai-recommendations'
  | 'analytics-reports'
  | 'settings';

export type RiskLevel = 'Low' | 'Medium' | 'High';

export interface OverviewMetric {
  id: string;
  label: string;
  value: string;
  changeLabel: string;
  trendDirection: 'up' | 'down' | 'neutral';
  tone: 'blue' | 'emerald' | 'amber' | 'rose' | 'slate';
}

export interface PerformanceTrendPoint {
  period: string;
  avgMarks: number;
  avgAttendance: number;
  targetBenchmark: number;
}

export interface RiskDistributionPoint {
  level: RiskLevel;
  count: number;
  percentage: number;
  color: string;
}

export interface AttendanceHistoryPoint {
  period: string;
  percentage: number;
}

export interface InternalMarkItem {
  assessment: string;
  score: number;
  maxScore: number;
}

export interface PreviousTermRecord {
  term: string;
  score: number;
  credits: number;
}

export interface StudentRecord {
  id: string;
  studentCode: string;
  name: string;
  email: string;
  department: string;
  semester: string;
  enrollmentYear: number;
  advisor: string;
  attendance: number;
  internalMarks: number;
  assignmentCompletion: number;
  studyHours: number;
  previousAcademicScore: number;
  riskScore: number;
  riskLevel: RiskLevel;
  primaryFactor: string;
  flaggedDate: string;
  attendanceHistory: AttendanceHistoryPoint[];
  internalMarksBreakdown: InternalMarkItem[];
  previousTerms: PreviousTermRecord[];
}

export interface StudentFormValues {
  studentCode: string;
  name: string;
  email: string;
  department: string;
  semester: string;
  advisor: string;
  attendance: number;
  internalMarks: number;
  assignmentCompletion: number;
  studyHours: number;
  previousAcademicScore: number;
  riskLevel: RiskLevel;
  primaryFactor: string;
}

export interface RecommendationItem {
  id: string;
  studentCode: string;
  studentName: string;
  department: string;
  riskLevel: RiskLevel;
  focusArea: string;
  suggestedAction: string;
  expectedImpact: string;
  priority: 'Immediate' | 'This Week' | 'Scheduled';
  status: 'Pending Review' | 'Assigned' | 'Completed';
}

export interface DepartmentComparisonPoint {
  department: string;
  avgMarks: number;
  attendance: number;
  highRiskCount: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  unread: boolean;
}
