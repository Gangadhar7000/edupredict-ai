export interface RiskEngineInput {
  attendancePercentage: number;
  internalMarks: number;
  assignmentCompletion: number;
  studyHours: number;
  previousAcademicScore: number;
}

export interface RiskAssessmentResult {
  riskScore: number;
  riskCategory: 'Low' | 'Medium' | 'High';
  contributingFactors: string[];
  assessmentMethod: string;
}

export const RISK_ENGINE_CONFIG = {
  methodName: 'Rule-Based Demo Engine',
  thresholds: {
    attendance: 75.0,
    internalMarks: 40.0,
    assignmentCompletion: 60.0,
    dailyStudyHours: 2.0,
    previousAcademicScore: 50.0,
  },
  weights: {
    attendance: 0.30,
    internalMarks: 0.35,
    assignmentCompletion: 0.15,
    studyHours: 0.10,
    previousAcademicScore: 0.10,
  },
  categories: {
    lowMax: 29,
    mediumMax: 59,
  },
} as const;

export function normalizeAndValidateInput(input: Partial<RiskEngineInput>): RiskEngineInput {
  const clamp = (val: unknown, min: number, max: number, defaultVal: number): number => {
    const num = Number(val);
    if (!Number.isFinite(num)) return defaultVal;
    return Math.max(min, Math.min(max, num));
  };

  return {
    attendancePercentage: clamp(input.attendancePercentage, 0, 100, 85),
    internalMarks: clamp(input.internalMarks, 0, 100, 75),
    assignmentCompletion: clamp(input.assignmentCompletion, 0, 100, 80),
    studyHours: clamp(input.studyHours, 0, 80, 14),
    previousAcademicScore: clamp(input.previousAcademicScore, 0, 100, 75),
  };
}

export function evaluateStudentRisk(rawInput: Partial<RiskEngineInput>): RiskAssessmentResult {
  const input = normalizeAndValidateInput(rawInput);
  const { thresholds, weights, categories, methodName } = RISK_ENGINE_CONFIG;

  const contributingFactors: string[] = [];
  let riskPoints = 0;

  if (input.attendancePercentage < thresholds.attendance) {
    const deficit = thresholds.attendance - input.attendancePercentage;
    riskPoints += deficit * weights.attendance * 2.2;
    contributingFactors.push(
      `Attendance deficit (${input.attendancePercentage.toFixed(1)}% < ${thresholds.attendance}%)`
    );
  }

  if (input.internalMarks < thresholds.internalMarks) {
    const deficit = thresholds.internalMarks - input.internalMarks;
    riskPoints += deficit * weights.internalMarks * 2.5;
    contributingFactors.push(
      `Internal marks below benchmark (${input.internalMarks.toFixed(1)}% < ${thresholds.internalMarks}%)`
    );
  }

  if (input.assignmentCompletion < thresholds.assignmentCompletion) {
    const deficit = thresholds.assignmentCompletion - input.assignmentCompletion;
    riskPoints += deficit * weights.assignmentCompletion * 2.0;
    contributingFactors.push(
      `Assignment completion rate low (${input.assignmentCompletion}% < ${thresholds.assignmentCompletion}%)`
    );
  }

  const estimatedDailyStudy = input.studyHours / 7;
  if (estimatedDailyStudy < thresholds.dailyStudyHours) {
    const deficit = thresholds.dailyStudyHours - estimatedDailyStudy;
    riskPoints += deficit * weights.studyHours * 25;
    contributingFactors.push(
      `Low daily study hours (${estimatedDailyStudy.toFixed(1)}h/day < ${thresholds.dailyStudyHours}h/day)`
    );
  }

  if (input.previousAcademicScore < thresholds.previousAcademicScore) {
    const deficit = thresholds.previousAcademicScore - input.previousAcademicScore;
    riskPoints += deficit * weights.previousAcademicScore * 1.8;
    contributingFactors.push(
      `Previous academic score baseline low (${input.previousAcademicScore.toFixed(1)}% < ${thresholds.previousAcademicScore}%)`
    );
  }

  const basePerformanceRisk = 100 - (input.attendancePercentage * 0.35 + input.internalMarks * 0.45 + input.assignmentCompletion * 0.20);
  const combinedRiskScore = Math.max(
    0,
    Math.min(100, Math.round(basePerformanceRisk * 0.40 + riskPoints * 0.60))
  );

  let riskCategory: 'Low' | 'Medium' | 'High';
  if (combinedRiskScore <= categories.lowMax) {
    riskCategory = 'Low';
  } else if (combinedRiskScore <= categories.mediumMax) {
    riskCategory = 'Medium';
  } else {
    riskCategory = 'High';
  }

  if (contributingFactors.length === 0) {
    contributingFactors.push('Academic indicators meeting all target benchmarks');
  }

  return {
    riskScore: combinedRiskScore,
    riskCategory,
    contributingFactors,
    assessmentMethod: methodName,
  };
}
