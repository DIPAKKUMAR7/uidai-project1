import { useState } from 'react';
import Navbar from './components/Navbar';
import DashboardPage from './pages/DashboardPage';
import MigrationPage from './pages/MigrationPage';
import YouthPage from './pages/YouthPage';
import IntelligenceHubPage from './pages/IntelligenceHubPage';
import AlertsPage from './pages/AlertsPage';
import type { PageType } from './types';

function App() {
  const [activePage, setActivePage] = useState<PageType>('dashboard');

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage onNavigate={setActivePage} />;
      case 'migration':
        return <MigrationPage />;
      case 'youth':
        return <YouthPage />;
      case 'intelligence':
        return <IntelligenceHubPage />;
      case 'alerts':
        return <AlertsPage />;
      default:
        return <DashboardPage onNavigate={setActivePage} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar activePage={activePage} setActivePage={setActivePage} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">{renderPage()}</main>
    </div>
  );
}

export default App;
