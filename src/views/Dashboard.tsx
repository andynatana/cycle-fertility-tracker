import React, { useMemo } from 'react';
import { useAppContext } from '../store';
import { Card, Button } from '../components/ui';
import { calculatePredictions, getAdvice, getTodayStr } from '../utils/cycleCalculations';
import { format, parseISO } from 'date-fns';
import { CalendarHeart, Droplets, Activity, Info, Plus } from 'lucide-react';

export const Dashboard: React.FC<{ onNavigate: (view: string) => void }> = ({ onNavigate }) => {
  const { profile, logs } = useAppContext();
  const todayStr = getTodayStr();

  const predictions = useMemo(() => {
    if (!profile) return null;
    return calculatePredictions(profile, logs);
  }, [profile, logs]);

  const advice = useMemo(() => {
    if (!profile || !predictions) return [];
    return getAdvice(profile, predictions, todayStr);
  }, [profile, predictions, todayStr]);

  if (!profile || !predictions) return null;

  return (
    <div className="space-y-6 max-w-2xl mx-auto pb-20">
      <header className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Today</h1>
          <p className="text-gray-500">{format(parseISO(todayStr), 'EEEE, MMMM d')}</p>
        </div>
        <Button onClick={() => onNavigate('log')} className="rounded-full w-12 h-12 p-0 shadow-lg">
          <Plus className="w-6 h-6" />
        </Button>
      </header>

      {/* Main Status Card */}
      <Card className="p-6 bg-gradient-to-br from-rose-500 to-pink-600 text-white border-none">
        <div className="flex flex-col items-center text-center">
          <p className="text-rose-100 font-medium mb-1 uppercase tracking-wider text-sm">Cycle Day</p>
          <div className="text-6xl font-light mb-4">{predictions.currentCycleDay}</div>
          
          <div className="grid grid-cols-2 gap-4 w-full mt-4 pt-4 border-t border-rose-400/30">
            <div>
              <p className="text-rose-200 text-xs mb-1">Next Period</p>
              <p className="font-medium">{format(parseISO(predictions.nextPeriodStartStr), 'MMM d')}</p>
            </div>
            <div>
              <p className="text-rose-200 text-xs mb-1">Ovulation</p>
              <p className="font-medium">{format(parseISO(predictions.ovulationDayStr), 'MMM d')}</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Fertile Window Alert */}
      <Card className="p-4 bg-purple-50 border-purple-100 flex items-start space-x-4">
        <div className="bg-purple-100 p-2 rounded-full text-purple-600">
          <CalendarHeart className="w-6 h-6" />
        </div>
        <div>
          <h3 className="font-medium text-purple-900">Fertile Window</h3>
          <p className="text-sm text-purple-700 mt-1">
            {format(parseISO(predictions.fertileWindowStartStr), 'MMM d')} - {format(parseISO(predictions.fertileWindowEndStr), 'MMM d')}
          </p>
        </div>
      </Card>

      {/* Advice Section */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-gray-900 flex items-center">
          <Info className="w-5 h-5 mr-2 text-rose-500" />
          Insights & Advice
        </h2>
        {advice.map((tip, index) => (
          <Card key={index} className="p-4 bg-white">
            <p className="text-gray-700 text-sm">{tip}</p>
          </Card>
        ))}
        <p className="text-xs text-gray-400 text-center mt-4">
          * This information is for educational purposes only and is not medical advice.
        </p>
      </div>
    </div>
  );
};
