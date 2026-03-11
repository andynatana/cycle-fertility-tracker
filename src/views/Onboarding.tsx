import React, { useState } from 'react';
import { useAppContext } from '../store';
import { Button, Input, Card, Select } from '../components/ui';
import { UserProfile, PregnancyGoal } from '../types';
import { getTodayStr } from '../utils/cycleCalculations';

export const Onboarding: React.FC = () => {
  const { updateProfile } = useAppContext();
  const [profile, setProfile] = useState<UserProfile>({
    age: 28,
    avgCycleLength: 28,
    avgPeriodDuration: 5,
    lastPeriodStartDate: getTodayStr(),
    goal: 'track',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile(profile);
  };

  return (
    <div className="min-h-screen bg-rose-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-rose-900 mb-2">Welcome to Aura</h1>
          <p className="text-rose-600">Let's set up your profile to personalize your experience.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Age</label>
            <Input
              type="number"
              min="10"
              max="100"
              required
              value={Number.isNaN(profile.age) ? '' : profile.age}
              onChange={(e) => setProfile({ ...profile, age: parseInt(e.target.value) })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Average Cycle Length (days)</label>
            <Input
              type="number"
              min="15"
              max="60"
              required
              value={Number.isNaN(profile.avgCycleLength) ? '' : profile.avgCycleLength}
              onChange={(e) => setProfile({ ...profile, avgCycleLength: parseInt(e.target.value) })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Average Period Duration (days)</label>
            <Input
              type="number"
              min="1"
              max="15"
              required
              value={Number.isNaN(profile.avgPeriodDuration) ? '' : profile.avgPeriodDuration}
              onChange={(e) => setProfile({ ...profile, avgPeriodDuration: parseInt(e.target.value) })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">First Day of Last Period</label>
            <Input
              type="date"
              required
              value={profile.lastPeriodStartDate}
              onChange={(e) => setProfile({ ...profile, lastPeriodStartDate: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Primary Goal</label>
            <Select
              value={profile.goal}
              onChange={(e) => setProfile({ ...profile, goal: e.target.value as PregnancyGoal })}
            >
              <option value="track">Track my cycle & health</option>
              <option value="conceive">Trying to conceive</option>
            </Select>
          </div>

          <Button type="submit" className="w-full py-3 text-lg">
            Start Tracking
          </Button>
        </form>
      </Card>
    </div>
  );
};
