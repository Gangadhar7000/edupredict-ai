import { Router } from 'express';
import type { Request, Response } from 'express';
import { queryAll, queryOne, runInTransaction, runStatement } from '../db.ts';
import { logger } from '../utils/logger.ts';

export const studentsRouter = Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface DBStudentRow extends Record<string, unknown> {
  id: number;
  student_code: string;
  student_name: string;
  email: string;
  department: string;
  semester: string;
  enrollment_year: number;
  advisor: string;
  attendance_percentage: number;
  internal_marks: number;
  assignment_completion: number;
  study_hours: number;
  previous_academic_score: number;
  primary_factor: string;
  created_at: string;
  updated_at: string;
}

interface DBAttendanceRow {
  period: string;
  percentage: number;
}

interface DBAssessmentRow {
  subject: string;
  assessment_name: string;
  marks: number;
  maximum_marks: number;
}

function computeRisk(attendance: number, internalMarks: number): { score: number; level: 'Low' | 'Medium' | 'High' } {
  const score = Math.max(
    10,
    Math.min(95, Math.round(100 - (attendance * 0.45 + internalMarks * 0.55)))
  );
  const level: 'Low' | 'Medium' | 'High' =
    score >= 65 ? 'High' : score >= 40 ? 'Medium' : 'Low';
  return { score, level };
}

function transformStudentRow(row: DBStudentRow) {
  const risk = computeRisk(row.attendance_percentage, row.internal_marks);

  const attendanceHistory: DBAttendanceRow[] = [
    { period: 'Aug', percentage: Math.min(100, Math.max(35, row.attendance_percentage + 5)) },
    { period: 'Sep', percentage: Math.min(100, Math.max(35, row.attendance_percentage + 3)) },
    { period: 'Oct', percentage: Math.min(100, Math.max(35, row.attendance_percentage + 1)) },
    { period: 'Nov', percentage: Math.min(100, Math.max(35, row.attendance_percentage - 1)) },
    { period: 'Dec', percentage: row.attendance_percentage },
  ];

  const internalMarksBreakdown: DBAssessmentRow[] = [
    {
      subject: row.department,
      assessment_name: 'Quiz 1 · Foundations',
      marks: Math.min(100, Math.max(20, row.internal_marks + 4)),
      maximum_marks: 100,
    },
    {
      subject: row.department,
      assessment_name: 'Lab Evaluation I',
      marks: Math.min(100, Math.max(20, row.internal_marks - 2)),
      maximum_marks: 100,
    },
    {
      subject: row.department,
      assessment_name: 'Midterm Examination',
      marks: Math.min(100, Math.max(20, row.internal_marks - 3)),
      maximum_marks: 100,
    },
  ];

  const previousTerms = [
    {
      term: 'Fall 2025',
      score: Math.min(100, Math.max(35, row.previous_academic_score - 2)),
      credits: 20,
    },
    {
      term: 'Spring 2026',
      score: row.previous_academic_score,
      credits: 22,
    },
  ];

  return {
    id: `stu-${row.id}`,
    numericId: row.id,
    studentCode: row.student_code,
    name: row.student_name,
    email: row.email,
    department: row.department,
    semester: row.semester,
    enrollmentYear: row.enrollment_year,
    advisor: row.advisor,
    attendance: row.attendance_percentage,
    internalMarks: row.internal_marks,
    assignmentCompletion: row.assignment_completion,
    studyHours: row.study_hours,
    previousAcademicScore: row.previous_academic_score,
    riskScore: risk.score,
    riskLevel: risk.level,
    primaryFactor: row.primary_factor || 'Academic progress monitored',
    flaggedDate: row.updated_at.split(' ')[0] ?? '2026-12-02',
    attendanceHistory,
    internalMarksBreakdown,
    previousTerms,
  };
}

// GET /api/students
studentsRouter.get('/', (_req: Request, res: Response) => {
  try {
    const rows = queryAll<DBStudentRow>('SELECT * FROM students ORDER BY id DESC');
    const students = rows.map(transformStudentRow);
    res.status(200).json(students);
  } catch (error) {
    logger.error('Failed to fetch students', error);
    res.status(500).json({ error: 'Internal Server Error', message: 'Failed to retrieve student records.' });
  }
});

