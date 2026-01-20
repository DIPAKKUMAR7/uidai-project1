import { BarChart3, TrendingUp, Users, Brain, Lightbulb, AlertTriangle } from 'lucide-react';
import type { PageType } from '../types';

interface NavbarProps {
  activePage: PageType;
  setActivePage: (page: PageType) => void;
}

export default function Navbar({ activePage, setActivePage }: NavbarProps) {
  const navItems = [
    { id: 'dashboard' as PageType, label: 'Dashboard', icon: BarChart3 },
    { id: 'migration' as PageType, label: 'Migration', icon: TrendingUp },
    { id: 'youth' as PageType, label: 'Youth Intelligence', icon: Users },
    { id: 'intelligence' as PageType, label: 'Intelligence Hub', icon: Lightbulb },
    { id: 'alerts' as PageType, label: 'Alerts', icon: AlertTriangle },
  ];

  return (
    <nav className="bg-gradient-to-r from-slate-800 to-slate-900 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-500 p-2 rounded-lg">
              <Brain className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-xl font-bold">National Migration & Youth Intelligence System</h1>
              <p className="text-xs text-slate-300">UIDAI-based Analytics Platform</p>
            </div>
          </div>
        </div>
        <div className="flex space-x-1 pb-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActivePage(item.id)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'text-slate-300 hover:bg-slate-700 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-sm font-medium">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
