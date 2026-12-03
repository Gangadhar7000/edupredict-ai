import { pathToFileURL } from 'node:url';
import {
  getDb,
  initDatabase,
  queryOne,
  runInTransaction,
  saveDatabase,
} from './db.ts';
import { logger } from './utils/logger.ts';

type RiskCategory = 'Low' | 'Medium' | 'High';

interface DemoStudentSeed {
  studentCode: string;
  studentName: string;
  email: string;
  department: string;
  semester: string;
  enrollmentYear: number;
  advisor: string;
  attendancePercentage: number;
  internalMarks: number;
  assignmentCompletion: number;
  studyHours: number;
  previousAcademicScore: number;
  riskScore: number;
  riskCategory: RiskCategory;
  primaryFactor: string;
  assessmentDate: string;
}

const DEMO_STUDENT_SEEDS: DemoStudentSeed[] = [
  {
    studentCode: 'EDU-2026-014',
    studentName: 'Aarav Kulkarni',
    email: 'aarav.kulkarni@edupredict.edu',
    department: 'Computer Science',
    semester: 'Sem 4',
    enrollmentYear: 2024,
    advisor: 'Dr. R. Subramanian',
    attendancePercentage: 61.5,
    internalMarks: 48.0,
    assignmentCompletion: 54,
    studyHours: 7.5,
    previousAcademicScore: 63.4,
    riskScore: 86,
    riskCategory: 'High',
    primaryFactor: 'Attendance below 65% threshold',
    assessmentDate: '2026-12-01',
  },
  {
    studentCode: 'EDU-2026-039',
    studentName: 'Maya Lin',
    email: 'maya.lin@edupredict.edu',
    department: 'Data Engineering',
    semester: 'Sem 2',
    enrollmentYear: 2025,
    advisor: 'Prof. S. Takahashi',
    attendancePercentage: 68.0,
    internalMarks: 52.5,
    assignmentCompletion: 60,
    studyHours: 9.0,
    previousAcademicScore: 67.8,
    riskScore: 79,
    riskCategory: 'High',
    primaryFactor: 'Declining quiz scores in Calculus II',
    assessmentDate: '2026-12-01',
  },
  {
    studentCode: 'EDU-2026-072',
    studentName: 'Daniel Okafor',
    email: 'daniel.okafor@edupredict.edu',
    department: 'Electrical Eng.',
    semester: 'Sem 6',
    enrollmentYear: 2023,
    advisor: 'Dr. M. Al-Mansoor',
    attendancePercentage: 74.5,
    internalMarks: 61.0,
    assignmentCompletion: 72,
    studyHours: 11.5,
    previousAcademicScore: 70.2,
    riskScore: 58,
    riskCategory: 'Medium',
    primaryFactor: 'Missed two consecutive lab submissions',
    assessmentDate: '2026-11-29',
  },
  {
    studentCode: 'EDU-2026-108',
    studentName: 'Sofia Alvarez',
    email: 'sofia.alvarez@edupredict.edu',
    department: 'Computer Science',
    semester: 'Sem 4',
    enrollmentYear: 2024,
    advisor: 'Dr. R. Subramanian',
    attendancePercentage: 64.0,
    internalMarks: 55.0,
    assignmentCompletion: 65,
    studyHours: 8.5,
    previousAcademicScore: 69.5,
    riskScore: 76,
    riskCategory: 'High',
    primaryFactor: 'Midterm score dropped 18% from baseline',
    assessmentDate: '2026-11-28',
  },
  {
    studentCode: 'EDU-2026-143',
    studentName: 'Liam Gallagher',
    email: 'liam.gallagher@edupredict.edu',
    department: 'Information Tech.',
    semester: 'Sem 2',
    enrollmentYear: 2025,
    advisor: 'Prof. K. Mercer',
    attendancePercentage: 78.0,
    internalMarks: 64.5,
    assignmentCompletion: 78,
    studyHours: 12.0,
    previousAcademicScore: 71.0,
    riskScore: 49,
    riskCategory: 'Medium',
    primaryFactor: 'Irregular evening lab attendance',
    assessmentDate: '2026-11-27',
  },
  {
    studentCode: 'EDU-2026-187',
    studentName: 'Priya Nair',
    email: 'priya.nair@edupredict.edu',
    department: 'Data Engineering',
    semester: 'Sem 4',
    enrollmentYear: 2024,
    advisor: 'Prof. S. Takahashi',
    attendancePercentage: 94.0,
    internalMarks: 88.5,
    assignmentCompletion: 96,
    studyHours: 21.0,
    previousAcademicScore: 89.2,
    riskScore: 14,
    riskCategory: 'Low',
    primaryFactor: 'Consistent above-benchmark scores',
    assessmentDate: '2026-11-25',
  },
  {
    studentCode: 'EDU-2026-215',
    studentName: 'Ethan Brooks',
    email: 'ethan.brooks@edupredict.edu',
    department: 'Mechanical Eng.',
    semester: 'Sem 6',
    enrollmentYear: 2023,
    advisor: 'Dr. H. Lindqvist',
    attendancePercentage: 91.2,
    internalMarks: 82.0,
    assignmentCompletion: 92,
    studyHours: 18.5,
    previousAcademicScore: 83.5,
    riskScore: 19,
    riskCategory: 'Low',
    primaryFactor: 'All coursework on schedule',
    assessmentDate: '2026-11-24',
  },
  {
    studentCode: 'EDU-2026-254',
    studentName: 'Hannah Park',
    email: 'hannah.park@edupredict.edu',
    department: 'Information Tech.',
    semester: 'Sem 4',
    enrollmentYear: 2024,
    advisor: 'Prof. K. Mercer',
    attendancePercentage: 73.0,
    internalMarks: 62.0,
    assignmentCompletion: 70,
    studyHours: 11.0,
    previousAcademicScore: 68.9,
    riskScore: 54,
    riskCategory: 'Medium',
    primaryFactor: 'Late submission pattern in Database Systems',
    assessmentDate: '2026-11-23',
  },
  {
    studentCode: 'EDU-2026-271',
    studentName: 'Noah Patel',
    email: 'noah.patel@edupredict.edu',
    department: 'Computer Science',
    semester: 'Sem 6',
    enrollmentYear: 2023,
    advisor: 'Dr. R. Subramanian',
    attendancePercentage: 89.5,
    internalMarks: 79.0,
    assignmentCompletion: 88,
    studyHours: 16.5,
    previousAcademicScore: 80.1,
    riskScore: 22,
    riskCategory: 'Low',
    primaryFactor: 'Steady performance in Systems Programming',
    assessmentDate: '2026-11-22',
  },
  {
    studentCode: 'EDU-2026-288',
    studentName: 'Chloe Moreau',
    email: 'chloe.moreau@edupredict.edu',
    department: 'Data Engineering',
    semester: 'Sem 6',
    enrollmentYear: 2023,
    advisor: 'Prof. S. Takahashi',
    attendancePercentage: 96.0,
    internalMarks: 91.0,
    assignmentCompletion: 98,
    studyHours: 23.0,
    previousAcademicScore: 92.4,
    riskScore: 10,
    riskCategory: 'Low',
    primaryFactor: 'Top quartile lab and quiz averages',
    assessmentDate: '2026-11-21',
  },
  {
    studentCode: 'EDU-2026-304',
    studentName: 'Marcus Vance',
    email: 'marcus.vance@edupredict.edu',
    department: 'Electrical Eng.',
    semester: 'Sem 4',
    enrollmentYear: 2024,
    advisor: 'Dr. M. Al-Mansoor',
    attendancePercentage: 58.0,
    internalMarks: 45.5,
    assignmentCompletion: 50,
    studyHours: 6.5,
    previousAcademicScore: 60.2,
    riskScore: 89,
    riskCategory: 'High',
    primaryFactor: 'Critical attendance deficit in Circuits Lab',
    assessmentDate: '2026-11-21',
  },
  {
    studentCode: 'EDU-2026-319',
    studentName: 'Zara Hassan',
    email: 'zara.hassan@edupredict.edu',
    department: 'Computer Science',
    semester: 'Sem 2',
    enrollmentYear: 2025,
    advisor: 'Dr. R. Subramanian',
    attendancePercentage: 87.5,
    internalMarks: 77.5,
    assignmentCompletion: 85,
    studyHours: 15.0,
    previousAcademicScore: 78.0,
    riskScore: 26,
    riskCategory: 'Low',
    primaryFactor: 'Consistent weekly assignment cadence',
    assessmentDate: '2026-11-20',
  },
  {
    studentCode: 'EDU-2026-332',
    studentName: 'Lucas Fernandez',
    email: 'lucas.fernandez@edupredict.edu',
    department: 'Mechanical Eng.',
    semester: 'Sem 4',
    enrollmentYear: 2024,
    advisor: 'Dr. H. Lindqvist',
    attendancePercentage: 76.0,
    internalMarks: 59.5,
    assignmentCompletion: 68,
    studyHours: 10.5,
    previousAcademicScore: 66.5,
    riskScore: 56,
    riskCategory: 'Medium',
    primaryFactor: 'Below-average Thermodynamics quiz score',
    assessmentDate: '2026-11-19',
  },
  {
    studentCode: 'EDU-2026-347',
    studentName: 'Amara Mensah',
    email: 'amara.mensah@edupredict.edu',
    department: 'Information Tech.',
    semester: 'Sem 6',
    enrollmentYear: 2023,
    advisor: 'Prof. K. Mercer',
    attendancePercentage: 92.8,
    internalMarks: 85.0,
    assignmentCompletion: 94,
    studyHours: 19.0,
    previousAcademicScore: 86.4,
    riskScore: 17,
    riskCategory: 'Low',
    primaryFactor: 'Strong continuous assessment trend',
    assessmentDate: '2026-11-18',
  },
  {
    studentCode: 'EDU-2026-360',
    studentName: 'Julian Weber',
    email: 'julian.weber@edupredict.edu',
    department: 'Mechanical Eng.',
    semester: 'Sem 2',
    enrollmentYear: 2025,
    advisor: 'Dr. H. Lindqvist',
    attendancePercentage: 62.5,
    internalMarks: 51.0,
    assignmentCompletion: 58,
    studyHours: 8.0,
    previousAcademicScore: 64.0,
    riskScore: 81,
    riskCategory: 'High',
    primaryFactor: 'Low midterm score in Engineering Mechanics',
    assessmentDate: '2026-11-18',
  },
  {
    studentCode: 'EDU-2026-378',
    studentName: 'Nadia Kowalski',
    email: 'nadia.kowalski@edupredict.edu',
    department: 'Data Engineering',
    semester: 'Sem 4',
    enrollmentYear: 2024,
    advisor: 'Prof. S. Takahashi',
    attendancePercentage: 84.0,
    internalMarks: 74.0,
    assignmentCompletion: 82,
    studyHours: 14.5,
    previousAcademicScore: 76.2,
    riskScore: 29,
    riskCategory: 'Low',
    primaryFactor: 'Meeting all semester milestones',
    assessmentDate: '2026-11-17',
  },
  {
    studentCode: 'EDU-2026-391',
    studentName: 'Owen Campbell',
    email: 'owen.campbell@edupredict.edu',
    department: 'Electrical Eng.',
    semester: 'Sem 2',
    enrollmentYear: 2025,
    advisor: 'Dr. M. Al-Mansoor',
    attendancePercentage: 79.5,
    internalMarks: 66.0,
    assignmentCompletion: 74,
    studyHours: 12.5,
    previousAcademicScore: 70.8,
    riskScore: 46,
    riskCategory: 'Medium',
    primaryFactor: 'Needs follow-up on signal processing lab',
    assessmentDate: '2026-11-16',
  },
  {
    studentCode: 'EDU-2026-405',
    studentName: 'Riya Deshmukh',
    email: 'riya.deshmukh@edupredict.edu',
    department: 'Computer Science',
    semester: 'Sem 8',
    enrollmentYear: 2022,
    advisor: 'Dr. R. Subramanian',
    attendancePercentage: 95.0,
    internalMarks: 90.0,
    assignmentCompletion: 97,
    studyHours: 22.0,
    previousAcademicScore: 91.0,
    riskScore: 11,
    riskCategory: 'Low',
    primaryFactor: 'Capstone project ahead of schedule',
    assessmentDate: '2026-11-15',
  },
  {
    studentCode: 'EDU-2026-422',
    studentName: 'Tariq Al-Sayed',
    email: 'tariq.alsayed@edupredict.edu',
    department: 'Information Tech.',
    semester: 'Sem 4',
    enrollmentYear: 2024,
    advisor: 'Prof. K. Mercer',
    attendancePercentage: 66.0,
    internalMarks: 54.0,
    assignmentCompletion: 62,
    studyHours: 9.5,
    previousAcademicScore: 65.8,
    riskScore: 74,
    riskCategory: 'High',
    primaryFactor: 'Repeated absences in Networking Lab',
    assessmentDate: '2026-11-15',
  },
  {
    studentCode: 'EDU-2026-438',
    studentName: 'Elena Rostova',
    email: 'elena.rostova@edupredict.edu',
    department: 'Data Engineering',
    semester: 'Sem 8',
    enrollmentYear: 2022,
    advisor: 'Prof. S. Takahashi',
    attendancePercentage: 90.4,
    internalMarks: 83.5,
    assignmentCompletion: 91,
    studyHours: 17.5,
    previousAcademicScore: 84.7,
    riskScore: 18,
    riskCategory: 'Low',
    primaryFactor: 'Strong quantitative exam results',
    assessmentDate: '2026-11-14',
  },
  {
    studentCode: 'EDU-2026-451',
    studentName: 'Caleb Kim',
    email: 'caleb.kim@edupredict.edu',
    department: 'Electrical Eng.',
    semester: 'Sem 6',
    enrollmentYear: 2023,
    advisor: 'Dr. M. Al-Mansoor',
    attendancePercentage: 75.5,
    internalMarks: 63.0,
    assignmentCompletion: 73,
    studyHours: 11.5,
    previousAcademicScore: 69.1,
    riskScore: 51,
    riskCategory: 'Medium',
    primaryFactor: 'Borderline midterm score in Control Systems',
    assessmentDate: '2026-11-13',
  },
  {
    studentCode: 'EDU-2026-469',
    studentName: 'Grace Henderson',
    email: 'grace.henderson@edupredict.edu',
    department: 'Mechanical Eng.',
    semester: 'Sem 8',
    enrollmentYear: 2022,
    advisor: 'Dr. H. Lindqvist',
    attendancePercentage: 88.0,
    internalMarks: 78.5,
    assignmentCompletion: 89,
    studyHours: 16.0,
    previousAcademicScore: 79.8,
    riskScore: 24,
    riskCategory: 'Low',
    primaryFactor: 'Consistent lab and design coursework',
    assessmentDate: '2026-11-12',
  },
];

