import { useState } from 'react';
import Sidebar from './components/Sidebar';
import BrowserView from './components/BrowserView';
import ImportView from './components/ImportView';
import LoginView from './components/LoginView';
import PlayerBar from './components/PlayerBar';
import { PlayerProvider } from './context/PlayerContext';
import { AuthProvider, useAuth } from './context/AuthContext';

export type ViewState = 'browser' | 'import';

function AppContent() {
  const { isAuthenticated } = useAuth();
  const [currentView, setCurrentView] = useState<ViewState>('browser');
  const [filters, setFilters] = useState<any>({});

  if (!isAuthenticated) {
      return <LoginView />;
  }

  const handleViewChange = (view: ViewState, newFilters?: any) => {
      setCurrentView(view);
      if (newFilters) {
          setFilters(newFilters);
      } else {
          // If just switching view without specific filters, maybe reset or keep? 
          // For 'browser' we usually keep, but if switching from import we might want default.
          // Let's keep simpler logic in Sidebar.
          setFilters({});
      }
  };

  return (
      <div className="flex h-screen overflow-hidden selection:bg-accent selection:text-white font-sans text-sm bg-bg-main text-text-main">
        {/* LEFT SIDEBAR */}
        <Sidebar currentView={currentView} onViewChange={handleViewChange} currentFilters={filters} />

        {/* MAIN CONTENT AREA */}
        <main className="flex-1 flex flex-col bg-bg-main min-w-0 relative">
          
          {currentView === 'browser' && <BrowserView initialFilters={filters} />}
          {currentView === 'import' && <ImportView onViewChange={(v) => handleViewChange(v)} />}
          
          {/* BOTTOM PLAYER BAR */}
          <PlayerBar />

        </main>
      </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <PlayerProvider>
        <AppContent />
      </PlayerProvider>
    </AuthProvider>
  );
}
