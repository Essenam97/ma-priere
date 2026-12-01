import type { TimeOfDay } from './types';

export function formatTime({ hour, minute }: TimeOfDay): string {
  return `${hour} h ${String(minute).padStart(2, '0')}`;
}

export function timeToDate(time: TimeOfDay): Date {
  const date = new Date();
  date.setHours(time.hour, time.minute, 0, 0);
  return date;
}
