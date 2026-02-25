/**
 * Date utility helpers using date-fns.
 * All events are stored in UTC; display in local timezone.
 */

import {
  format,
  parseISO,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameDay,
  isToday,
  addDays,
  addWeeks,
  addMonths,
  subDays,
  subWeeks,
  subMonths,
  differenceInMinutes,
  setHours,
  setMinutes,
  startOfDay,
  endOfDay,
  isBefore,
  isAfter,
} from 'date-fns';

export {
  format,
  parseISO,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameDay,
  isToday,
  addDays,
  addWeeks,
  addMonths,
  subDays,
  subWeeks,
  subMonths,
  differenceInMinutes,
  setHours,
  setMinutes,
  startOfDay,
  endOfDay,
  isBefore,
  isAfter,
};

/**
 * Get the days grid for a monthly calendar view.
 * Pads with days from previous/next month so the grid is always 6*7.
 */
export function getMonthDays(date) {
  const monthStart = startOfMonth(date);
  const monthEnd = endOfMonth(date);
  const calStart = startOfWeek(monthStart, { weekStartsOn: 0 });
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });
  return eachDayOfInterval({ start: calStart, end: calEnd });
}

/**
 * Get the 7 days for a weekly calendar view (Sun–Sat).
 */
export function getWeekDays(date) {
  const weekStart = startOfWeek(date, { weekStartsOn: 0 });
  const weekEnd = endOfWeek(date, { weekStartsOn: 0 });
  return eachDayOfInterval({ start: weekStart, end: weekEnd });
}

/**
 * Format a time range like "9:00 AM – 9:30 AM".
 */
export function formatTimeRange(startISO, endISO) {
  const s = parseISO(startISO);
  const e = parseISO(endISO);
  return `${format(s, 'h:mm a')} – ${format(e, 'h:mm a')}`;
}

/**
 * Convert a local Date to a UTC ISO string for API calls.
 */
export function toUTCISO(date) {
  return date.toISOString();
}

/**
 * Given a date and "HH:MM" string, return a Date in local time with those hours/minutes.
 */
export function setTimeOnDate(date, timeStr) {
  const [hStr, mStr] = timeStr.split(':');
  return setMinutes(setHours(new Date(date), parseInt(hStr, 10)), parseInt(mStr, 10));
}

/**
 * Format a Date to "HH:MM" (24-hour, local time) for <input type="time">.
 */
export function toTimeInput(date) {
  return format(date, 'HH:mm');
}

/**
 * Format a Date to "YYYY-MM-DD" for <input type="date">.
 */
export function toDateInput(date) {
  return format(date, 'yyyy-MM-dd');
}

/** Hours array [0..23] for time grid */
export const HOURS = Array.from({ length: 24 }, (_, i) => i);

/** Short day names */
export const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const DAY_NAMES_FULL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
