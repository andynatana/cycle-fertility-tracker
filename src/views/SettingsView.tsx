import React, { useState } from 'react';
import { useAppContext } from '../store';
import { Card, Button, Input, Select } from '../components/ui';
import { UserProfile, PregnancyGoal } from '../types';
import { Download, Trash2, Save, ShieldCheck, Bell } from 'lucide-react';

export const SettingsView: React.FC = () => {
  const { profile, updateProfile, exportData, deleteData } = useAppContext();
  const [localProfile, setLocalProfile] = useState<UserProfile | null>(profile);
  const [isEditing, setIsEditing] = useState(false);

  if (!localProfile) return null;

  const handleSave = () => {
    updateProfile(localProfile);
    setIsEditing(false);
  };

  const requestNotificationPermission = () => {
    if ('Notification' in window) {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          alert('Notifications enabled successfully!');
        } else {
          alert('Notification permission denied. You can enable it in your browser settings.');
        }
      });
    } else {
      alert('Your browser does not support notifications.');
    }
  };

  return (
    <div className="max-w-2xl mx-auto pb-20 space-y-6">
      <header className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-500">Manage your profile and data</p>
      </header>

      <Card className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-semibold text-gray-900">Profile Details</h2>
          {!isEditing && (
            <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
              Edit
            </Button>
          )}
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Age</label>
            <Input
              type="number"
              disabled={!isEditing}
              value={Number.isNaN(localProfile.age) ? '' : localProfile.age}
              onChange={(e) => setLocalProfile({ ...localProfile, age: parseInt(e.target.value) })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Average Cycle Length (days)</label>
            <Input
              type="number"
              disabled={!isEditing}
              value={Number.isNaN(localProfile.avgCycleLength) ? '' : localProfile.avgCycleLength}
              onChange={(e) => setLocalProfile({ ...localProfile, avgCycleLength: parseInt(e.target.value) })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Average Period Duration (days)</label>
            <Input
              type="number"
              disabled={!isEditing}
              value={Number.isNaN(localProfile.avgPeriodDuration) ? '' : localProfile.avgPeriodDuration}
              onChange={(e) => setLocalProfile({ ...localProfile, avgPeriodDuration: parseInt(e.target.value) })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Primary Goal</label>
            <Select
              disabled={!isEditing}
              value={localProfile.goal}
              onChange={(e) => setLocalProfile({ ...localProfile, goal: e.target.value as PregnancyGoal })}
            >
              <option value="track">Track my cycle & health</option>
              <option value="conceive">Trying to conceive</option>
            </Select>
          </div>

          {isEditing && (
            <div className="flex gap-4 pt-4">
              <Button onClick={handleSave} className="flex-1">
                <Save className="w-4 h-4 mr-2" /> Save Changes
              </Button>
              <Button variant="ghost" onClick={() => { setLocalProfile(profile); setIsEditing(false); }}>
                Cancel
              </Button>
            </div>
          )}
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-center mb-6 text-rose-600">
          <Bell className="w-5 h-5 mr-2" />
          <h2 className="text-lg font-semibold text-gray-900">Notifications</h2>
        </div>
        <p className="text-sm text-gray-600 mb-6">
          Enable browser notifications to get reminders when you enter your fertile window or on your estimated ovulation day.
        </p>
        <Button variant="outline" onClick={requestNotificationPermission} className="w-full justify-start text-gray-700 border-gray-200">
          <Bell className="w-4 h-4 mr-3" /> Enable Browser Notifications
        </Button>
      </Card>

      <Card className="p-6">
        <div className="flex items-center mb-6 text-emerald-600">
          <ShieldCheck className="w-5 h-5 mr-2" />
          <h2 className="text-lg font-semibold text-gray-900">Privacy & Data</h2>
        </div>
        <p className="text-sm text-gray-600 mb-6">
          Your data is stored locally on your device. We do not send your health data to any external servers.
        </p>
        
        <div className="space-y-4">
          <Button variant="outline" onClick={exportData} className="w-full justify-start text-gray-700 border-gray-200">
            <Download className="w-4 h-4 mr-3" /> Export My Data (JSON)
          </Button>
          <Button variant="outline" onClick={deleteData} className="w-full justify-start text-red-600 border-red-200 hover:bg-red-50">
            <Trash2 className="w-4 h-4 mr-3" /> Delete All Data
          </Button>
        </div>
      </Card>
    </div>
  );
};