// GET /api/students/:id
studentsRouter.get('/:id', (req: Request, res: Response) => {
  try {
    const rawId = req.params.id;
    const numericId = rawId.startsWith('stu-') ? Number(rawId.replace('stu-', '')) : Number(rawId);

    if (!Number.isInteger(numericId) || numericId <= 0) {
      res.status(400).json({ error: 'Bad Request', message: 'Invalid student ID format.' });
      return;
    }

    const row = queryOne<DBStudentRow>('SELECT * FROM students WHERE id = ?', [numericId]);
    if (!row) {
      res.status(404).json({ error: 'Not Found', message: `Student with ID ${rawId} not found.` });
      return;
    }

    res.status(200).json(transformStudentRow(row));
  } catch (error) {
    logger.error(`Failed to fetch student ${req.params.id}`, error);
    res.status(500).json({ error: 'Internal Server Error', message: 'Failed to retrieve student record.' });
  }
});

interface StudentPayload {
  studentCode?: string;
  name?: string;
  email?: string;
  department?: string;
  semester?: string;
  advisor?: string;
  attendance?: number;
  internalMarks?: number;
  assignmentCompletion?: number;
  studyHours?: number;
  previousAcademicScore?: number;
  primaryFactor?: string;
}

function validateStudentPayload(body: StudentPayload): { valid: boolean; errors: Record<string, string>; data?: Required<StudentPayload> } {
  const errors: Record<string, string> = {};

  const studentCode = String(body.studentCode ?? '').trim().toUpperCase();
  if (!studentCode || studentCode.length < 3) {
    errors.studentCode = 'Student code is required and must be at least 3 characters.';
  }

  const name = String(body.name ?? '').trim();
  if (!name || name.length < 2) {
    errors.name = 'Student name must be at least 2 characters.';
  }

  const email = String(body.email ?? '').trim().toLowerCase();
  if (!EMAIL_REGEX.test(email)) {
    errors.email = 'A valid email address is required.';
  }

  const department = String(body.department ?? '').trim() || 'Computer Science';
  const semester = String(body.semester ?? '').trim() || 'Sem 4';
  const advisor = String(body.advisor ?? '').trim() || 'Dr. R. Subramanian';

  const parseNumber = (val: unknown, min: number, max: number, label: string): number => {
    const num = Number(val);
    if (!Number.isFinite(num) || num < min || num > max) {
      errors[label] = `${label} must be a number between ${min} and ${max}.`;
      return min;
    }
    return Number(num.toFixed(1));
  };

  const attendance = parseNumber(body.attendance, 0, 100, 'attendance');
  const internalMarks = parseNumber(body.internalMarks, 0, 100, 'internalMarks');
  const assignmentCompletion = Math.round(
    parseNumber(body.assignmentCompletion, 0, 100, 'assignmentCompletion')
  );
  const studyHours = parseNumber(body.studyHours, 0, 80, 'studyHours');
  const previousAcademicScore = parseNumber(
    body.previousAcademicScore,
    0,
    100,
    'previousAcademicScore'
  );

  const primaryFactor = String(body.primaryFactor ?? '').trim() || 'Academic record updated';

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    data: {
      studentCode,
      name,
      email,
      department,
      semester,
      advisor,
      attendance,
      internalMarks,
      assignmentCompletion,
      studyHours,
      previousAcademicScore,
      primaryFactor,
    },
  };
}

// POST /api/students
studentsRouter.post('/', (req: Request, res: Response) => {
  try {
    const validation = validateStudentPayload(req.body as StudentPayload);
    if (!validation.valid || !validation.data) {
      res.status(400).json({ error: 'Validation Error', details: validation.errors });
      return;
    }

    const {
      studentCode,
      name,
      email,
      department,
      semester,
      advisor,
      attendance,
      internalMarks,
      assignmentCompletion,
      studyHours,
      previousAcademicScore,
      primaryFactor,
    } = validation.data;

    // Check duplicate code or email
    const existing = queryOne<{ id: number }>(
      'SELECT id FROM students WHERE student_code = ? OR email = ?',
      [studentCode, email]
    );

    if (existing) {
      res.status(409).json({
        error: 'Conflict',
        message: 'A student with this Student Code or Email already exists.',
      });
      return;
    }

    const result = runInTransaction((_db) => {
      const insert = runStatement(
        `
        INSERT INTO students (
          student_code,
          student_name,
          email,
          department,
          semester,
          enrollment_year,
          advisor,
          attendance_percentage,
          internal_marks,
          assignment_completion,
          study_hours,
          previous_academic_score,
          primary_factor,
          created_at,
          updated_at
        ) VALUES (?, ?, ?, ?, ?, 2026, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
        `,
        [
          studentCode,
          name,
          email,
          department,
          semester,
          advisor,
          attendance,
          internalMarks,
          assignmentCompletion,
          studyHours,
          previousAcademicScore,
          primaryFactor,
        ],
        { persist: false }
      );

      const newId = insert.lastInsertRowid;
      const row = queryOne<DBStudentRow>('SELECT * FROM students WHERE id = ?', [newId]);
      if (!row) {
        throw new Error('Failed to retrieve newly created student.');
      }
      return transformStudentRow(row);
    });

    res.status(201).json(result);
  } catch (error) {
    logger.error('Failed to create student', error);
    res.status(500).json({ error: 'Internal Server Error', message: 'Failed to create student record.' });
  }
});

