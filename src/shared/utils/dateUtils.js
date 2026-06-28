import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  startOfDay,
  endOfDay,
  eachDayOfInterval,
  addMonths,
  subMonths,
  subDays,
  addWeeks,
  subWeeks,
  isSameDay,
  isSameMonth,
  isToday,
  isYesterday,
  isPast,
  differenceInDays,
  formatDistanceToNow,
} from 'date-fns';

export {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  startOfDay,
  endOfDay,
  eachDayOfInterval,
  addMonths,
  subMonths,
  subDays,
  addWeeks,
  subWeeks,
  isSameDay,
  isSameMonth,
  isToday,
  isYesterday,
  isPast,
  differenceInDays,
  formatDistanceToNow,
};

export const getMonthDays = (date) => {
  const start = startOfWeek(startOfMonth(date), { weekStartsOn: 1 });
  const end = endOfWeek(endOfMonth(date), { weekStartsOn: 1 });
  return eachDayOfInterval({ start, end });
};

export const getWeekDays = (date) => {
  const start = startOfWeek(date, { weekStartsOn: 1 });
  const end = endOfWeek(date, { weekStartsOn: 1 });
  return eachDayOfInterval({ start, end });
};

export const formatDate = (date, fmt = 'MMM d, yyyy') =>
  date ? format(new Date(date), fmt) : '';

export const formatRelative = (date) =>
  date ? formatDistanceToNow(new Date(date), { addSuffix: true }) : '';

export const isOverdue = (dueDate) =>
  dueDate && isPast(new Date(dueDate)) && !isToday(new Date(dueDate));

export const getDaysUntil = (date) =>
  date ? differenceInDays(new Date(date), new Date()) : null;
