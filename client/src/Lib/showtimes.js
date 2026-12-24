import { dummyDateTimeData } from '../assets/assets';

// shortcut: there are no per-movie shows in the database yet, so every movie gets the same times
const defaultTimes = ['10:00', '13:00', '16:00', '19:00', '22:00'].map((time) => ({ time, seats: [] }));

export const showtimesFor = (date) => dummyDateTimeData[date] || defaultTimes;
