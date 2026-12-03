import { Router } from 'express';
import type { Request, Response } from 'express';
import { queryAll, queryOne, runInTransaction, runStatement } from '../db.ts';
import { evaluateStudentRisk } from '../services/riskEngine.ts';
import { logger } from '../utils/logger.ts';

export const riskRouter = Router();

interface DBStudentRow extends Record<string, unknown> {
  id: number;
  attendance_percentage: number;
  internal_marks: number;
  assignment_completion: number;
  study_hours: number;
  previous_academic_score: number;
}

interface DBRiskAssessmentRow extends Record<string, unknown> {
  id: number;
  student_id: number;
  risk_score: number;
  risk_category: 'Low' | 'Medium' | 'High';
  assessment_date: string;
  assessment_method: string;
}

function parseStudentId(rawId: string): number | null {
  const numericId = rawId.startsWith('stu-') ? Number(rawId.replace('stu-', '')) : Number(rawId);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return null;
  }
  return numericId;
}

// POST /api/risk/assess/:studentId
riskRouter.post('/assess/:studentId', (req: Request, res: Response) => {
  try {
    const numericId = parseStudentId(req.params.studentId);
    if (!numericId) {
      res.status(400).json({ error: 'Bad Request', message: 'Invalid student ID format.' });
      return;
    }

    const student = queryOne<DBStudentRow>('SELECT * FROM students WHERE id = ?', [numericId]);
    if (!student) {
      res.status(404).json({ error: 'Not Found', message: `Student with ID ${req.params.studentId} not found.` });
      return;
    }

    const assessment = evaluateStudentRisk({
      attendancePercentage: student.attendance_percentage,
      internalMarks: student.internal_marks,
      assignmentCompletion: student.assignment_completion,
      studyHours: student.study_hours,
      previousAcademicScore: student.previous_academic_score,
    });

    const assessmentDate = new Date().toISOString().replace('T', ' ').substring(0, 19);

    const assessmentId = runInTransaction(() => {
      const stmtResult = runStatement(
        `
        INSERT INTO risk_assessments (student_id, risk_score, risk_category, assessment_date, assessment_method)
        VALUES (?, ?, ?, ?, ?)
        `,
        [
          numericId,
          assessment.riskScore,
          assessment.riskCategory,
          assessmentDate,
          assessment.assessmentMethod,
        ],
        { persist: false }
      );
      return stmtResult.lastInsertRowid;
    });

    res.status(201).json({
      assessmentId,
      studentId: `stu-${numericId}`,
      riskScore: assessment.riskScore,
      riskCategory: assessment.riskCategory,
      contributingFactors: assessment.contributingFactors,
      assessmentDate,
      assessmentMethod: assessment.assessmentMethod,
    });
  } catch (error) {
    logger.error(`Failed to assess risk for student ${req.params.studentId}`, error);
    res.status(500).json({ error: 'Internal Server Error', message: 'Failed to compute and save risk assessment.' });
  }
});

// GET /api/risk/student/:studentId
riskRouter.get('/student/:studentId', (req: Request, res: Response) => {
  try {
    const numericId = parseStudentId(req.params.studentId);
    if (!numericId) {
      res.status(400).json({ error: 'Bad Request', message: 'Invalid student ID format.' });
      return;
    }

    const student = queryOne<{ id: number }>('SELECT id FROM students WHERE id = ?', [numericId]);
    if (!student) {
      res.status(404).json({ error: 'Not Found', message: `Student with ID ${req.params.studentId} not found.` });
      return;
    }

    const rawAssessments = queryAll<DBRiskAssessmentRow>(
      'SELECT * FROM risk_assessments WHERE student_id = ? ORDER BY id DESC',
      [numericId]
    );

    const history = rawAssessments.map((a) => ({
      assessmentId: a.id,
      studentId: `stu-${numericId}`,
      riskScore: a.risk_score,
      riskCategory: a.risk_category,
      assessmentDate: a.assessment_date,
      assessmentMethod: a.assessment_method,
      contributingFactors: [],
    }));

    res.status(200).json({
      studentId: `stu-${numericId}`,
      latest: history[0] ?? null,
      history,
    });
  } catch (error) {
    logger.error(`Failed to fetch risk assessments for student ${req.params.studentId}`, error);
    res.status(500).json({ error: 'Internal Server Error', message: 'Failed to retrieve student risk assessments.' });
  }
});

// POST /api/risk/assess-all
riskRouter.post('/assess-all', (_req: Request, res: Response) => {
  try {
    const students = queryAll<DBStudentRow>('SELECT * FROM students');
    const assessmentDate = new Date().toISOString().replace('T', ' ').substring(0, 19);
    let assessedCount = 0;

    runInTransaction(() => {
      for (const student of students) {
        const assessment = evaluateStudentRisk({
          attendancePercentage: student.attendance_percentage,
          internalMarks: student.internal_marks,
          assignmentCompletion: student.assignment_completion,
          studyHours: student.study_hours,
          previousAcademicScore: student.previous_academic_score,
        });

        runStatement(
          `
          INSERT INTO risk_assessments (student_id, risk_score, risk_category, assessment_date, assessment_method)
          VALUES (?, ?, ?, ?, ?)
          `,
          [
            student.id,
            assessment.riskScore,
            assessment.riskCategory,
            assessmentDate,
            assessment.assessmentMethod,
          ],
          { persist: false }
        );
        assessedCount++;
      }
    });

    res.status(200).json({
      success: true,
      assessedCount,
      assessmentDate,
      message: `Successfully assessed risk for ${assessedCount} students using Rule-Based Demo Engine.`,
    });
  } catch (error) {
    logger.error('Failed to assess all students', error);
    res.status(500).json({ error: 'Internal Server Error', message: 'Failed to batch assess student risks.' });
  }
});
