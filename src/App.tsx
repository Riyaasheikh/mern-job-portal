import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { JobsProvider } from './contexts/JobsContext';
import { AuthPage } from './components/auth/AuthPage';
import { Navbar } from './components/layout/Navbar';
import { JobBoardView } from './views/JobBoardView';
import { CandidateDashboard } from './views/CandidateDashboard';
import { EmployerDashboard } from './views/EmployerDashboard';

type View = 'jobs' | 'candidate-dashboard' | 'employer-dashboard';

function AppContent() {
  const { isAuthenticated, isLoading, user } = useAuth();
  const [currentView, setCurrentView] = useState<View>('jobs');

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-400">Loading HireBoard...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AuthPage />;
  }

  const renderDashboard = () => {
    if (user?.role === 'employer') return <EmployerDashboard />;
    return <CandidateDashboard />;
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar currentView={currentView} onViewChange={setCurrentView} />
      {currentView === 'jobs' && <JobBoardView />}
      {(currentView === 'candidate-dashboard' || currentView === 'employer-dashboard') && renderDashboard()}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <JobsProvider>
        <AppContent />
      </JobsProvider>
    </AuthProvider>
  );
}
