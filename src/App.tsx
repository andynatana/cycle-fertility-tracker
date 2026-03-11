/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AppProvider, useAppContext } from './store';
import { Onboarding } from './views/Onboarding';
import { Dashboard } from './views/Dashboard';
import { CalendarView } from './views/CalendarView';
import { LogView } from './views/LogView';
import { InsightsView } from './views/InsightsView';
import { SettingsView } from './views/SettingsView';
import { NotificationToast } from './components/NotificationToast';
import { Calendar, Home, BarChart2, Settings } from 'lucide-react';
import { getTodayStr } from './utils/cycleCalculations';

const MainApp = () => {
  const { profile } = useAppContext();
  const [currentView, setCurrentView] = useState<'dashboard' | 'calendar' | 'log' | 'insights' | 'settings'>('dashboard');
  const [selectedDate, setSelectedDate] = useState<string>(getTodayStr());

  if (!profile) {
    return <Onboarding />;
  }

  const handleNavigate = (view: string) => {
    setCurrentView(view as any);
  };

  const handleDateSelect = (date: string) => {
    setSelectedDate(date);
    setCurrentView('log');
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
      <NotificationToast />
      <main className="p-4 md:p-8 max-w-4xl mx-auto">
        {currentView === 'dashboard' && <Dashboard onNavigate={handleNavigate} />}
        {currentView === 'calendar' && <CalendarView onDateSelect={handleDateSelect} />}
        {currentView === 'log' && <LogView date={selectedDate} onBack={() => setCurrentView('calendar')} />}
        {currentView === 'insights' && <InsightsView />}
        {currentView === 'settings' && <SettingsView />}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 w-full bg-white border-t border-gray-200 pb-safe">
        <div className="flex justify-around items-center h-16 max-w-md mx-auto px-4">
          <button
            onClick={() => setCurrentView('dashboard')}
            className={`flex flex-col items-center justify-center w-16 h-full space-y-1 ${currentView === 'dashboard' ? 'text-rose-500' : 'text-gray-400 hover:text-gray-600'}`}
          >
            <Home className="w-6 h-6" />
            <span className="text-[10px] font-medium">Home</span>
          </button>
          <button
            onClick={() => setCurrentView('calendar')}
            className={`flex flex-col items-center justify-center w-16 h-full space-y-1 ${currentView === 'calendar' ? 'text-rose-500' : 'text-gray-400 hover:text-gray-600'}`}
          >
            <Calendar className="w-6 h-6" />
            <span className="text-[10px] font-medium">Calendar</span>
          </button>
          <button
            onClick={() => setCurrentView('insights')}
            className={`flex flex-col items-center justify-center w-16 h-full space-y-1 ${currentView === 'insights' ? 'text-rose-500' : 'text-gray-400 hover:text-gray-600'}`}
          >
            <BarChart2 className="w-6 h-6" />
            <span className="text-[10px] font-medium">Insights</span>
          </button>
          <button
            onClick={() => setCurrentView('settings')}
            className={`flex flex-col items-center justify-center w-16 h-full space-y-1 ${currentView === 'settings' ? 'text-rose-500' : 'text-gray-400 hover:text-gray-600'}`}
          >
            <Settings className="w-6 h-6" />
            <span className="text-[10px] font-medium">Settings</span>
          </button>
        </div>
      </nav>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainApp />
    </AppProvider>
  );
}