const DEPARTMENT_SUBJECTS: Record<string, [string, string]> = {
  'Computer Science': ['Algorithms & Data Structures', 'Operating Systems'],
  'Data Engineering': ['Statistical Modeling', 'Database Architecture'],
  'Electrical Eng.': ['Circuits & Systems', 'Signal Processing'],
  'Information Tech.': ['Network Administration', 'Database Systems'],
  'Mechanical Eng.': ['Engineering Mechanics', 'Thermodynamics'],
};

const ATTENDANCE_DATES = [
  '2026-08-24',
  '2026-09-14',
  '2026-10-12',
  '2026-11-09',
  '2026-11-30',
] as const;

function clampMark(value: number): number {
  return Math.max(20, Math.min(100, Math.round(value)));
}

function buildAttendanceStatuses(attendancePct: number): Array<'Present' | 'Absent' | 'Late'> {
  if (attendancePct >= 88) {
    return ['Present', 'Present', 'Present', 'Present', 'Present'];
  }
  if (attendancePct >= 75) {
    return ['Present', 'Present', 'Late', 'Present', 'Present'];
  }
  if (attendancePct >= 66) {
    return ['Present', 'Absent', 'Present', 'Late', 'Present'];
  }
  return ['Present', 'Absent', 'Absent', 'Late', 'Absent'];
}