// PUT /api/students/:id
studentsRouter.put('/:id', (req: Request, res: Response) => {
  try {
    const rawId = req.params.id;
    const numericId = rawId.startsWith('stu-') ? Number(rawId.replace('stu-', '')) : Number(rawId);

    if (!Number.isInteger(numericId) || numericId <= 0) {
      res.status(400).json({ error: 'Bad Request', message: 'Invalid student ID format.' });
      return;
    }

    const existing = queryOne<DBStudentRow>('SELECT * FROM students WHERE id = ?', [numericId]);
    if (!existing) {
      res.status(404).json({ error: 'Not Found', message: `Student with ID ${rawId} not found.` });
      return;
    }

    const validation = validateStudentPayload(req.body as StudentPayload);
    if (!validation.valid || !validation.data) {
      res.status(400).json({ error: 'Validation Error', details: validation.errors });
      return;
    }

    const {
      studentCode,
      name,
      email,
      department,
      semester,
      advisor,
      attendance,
      internalMarks,
      assignmentCompletion,
      studyHours,
      previousAcademicScore,
      primaryFactor,
    } = validation.data;

    // Check duplicate code or email excluding current student
    const duplicate = queryOne<{ id: number }>(
      'SELECT id FROM students WHERE (student_code = ? OR email = ?) AND id != ?',
      [studentCode, email, numericId]
    );

    if (duplicate) {
      res.status(409).json({
        error: 'Conflict',
        message: 'Another student is already registered with this Student Code or Email.',
      });
      return;
    }

    const updated = runInTransaction((_db) => {
      runStatement(
        `
        UPDATE students SET
          student_code = ?,
          student_name = ?,
          email = ?,
          department = ?,
          semester = ?,
          advisor = ?,
          attendance_percentage = ?,
          internal_marks = ?,
          assignment_completion = ?,
          study_hours = ?,
          previous_academic_score = ?,
          primary_factor = ?,
          updated_at = datetime('now')
        WHERE id = ?
        `,
        [
          studentCode,
          name,
          email,
          department,
          semester,
          advisor,
          attendance,
          internalMarks,
          assignmentCompletion,
          studyHours,
          previousAcademicScore,
          primaryFactor,
          numericId,
        ],
        { persist: false }
      );

      const row = queryOne<DBStudentRow>('SELECT * FROM students WHERE id = ?', [numericId]);
      if (!row) {
        throw new Error('Failed to retrieve updated student record.');
      }
      return transformStudentRow(row);
    });

    res.status(200).json(updated);
  } catch (error) {
    logger.error(`Failed to update student ${req.params.id}`, error);
    res.status(500).json({ error: 'Internal Server Error', message: 'Failed to update student record.' });
  }
});

// DELETE /api/students/:id
studentsRouter.delete('/:id', (req: Request, res: Response) => {
  try {
    const rawId = req.params.id;
    const numericId = rawId.startsWith('stu-') ? Number(rawId.replace('stu-', '')) : Number(rawId);

    if (!Number.isInteger(numericId) || numericId <= 0) {
      res.status(400).json({ error: 'Bad Request', message: 'Invalid student ID format.' });
      return;
    }

    const existing = queryOne<DBStudentRow>('SELECT * FROM students WHERE id = ?', [numericId]);
    if (!existing) {
      res.status(404).json({ error: 'Not Found', message: `Student with ID ${rawId} not found.` });
      return;
    }

    runInTransaction((_db) => {
      runStatement('DELETE FROM students WHERE id = ?', [numericId], { persist: false });
    });

    res.status(200).json({
      success: true,
      message: `Student ${rawId} successfully deleted.`,
    });
  } catch (error) {
    logger.error(`Failed to delete student ${req.params.id}`, error);
    res.status(500).json({ error: 'Internal Server Error', message: 'Failed to delete student record.' });
  }
});
