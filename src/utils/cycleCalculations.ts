import { addDays, differenceInDays, format, parseISO, subDays, isWithinInterval, startOfDay } from 'date-fns';
import { UserProfile, DailyLog } from '../types';

export const getTodayStr = () => format(new Date(), 'yyyy-MM-dd');

export const calculatePredictions = (profile: UserProfile, logs: Record<string, DailyLog>) => {
  if (!profile) return null;

  // Find the most recent period start date from logs, or fallback to profile
  const loggedPeriodStarts = Object.values(logs)
    .filter(log => log.periodFlow)
    .map(log => log.date)
    .sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

  // A simple heuristic: if a logged period is more than 10 days after the previous one, it's a new cycle.
  // For simplicity, let's just use the latest logged period start date or the profile's last period start date.
  let lastPeriodStartStr = profile.lastPeriodStartDate;
  if (loggedPeriodStarts.length > 0) {
    // Group consecutive days to find the start of the latest period
    let currentPeriodStart = loggedPeriodStarts[0];
    for (let i = 1; i < loggedPeriodStarts.length; i++) {
      const diff = differenceInDays(parseISO(loggedPeriodStarts[i - 1]), parseISO(loggedPeriodStarts[i]));
      if (diff === 1) {
        currentPeriodStart = loggedPeriodStarts[i];
      } else {
        break;
      }
    }
    // Only use logged period if it's newer than profile's last period start
    if (new Date(currentPeriodStart) > new Date(profile.lastPeriodStartDate)) {
      lastPeriodStartStr = currentPeriodStart;
    }
  }

  const lastPeriodStart = parseISO(lastPeriodStartStr);
  const nextPeriodStart = addDays(lastPeriodStart, profile.avgCycleLength);
  const ovulationDay = subDays(nextPeriodStart, 14); // Luteal phase is typically 14 days
  const fertileWindowStart = subDays(ovulationDay, 5);
  const fertileWindowEnd = addDays(ovulationDay, 1);

  const today = startOfDay(new Date());
  const currentCycleDay = differenceInDays(today, lastPeriodStart) + 1;

  return {
    lastPeriodStartStr,
    nextPeriodStartStr: format(nextPeriodStart, 'yyyy-MM-dd'),
    ovulationDayStr: format(ovulationDay, 'yyyy-MM-dd'),
    fertileWindowStartStr: format(fertileWindowStart, 'yyyy-MM-dd'),
    fertileWindowEndStr: format(fertileWindowEnd, 'yyyy-MM-dd'),
    currentCycleDay,
  };
};

export const getAdvice = (profile: UserProfile, predictions: ReturnType<typeof calculatePredictions>, todayStr: string) => {
  if (!predictions) return [];

  const advice: string[] = [];
  const today = parseISO(todayStr);
  const ovulation = parseISO(predictions.ovulationDayStr);
  const fertileStart = parseISO(predictions.fertileWindowStartStr);
  const fertileEnd = parseISO(predictions.fertileWindowEndStr);
  const nextPeriod = parseISO(predictions.nextPeriodStartStr);

  const daysToOvulation = differenceInDays(ovulation, today);
  const daysToPeriod = differenceInDays(nextPeriod, today);

  if (isWithinInterval(today, { start: fertileStart, end: fertileEnd })) {
    advice.push("You are currently in your fertile window.");
    if (profile.goal === 'conceive') {
      advice.push("This is the best time to try to conceive.");
    }
    if (daysToOvulation === 0) {
      advice.push("Today is your estimated ovulation day.");
    } else if (daysToOvulation > 0) {
      advice.push(`Ovulation is likely in ${daysToOvulation} day(s).`);
    }
  } else if (daysToPeriod > 0 && daysToPeriod <= 3) {
    advice.push(`Your period is expected in ${daysToPeriod} day(s).`);
    advice.push("Consider carrying supplies and tracking any PMS symptoms.");
  } else if (daysToPeriod <= 0 && daysToPeriod > -5) {
    advice.push("Your period should be starting soon or has already started.");
  }

  // General lifestyle advice
  advice.push("Remember to stay hydrated and get 7-8 hours of sleep.");
  advice.push("Logging your basal body temperature daily improves ovulation predictions.");

  return advice;
};
