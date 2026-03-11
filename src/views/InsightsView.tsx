import React, { useMemo } from 'react';
import { useAppContext } from '../store';
import { Card } from '../components/ui';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { format, parseISO, subMonths, isAfter } from 'date-fns';
import { Activity, Thermometer } from 'lucide-react';
import { DailyLog } from '../types';

export const InsightsView: React.FC = () => {
  const { logs, profile } = useAppContext();

  const temperatureData = useMemo(() => {
    const threeMonthsAgo = subMonths(new Date(), 3);
    return (Object.values(logs) as DailyLog[])
      .filter(log => log.temperature && isAfter(parseISO(log.date), threeMonthsAgo))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .map(log => ({
        date: format(parseISO(log.date), 'MMM d'),
        temp: log.temperature,
      }));
  }, [logs]);

  const symptomFrequency = useMemo(() => {
    const counts: Record<string, number> = {};
    (Object.values(logs) as DailyLog[]).forEach(log => {
      log.symptoms?.forEach(s => {
        counts[s] = (counts[s] || 0) + 1;
      });
    });
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5); // Top 5 symptoms
  }, [logs]);

  return (
    <div className="max-w-2xl mx-auto pb-20 space-y-6">
      <header className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Insights</h1>
        <p className="text-gray-500">Your cycle trends and patterns</p>
      </header>

      <div className="grid grid-cols-2 gap-4">
        <Card className="p-4 bg-rose-50 border-rose-100">
          <div className="flex items-center text-rose-600 mb-2">
            <Activity className="w-5 h-5 mr-2" />
            <h3 className="font-medium">Avg Cycle</h3>
          </div>
          <p className="text-2xl font-bold text-rose-900">{profile?.avgCycleLength} <span className="text-sm font-normal text-rose-600">days</span></p>
        </Card>
        <Card className="p-4 bg-purple-50 border-purple-100">
          <div className="flex items-center text-purple-600 mb-2">
            <Activity className="w-5 h-5 mr-2" />
            <h3 className="font-medium">Avg Period</h3>
          </div>
          <p className="text-2xl font-bold text-purple-900">{profile?.avgPeriodDuration} <span className="text-sm font-normal text-purple-600">days</span></p>
        </Card>
      </div>

      <Card className="p-6">
        <div className="flex items-center mb-6">
          <Thermometer className="w-5 h-5 mr-2 text-gray-500" />
          <h2 className="text-lg font-semibold text-gray-900">Basal Body Temperature</h2>
        </div>
        {temperatureData.length > 2 ? (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={temperatureData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} dy={10} />
                <YAxis domain={['dataMin - 0.2', 'dataMax + 0.2']} axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} dx={-10} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ color: '#e11d48' }}
                />
                <Line type="monotone" dataKey="temp" stroke="#e11d48" strokeWidth={3} dot={{ r: 4, fill: '#e11d48', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-32 flex items-center justify-center text-gray-400 text-sm bg-gray-50 rounded-xl">
            Not enough temperature data to show trends.
          </div>
        )}
      </Card>

      <Card className="p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">Top Symptoms</h2>
        {symptomFrequency.length > 0 ? (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={symptomFrequency} layout="vertical" margin={{ left: 40 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f3f4f6" />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#4b5563' }} width={100} />
                <Tooltip cursor={{ fill: '#f3f4f6' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="count" fill="#a855f7" radius={[0, 4, 4, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-32 flex items-center justify-center text-gray-400 text-sm bg-gray-50 rounded-xl">
            No symptoms logged yet.
          </div>
        )}
      </Card>
    </div>
  );
};
