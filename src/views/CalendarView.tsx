import React, { useState, useMemo } from 'react';
import { useAppContext } from '../store';
import { Card, Button } from '../components/ui';
import { calculatePredictions } from '../utils/cycleCalculations';
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  parseISO,
  isWithinInterval,
} from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export const CalendarView: React.FC<{ onDateSelect: (date: string) => void }> = ({ onDateSelect }) => {
  const { profile, logs } = useAppContext();
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const predictions = useMemo(() => {
    if (!profile) return null;
    return calculatePredictions(profile, logs);
  }, [profile, logs]);

  const daysInMonth = eachDayOfInterval({
    start: startOfMonth(currentMonth),
    end: endOfMonth(currentMonth),
  });

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  if (!profile || !predictions) return null;

  const fertileStart = parseISO(predictions.fertileWindowStartStr);
  const fertileEnd = parseISO(predictions.fertileWindowEndStr);
  const ovulation = parseISO(predictions.ovulationDayStr);
  const nextPeriod = parseISO(predictions.nextPeriodStartStr);
  const lastPeriod = parseISO(predictions.lastPeriodStartStr);

  return (
    <div className="max-w-md mx-auto pb-20">
      <Card className="p-4 bg-white">
        <div className="flex justify-between items-center mb-6">
          <Button variant="ghost" onClick={prevMonth} className="p-2">
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <h2 className="text-lg font-semibold text-gray-900">
            {format(currentMonth, 'MMMM yyyy')}
          </h2>
          <Button variant="ghost" onClick={nextMonth} className="p-2">
            <ChevronRight className="w-5 h-5" />
          </Button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center mb-2">
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => (
            <div key={i} className="text-xs font-medium text-gray-400">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {daysInMonth.map((day, i) => {
            const dateStr = format(day, 'yyyy-MM-dd');
            const isCurrentMonth = isSameMonth(day, currentMonth);
            const isToday = isSameDay(day, new Date());
            
            // Determine status
            const isFertile = isWithinInterval(day, { start: fertileStart, end: fertileEnd });
            const isOvulation = isSameDay(day, ovulation);
            const isNextPeriod = isSameDay(day, nextPeriod);
            const isLastPeriod = isSameDay(day, lastPeriod);
            const hasLog = !!logs[dateStr];

            let bgClass = 'bg-transparent';
            let textClass = 'text-gray-700';
            let borderClass = 'border-transparent';

            if (isOvulation) {
              bgClass = 'bg-purple-500';
              textClass = 'text-white font-bold';
            } else if (isFertile) {
              bgClass = 'bg-purple-100';
              textClass = 'text-purple-700';
            } else if (isNextPeriod || isLastPeriod) {
              bgClass = 'bg-rose-100';
              textClass = 'text-rose-700';
              borderClass = 'border-rose-300';
            } else if (hasLog) {
              bgClass = 'bg-gray-100';
            }

            if (isToday) {
              borderClass = 'border-gray-900';
            }

            return (
              <button
                key={dateStr}
                onClick={() => onDateSelect(dateStr)}
                className={`
                  aspect-square flex items-center justify-center rounded-full text-sm
                  transition-all border-2
                  ${isCurrentMonth ? '' : 'opacity-30'}
                  ${bgClass} ${textClass} ${borderClass}
                  hover:ring-2 hover:ring-offset-1 hover:ring-rose-200
                `}
              >
                {format(day, 'd')}
                {hasLog && !isOvulation && !isFertile && !isNextPeriod && !isLastPeriod && (
                  <span className="absolute bottom-1 w-1 h-1 bg-gray-400 rounded-full"></span>
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-6 grid grid-cols-2 gap-2 text-xs text-gray-600">
          <div className="flex items-center"><div className="w-3 h-3 rounded-full bg-rose-100 mr-2"></div> Period</div>
          <div className="flex items-center"><div className="w-3 h-3 rounded-full bg-purple-100 mr-2"></div> Fertile Window</div>
          <div className="flex items-center"><div className="w-3 h-3 rounded-full bg-purple-500 mr-2"></div> Ovulation</div>
          <div className="flex items-center"><div className="w-3 h-3 rounded-full bg-gray-100 mr-2"></div> Logged Data</div>
        </div>
      </Card>
    </div>
  );
};
