import React, { createContext, useContext, useEffect, useState } from 'react';
import { AppState, DailyLog, UserProfile } from './types';

const STORAGE_KEY = 'aura_app_state';

const defaultState: AppState = {
  profile: null,
  logs: {},
};

interface AppContextType extends AppState {
  updateProfile: (profile: UserProfile) => void;
  updateLog: (date: string, log: Partial<DailyLog>) => void;
  deleteLog: (date: string) => void;
  exportData: () => void;
  deleteData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : defaultState;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const updateProfile = (profile: UserProfile) => {
    setState((prev) => ({ ...prev, profile }));
  };

  const updateLog = (date: string, log: Partial<DailyLog>) => {
    setState((prev) => {
      const existingLog = prev.logs[date] || { date, symptoms: [] };
      return {
        ...prev,
        logs: {
          ...prev.logs,
          [date]: { ...existingLog, ...log },
        },
      };
    });
  };

  const deleteLog = (date: string) => {
    setState((prev) => {
      const newLogs = { ...prev.logs };
      delete newLogs[date];
      return { ...prev, logs: newLogs };
    });
  };

  const exportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "aura_data_export.json");
    document.body.appendChild(downloadAnchorNode); // required for firefox
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const deleteData = () => {
    if (window.confirm("Are you sure you want to delete all your data? This cannot be undone.")) {
      setState(defaultState);
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  return (
    <AppContext.Provider value={{ ...state, updateProfile, updateLog, deleteLog, exportData, deleteData }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
