import { Search, X, AlertTriangle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { INITIAL_NOTIFICATIONS } from './data/demoData';
import { AnalyticsReportsPage } from './pages/AnalyticsReportsPage';
import { OverviewPage } from './pages/OverviewPage';
import { RecommendationsPage } from './pages/RecommendationsPage';
import { RiskPredictionPage } from './pages/RiskPredictionPage';
import { SettingsPage } from './pages/SettingsPage';
import { StudentsPage } from './pages/StudentsPage';
import {
  createStudentApi,
  deleteStudentApi,
  fetchStudents,
  updateStudentApi,
} from './services/api';
import type {
  NavSectionId,
  NotificationItem,
  StudentFormValues,
  StudentRecord,
} from './types/dashboard';

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSectionId>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [notifications, setNotifications] =
    useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);

  useEffect(() => {
    setLoading(true);
    fetchStudents()
      .then((data) => {
        setStudents(data);
        setApiError(null);
      })
      .catch((err) => {
        const msg = err instanceof Error ? err.message : 'Failed to fetch student roster from backend API.';
        console.error('Failed to load students from backend API:', err);
        setApiError(msg);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, unread: false })));
  };

  const handleAddStudent = (values: StudentFormValues): StudentRecord => {
    const tempId = `stu-temp-${Date.now()}`;
    const placeholderStudent: StudentRecord = {
      id: tempId,
      studentCode: values.studentCode,
      name: values.name,
      email: values.email,
      department: values.department,
      semester: values.semester,
      enrollmentYear: 2026,
      advisor: values.advisor,
      attendance: values.attendance,
      internalMarks: values.internalMarks,
      assignmentCompletion: values.assignmentCompletion,
      studyHours: values.studyHours,
      previousAcademicScore: values.previousAcademicScore,
      riskScore: 25,
      riskLevel: values.riskLevel,
      primaryFactor: values.primaryFactor,
      flaggedDate: new Date().toISOString().split('T')[0],
      attendanceHistory: [],
      internalMarksBreakdown: [],
      previousTerms: [],
    };

    createStudentApi(values)
      .then((created) => {
        setStudents((prev) => [created, ...prev.filter((s) => s.id !== tempId)]);
        setApiError(null);
      })
      .catch((err) => {
        const msg = err instanceof Error ? err.message : 'Failed to create student on backend.';
        console.error('Failed to create student on backend:', err);
        setApiError(msg);
        setStudents((prev) => prev.filter((s) => s.id !== tempId));
      });

    setStudents((prev) => [placeholderStudent, ...prev]);
    return placeholderStudent;
  };

  const handleUpdateStudent = (id: string, values: StudentFormValues) => {
    updateStudentApi(id, values)
      .then((updated) => {
        setStudents((prev) =>
          prev.map((student) => (student.id === id ? updated : student))
        );
        setApiError(null);
      })
      .catch((err) => {
        const msg = err instanceof Error ? err.message : 'Failed to update student on backend.';
        console.error('Failed to update student on backend:', err);
        setApiError(msg);
      });
  };

  const handleDeleteStudent = (id: string) => {
    deleteStudentApi(id)
      .then(() => {
        setStudents((prev) => prev.filter((student) => student.id !== id));
        setApiError(null);
      })
      .catch((err) => {
        const msg = err instanceof Error ? err.message : 'Failed to delete student on backend.';
        console.error('Failed to delete student on backend:', err);
        setApiError(msg);
      });
  };

  const renderActivePage = () => {
    if (loading && students.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center py-24">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
          <p className="mt-3 text-sm text-slate-500">Loading student roster from SQLite database...</p>
        </div>
      );
    }

    switch (activeSection) {
      case 'overview':
        return (
          <OverviewPage
            students={students}
            searchQuery={searchQuery}
            onNavigateToStudents={() => setActiveSection('students')}
          />
        );
      case 'students':
        return (
          <StudentsPage
            students={students}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onAddStudent={handleAddStudent}
            onUpdateStudent={handleUpdateStudent}
            onDeleteStudent={handleDeleteStudent}
          />
        );
      case 'risk-prediction':
        return (
          <RiskPredictionPage
            students={students}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onRefreshStudents={() => {
              fetchStudents().then(setStudents).catch(console.error);
            }}
          />
        );
      case 'ai-recommendations':
        return <RecommendationsPage />;
      case 'analytics-reports':
        return <AnalyticsReportsPage students={students} />;
      case 'settings':
        return <SettingsPage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
        notifications={notifications}
        onMarkAllRead={handleMarkAllRead}
        onOpenSettings={() => setActiveSection('settings')}
      />

      <div className="flex flex-1 min-w-0">
        <Sidebar
          activeSection={activeSection}
          onSelectSection={setActiveSection}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <main className="flex-1 min-w-0 px-4 py-6 sm:px-6 lg:px-8">
          {/* API Error Banner */}
          {apiError && (
            <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800 flex items-start justify-between gap-3 shadow-sm">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <strong className="font-semibold text-rose-900">Backend API / SQLite Error:</strong>{' '}
                  <span>{apiError}</span>
                  <p className="mt-1 text-[11px] text-rose-700">
                    Ensure the backend server is running (`npm run dev`) and `data/edupredict.db` is accessible.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setApiError(null)}
                className="rounded-lg p-1 text-rose-500 hover:bg-rose-100 hover:text-rose-900 transition-colors shrink-0"
                aria-label="Dismiss error"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* Mobile search bar */}
          <div className="mb-5 md:hidden">
            <label htmlFor="mobile-dashboard-search" className="sr-only">
              Search students
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="mobile-dashboard-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search students, ID, or department..."
                className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          <div className="mx-auto max-w-7xl">{renderActivePage()}</div>
        </main>
      </div>
    </div>
  );
}
