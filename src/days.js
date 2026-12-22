// A day is a whole number, the same one Excel uses, so days can be added and compared like numbers.

const EPOCH = Date.UTC(1899, 11, 30);
const toDate = (day) => new Date(EPOCH + day * 864e5);

export const makeDay = (year, month, date) => Math.round((Date.UTC(year, month - 1, date) - EPOCH) / 864e5);

export function parts(day) {
  const date = toDate(day);
  return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, date: date.getUTCDate() };
}

/** Monday is 0. */
export const weekday = (day) => (toDate(day).getUTCDay() + 6) % 7;

export function realToday() {
  const now = new Date();
  return makeDay(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

/** The same date a year earlier. 29 February becomes 28 February. */
export function yearBefore(day) {
  const { year, month, date } = parts(day);
  return month === 2 && date === 29 ? makeDay(year - 1, 2, 28) : makeDay(year - 1, month, date);
}

export function periodOf(day, kind) {
  if (kind === 'week') return { from: day - weekday(day), to: day - weekday(day) + 6 };
  const { year, month } = parts(day);
  const first = kind === 'quarter' ? month - ((month - 1) % 3) : month;
  const length = kind === 'quarter' ? 3 : 1;
  return { from: makeDay(year, first, 1), to: makeDay(year, first + length, 1) - 1 };
}

const format = (options) => {
  const formatter = new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'UTC' });
  return (day) => formatter.format(toDate(day));
};
export const longDate = format({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
export const shortDate = format({ weekday: 'short', day: 'numeric', month: 'short' });
export const plainDate = format({ day: 'numeric', month: 'short', year: 'numeric' });
export const dayMonth = format({ day: 'numeric', month: 'short' });
export const monthName = format({ month: 'short', year: 'numeric' });
export const monthOnly = format({ month: 'short' });

export function periodName({ from, ends }, kind) {
  if (kind === 'week') return `${dayMonth(from)} to ${plainDate(ends)}`;
  if (kind === 'month') return monthName(from);
  const { year, month } = parts(from);
  return `Q${(month + 2) / 3} ${year}`;
}

const MONTHS = Array.from({ length: 12 }, (_, i) => makeDay(2026, i + 1, 1));
export const nameOfMonth = (month) => format({ month: 'long' })(MONTHS[month - 1]);
export const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
