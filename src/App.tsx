import { Search, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { DEMO_STUDENTS, INITIAL_NOTIFICATIONS } from './data/demoData';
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
  const [students, setStudents] = useState<StudentRecord[]>(DEMO_STUDENTS);
  const [notifications, setNotifications] =
    useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);

  useEffect(() => {
    fetchStudents()
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setStudents(data);
        }
      })
      .catch((err) => {
        console.error('Failed to load students from backend API:', err);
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
      flaggedDate: 'Dec 02, 2026',
      attendanceHistory: [],
      internalMarksBreakdown: [],
      previousTerms: [],
    };

    createStudentApi(values)
      .then((created) => {
        setStudents((prev) => [created, ...prev.filter((s) => s.id !== tempId)]);
      })
      .catch((err) => {
        console.error('Failed to create student on backend:', err);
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
      })
      .catch((err) => {
        console.error('Failed to update student on backend:', err);
      });
  };

  const handleDeleteStudent = (id: string) => {
    deleteStudentApi(id)
      .then(() => {
        setStudents((prev) => prev.filter((student) => student.id !== id));
      })
      .catch((err) => {
        console.error('Failed to delete student on backend:', err);
      });
  };

  const renderActivePage = () => {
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
