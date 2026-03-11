import React, { useEffect, useState } from 'react';
import { useAppContext } from '../store';
import { calculatePredictions, getTodayStr } from '../utils/cycleCalculations';
import { Bell, X } from 'lucide-react';

export const NotificationToast: React.FC = () => {
  const { profile, logs } = useAppContext();
  const [notification, setNotification] = useState<{title: string, message: string} | null>(null);

  useEffect(() => {
    if (!profile) return;
    
    const predictions = calculatePredictions(profile, logs);
    if (!predictions) return;

    const todayStr = getTodayStr();
    const notifiedKey = `aura_notified_${todayStr}`;
    const alreadyNotified = localStorage.getItem(notifiedKey);

    if (alreadyNotified) return;

    if (todayStr === predictions.fertileWindowStartStr) {
      setNotification({
        title: 'Fertile Window',
        message: 'You are entering your fertile window today!'
      });
      localStorage.setItem(notifiedKey, 'true');
      
      // Optional: trigger browser notification if permitted
      if (Notification.permission === 'granted') {
        new Notification('Fertile Window', { body: 'You are entering your fertile window today!' });
      }
    } else if (todayStr === predictions.ovulationDayStr) {
      setNotification({
        title: 'Ovulation Day',
        message: 'Today is your estimated ovulation day!'
      });
      localStorage.setItem(notifiedKey, 'true');
      
      // Optional: trigger browser notification if permitted
      if (Notification.permission === 'granted') {
        new Notification('Ovulation Day', { body: 'Today is your estimated ovulation day!' });
      }
    }
  }, [profile, logs]);

  if (!notification) return null;

  return (
    <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 w-[90%] max-w-sm">
      <div className="bg-white rounded-2xl shadow-xl border border-rose-100 p-4 flex items-start space-x-3">
        <div className="bg-rose-100 p-2 rounded-full text-rose-500 shrink-0">
          <Bell className="w-5 h-5" />
        </div>
        <div className="flex-1">
          <h4 className="text-sm font-semibold text-gray-900">{notification.title}</h4>
          <p className="text-sm text-gray-600 mt-0.5">{notification.message}</p>
        </div>
        <button onClick={() => setNotification(null)} className="text-gray-400 hover:text-gray-600 shrink-0">
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
