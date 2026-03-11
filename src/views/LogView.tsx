import React, { useState, useEffect } from 'react';
import { useAppContext } from '../store';
import { Card, Button, Input, Select } from '../components/ui';
import { DailyLog, PeriodFlow, CervicalMucus } from '../types';
import { format, parseISO } from 'date-fns';
import { ArrowLeft, Save, Trash2 } from 'lucide-react';

const SYMPTOMS_LIST = [
  'Cramps', 'Fatigue', 'Headache', 'Bloating', 'Acne', 'Mood Swings', 'Breast Tenderness', 'Nausea'
];

export const LogView: React.FC<{ date: string; onBack: () => void }> = ({ date, onBack }) => {
  const { logs, updateLog, deleteLog } = useAppContext();
  const existingLog = logs[date];

  const [log, setLog] = useState<Partial<DailyLog>>({
    date,
    symptoms: [],
    ...existingLog,
  });

  useEffect(() => {
    setLog({ date, symptoms: [], ...logs[date] });
  }, [date, logs]);

  const handleSave = () => {
    updateLog(date, log);
    onBack();
  };

  const handleDelete = () => {
    if (window.confirm('Delete log for this day?')) {
      deleteLog(date);
      onBack();
    }
  };

  const toggleSymptom = (symptom: string) => {
    setLog(prev => {
      const symptoms = prev.symptoms || [];
      return {
        ...prev,
        symptoms: symptoms.includes(symptom)
          ? symptoms.filter(s => s !== symptom)
          : [...symptoms, symptom]
      };
    });
  };

  return (
    <div className="max-w-md mx-auto pb-20 space-y-6">
      <header className="flex items-center justify-between mb-6">
        <Button variant="ghost" onClick={onBack} className="p-2 -ml-2">
          <ArrowLeft className="w-6 h-6" />
        </Button>
        <h1 className="text-xl font-bold text-gray-900">
          {format(parseISO(date), 'MMMM d, yyyy')}
        </h1>
        <div className="w-10"></div> {/* Spacer for alignment */}
      </header>

      <Card className="p-6 space-y-6">
        {/* Period Flow */}
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-3">Period Flow</h3>
          <div className="grid grid-cols-4 gap-2">
            {(['spotting', 'light', 'medium', 'heavy'] as PeriodFlow[]).map(flow => (
              <button
                key={flow}
                onClick={() => setLog({ ...log, periodFlow: log.periodFlow === flow ? undefined : flow })}
                className={`py-2 px-1 rounded-lg text-xs font-medium capitalize transition-colors border
                  ${log.periodFlow === flow 
                    ? 'bg-rose-500 text-white border-rose-500' 
                    : 'bg-white text-gray-600 border-gray-200 hover:bg-rose-50'}`}
              >
                {flow}
              </button>
            ))}
          </div>
        </div>

        {/* Symptoms */}
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-3">Symptoms</h3>
          <div className="flex flex-wrap gap-2">
            {SYMPTOMS_LIST.map(symptom => {
              const isActive = log.symptoms?.includes(symptom);
              return (
                <button
                  key={symptom}
                  onClick={() => toggleSymptom(symptom)}
                  className={`py-1.5 px-3 rounded-full text-xs font-medium transition-colors border
                    ${isActive 
                      ? 'bg-purple-500 text-white border-purple-500' 
                      : 'bg-white text-gray-600 border-gray-200 hover:bg-purple-50'}`}
                >
                  {symptom}
                </button>
              );
            })}
          </div>
        </div>

        {/* Temperature */}
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-3">Basal Body Temperature (°C)</h3>
          <Input
            type="number"
            step="0.01"
            placeholder="e.g. 36.5"
            value={log.temperature === undefined || Number.isNaN(log.temperature) ? '' : log.temperature}
            onChange={(e) => setLog({ ...log, temperature: e.target.value ? parseFloat(e.target.value) : undefined })}
          />
        </div>

        {/* Cervical Mucus */}
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-3">Cervical Mucus</h3>
          <Select
            value={log.cervicalMucus || ''}
            onChange={(e) => setLog({ ...log, cervicalMucus: e.target.value as CervicalMucus || undefined })}
          >
            <option value="">None / Not observed</option>
            <option value="dry">Dry</option>
            <option value="sticky">Sticky</option>
            <option value="creamy">Creamy</option>
            <option value="egg_white">Egg White (Highly Fertile)</option>
          </Select>
        </div>

        {/* Notes */}
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-3">Notes</h3>
          <textarea
            className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 min-h-[100px]"
            placeholder="Any other observations..."
            value={log.notes || ''}
            onChange={(e) => setLog({ ...log, notes: e.target.value })}
          />
        </div>

        <div className="flex gap-4 pt-4 border-t border-gray-100">
          <Button onClick={handleSave} className="flex-1 flex items-center justify-center">
            <Save className="w-4 h-4 mr-2" /> Save Log
          </Button>
          {existingLog && (
            <Button variant="outline" onClick={handleDelete} className="text-red-500 border-red-200 hover:bg-red-50">
              <Trash2 className="w-4 h-4" />
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
};