export async function seedDatabase(options: { force?: boolean } = {}): Promise<{
  seeded: boolean;
  studentCount: number;
}> {
  await initDatabase();

  const existing = queryOne<{ count: number }>('SELECT COUNT(*) AS count FROM students');
  const existingCount = Number(existing?.count ?? 0);

  if (existingCount > 0 && !options.force) {
    logger.info(`SQLite already contains ${existingCount} student records; skipping demo seed.`);
    return { seeded: false, studentCount: existingCount };
  }

  runInTransaction((db) => {
    if (options.force) {
      db.run('DELETE FROM risk_assessments');
      db.run('DELETE FROM assessment_records');
      db.run('DELETE FROM attendance_records');
      db.run('DELETE FROM students');
    }

    const insertStudent = db.prepare(`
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
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
    `);

    const insertAttendance = db.prepare(`
      INSERT INTO attendance_records (student_id, date, attendance_status)
      VALUES (?, ?, ?)
    `);

    const insertAssessment = db.prepare(`
      INSERT INTO assessment_records (
        student_id,
        subject,
        assessment_name,
        marks,
        maximum_marks,
        assessment_date
      ) VALUES (?, ?, ?, ?, ?, ?)
    `);

    const insertRisk = db.prepare(`
      INSERT INTO risk_assessments (
        student_id,
        risk_score,
        risk_category,
        assessment_date,
        assessment_method
      ) VALUES (?, ?, ?, ?, ?)
    `);

    const getLastId = db.prepare('SELECT last_insert_rowid() AS id');

    try {
      for (const seed of DEMO_STUDENT_SEEDS) {
        insertStudent.run([
          seed.studentCode,
          seed.studentName,
          seed.email,
          seed.department,
          seed.semester,
          seed.enrollmentYear,
          seed.advisor,
          seed.attendancePercentage,
          seed.internalMarks,
          seed.assignmentCompletion,
          seed.studyHours,
          seed.previousAcademicScore,
          seed.primaryFactor,
        ]);

        getLastId.step();
        const studentId = Number(getLastId.getAsObject().id);
        getLastId.reset();

        const statuses = buildAttendanceStatuses(seed.attendancePercentage);
        ATTENDANCE_DATES.forEach((date, idx) => {
          insertAttendance.run([studentId, date, statuses[idx]]);
        });

        const [primarySubject, secondarySubject] =
          DEPARTMENT_SUBJECTS[seed.department] ?? ['Core Foundations', 'Applied Lab'];

        const assessments = [
          {
            subject: primarySubject,
            name: 'Quiz 1 · Foundations',
            marks: clampMark(seed.internalMarks + 4),
            max: 100,
            date: '2026-09-18',
          },
          {
            subject: secondarySubject,
            name: 'Lab Evaluation I',
            marks: clampMark(seed.internalMarks - 2),
            max: 100,
            date: '2026-10-09',
          },
          {
            subject: primarySubject,
            name: 'Midterm Examination',
            marks: clampMark(seed.internalMarks - 3),
            max: 100,
            date: '2026-11-02',
          },
          {
            subject: secondarySubject,
            name: 'Practical Project',
            marks: clampMark(seed.internalMarks + 2),
            max: 100,
            date: '2026-11-24',
          },
        ];

        for (const item of assessments) {
          insertAssessment.run([
            studentId,
            item.subject,
            item.name,
            item.marks,
            item.max,
            item.date,
          ]);
        }

        insertRisk.run([
          studentId,
          seed.riskScore,
          seed.riskCategory,
          seed.assessmentDate,
          'Threshold Rule (Demo)',
        ]);
      }
    } finally {
      insertStudent.free();
      insertAttendance.free();
      insertAssessment.free();
      insertRisk.free();
      getLastId.free();
    }
  });

  saveDatabase();

  const after = queryOne<{ count: number }>('SELECT COUNT(*) AS count FROM students');
  const studentCount = Number(after?.count ?? 0);
  logger.info(`Seeded ${studentCount} demo students and related academic records into SQLite.`);

  // Ensure db handle stays clean if called from CLI
  void getDb();

  return { seeded: true, studentCount };
}

const isExecutedDirectly =
  typeof process.argv[1] === 'string' &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (isExecutedDirectly) {
  const force = process.argv.includes('--force');
  seedDatabase({ force })
    .then((result) => {
      console.log(JSON.stringify(result, null, 2));
      process.exit(0);
    })
    .catch((error: unknown) => {
      logger.error('Failed to seed SQLite database', error);
      process.exit(1);
    });
}
