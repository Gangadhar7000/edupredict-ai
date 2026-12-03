import type { StudentFormValues, StudentRecord } from '../types/dashboard';

export async function fetchStudents(): Promise<StudentRecord[]> {
  const res = await fetch('/api/students');
  if (!res.ok) {
    throw new Error('Failed to fetch students from backend');
  }
  return res.json();
}

export async function createStudentApi(values: StudentFormValues): Promise<StudentRecord> {
  const res = await fetch('/api/students', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(values),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: 'Failed to create student' }));
    throw new Error(err.message || 'Failed to create student');
  }
  return res.json();
}

export async function updateStudentApi(id: string, values: StudentFormValues): Promise<StudentRecord> {
  const res = await fetch(`/api/students/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(values),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: 'Failed to update student' }));
    throw new Error(err.message || 'Failed to update student');
  }
  return res.json();
}

export async function deleteStudentApi(id: string): Promise<void> {
  const res = await fetch(`/api/students/${id}`, {
    method: 'DELETE',
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: 'Failed to delete student' }));
    throw new Error(err.message || 'Failed to delete student');
  }
}

export async function fetchAnalyticsOverview() {
  const res = await fetch('/api/analytics/overview');
  if (!res.ok) throw new Error('Failed to fetch analytics overview');
  return res.json();
}

export async function fetchRiskDistribution() {
  const res = await fetch('/api/analytics/risk-distribution');
  if (!res.ok) throw new Error('Failed to fetch risk distribution');
  return res.json();
}

export async function fetchPerformanceTrends() {
  const res = await fetch('/api/analytics/performance');
  if (!res.ok) throw new Error('Failed to fetch performance trends');
  return res.json();
}

export async function assessStudentApi(studentId: string) {
  const res = await fetch(`/api/risk/assess/${studentId}`, { method: 'POST' });
  if (!res.ok) throw new Error('Failed to assess student risk');
  return res.json();
}

export async function fetchStudentRiskHistory(studentId: string) {
  const res = await fetch(`/api/risk/student/${studentId}`);
  if (!res.ok) throw new Error('Failed to fetch student risk assessments');
  return res.json();
}

export async function assessAllStudentsApi() {
  const res = await fetch('/api/risk/assess-all', { method: 'POST' });
  if (!res.ok) throw new Error('Failed to batch assess students');
  return res.json();
}
