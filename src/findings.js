// What the numbers say, in words. The rules are fixed, so the same numbers always give the same sentence.

import { answered } from './answers.js';
import { dayMonth, periodName, plainDate, shortDate } from './days.js';
import { family } from './stock.js';
import { amount, many, money, percent } from './words.js';

const sum = (list, value) => list.reduce((total, entry) => total + value(entry), 0);
/** A smaller change than this is called “about the same”. */
export const LEVEL = 0.02;

export const share = (now, before) => (before > 0 ? now / before - 1 : null);

/** Is the change more than the usual ups and downs? Compared with how much single receipts differ. */
export function judge(now, before) {
  if (!before || before.basis !== 'last year' || !(before.revenue > 0)) return 'unknown';
  const size = Math.abs(now.revenue - before.revenue) / Math.sqrt(now.noise + before.noise || 1);
  return size < 1.3 ? 'same' : size < 2 ? 'probably' : 'clearly';
}

/** “1 to 20 Dec 2025” */
export const span = ({ from, to }) =>
  `${dayMonth(from).split(' ')[1] === dayMonth(to).split(' ')[1] ? dayMonth(from).split(' ')[0] : dayMonth(from)} to ${plainDate(to)}`;

/** Why the gross profit changed: more receipts, more on each receipt, or more left of each sale. */
export function reasons(now, before) {
  if (!before || before.basis !== 'last year' || !(before.revenue > 0)) return null;
  const margin = now.profit - now.revenue * (before.profit / before.revenue);
  if (now.receipts === null || !before.receipts || !now.receipts) {
    const sales = (now.revenue - before.revenue) * (before.profit / before.revenue);
    return [
      { name: 'Sales', value: sales, note: 'more or fewer sales' },
      { name: 'Margin', value: margin, note: 'kept of each sale' },
    ];
  }
  const receipts = (now.receipts - before.receipts) * (before.profit / before.receipts);
  const each =
    (now.revenue / now.receipts - before.revenue / before.receipts) *
    now.receipts *
    (before.profit / before.revenue);
  const more = now.receipts - before.receipts;
  return [
    { name: 'Customers', value: receipts, note: `${Math.abs(more)} ${more < 0 ? 'fewer' : 'more'} receipts` },
    { name: 'Spend', value: each, note: 'size of each receipt' },
    { name: 'Margin', value: margin, note: 'kept of each sale' },
  ];
}

export function salesTitle(period, before, kind) {
  const name = period.partial ? `${periodName(period, kind)} so far` : periodName(period, kind);
  const moved = before && share(period.revenue, before.revenue);
  if (!before || before.basis !== 'last year' || moved === null) return `Net sales in ${name}`;
  if (Math.abs(moved) < LEVEL) return `${name}: about the same as last year`;
  return `${name}: ${percent(Math.abs(moved))} ${moved > 0 ? 'above' : 'below'} last year`;
}

export function reasonsTitle(list, total) {
  const same = list.filter((part) => part.value > 0 === total > 0);
  const first = same.sort((a, b) => Math.abs(b.value) - Math.abs(a.value))[0];
  if (!first || Math.abs(first.value) < 1) return 'Little has changed';
  const up = first.value > 0;
  return {
    Customers: up ? 'More customers made the difference' : 'Fewer customers made the difference',
    Spend: up ? 'Customers spent more each time' : 'Customers spent less each time',
    Margin: up ? 'More was kept of each sale' : 'Less was kept of each sale',
    Sales: up ? 'More sales made the difference' : 'Fewer sales made the difference',
  }[first.name];
}

export function lastDayFinding(list, currency) {
  const last = list.at(-1);
  const others = list.slice(0, -1).map((d) => d.revenue);
  const name = new Intl.DateTimeFormat('en-GB', { weekday: 'long', timeZone: 'UTC' }).format(
    new Date(Date.UTC(1899, 11, 30) + last.day * 864e5),
  );
  if (others.length < 3) return { title: `${name}: ${money(last.revenue, currency)}`, word: '', name };
  const [low, high] = [Math.min(...others), Math.max(...others)];
  const word = last.revenue > high ? 'Best' : last.revenue < low ? 'Weakest' : 'Normal';
  const title =
    word === 'Normal' ? `${name} was like the weeks before` : `${word} ${name} in ${list.length} weeks`;
  return { title, word, name, low, high };
}

export const lasts = (item) => {
  if (item.minus) return 'Count it';
  if (item.onHand === 0) return item.use > 0 ? 'Sold out' : 'None here';
  if (item.resting?.kind === 'slow') return 'Hardly sells';
  if (item.resting?.kind === 'season') return 'Out of season';
  if (!Number.isFinite(item.daysLeft)) return 'Not used lately';
  return item.daysLeft < 1 ? 'Under a day' : many(Math.floor(item.daysLeft + 0.01), 'day');
};

/** Goods to order, without those the owner has already answered about. */
export const toOrder = (shop) =>
  shop.stock
    .filter((item) => item.order && !answered(shop, 'order', item.name))
    .sort((a, b) => b.order.late - a.order.late || a.daysLeft - a.lead - (b.daysLeft - b.lead));

export const leftOver = (shop) =>
  shop.stock
    .flatMap((item) => item.lots.map((lot) => ({ item, lot, worth: (lot.tooMuch ?? 0) * lot.cost })))
    .filter(({ item, lot, worth }) => (lot.past ? lot.amount > 0.05 : worth > 0.5 && item.soon.includes(lot)))
    .sort((a, b) => b.lot.past - a.lot.past || b.worth - a.worth);

/** Sizes and colours of the same thing at the same price rise are one line. Small amounts are left out. */
export function dearer(shop) {
  const month = shop.between(shop.known - 27, shop.known).revenue;
  const found = new Map();
  for (const item of shop.stock.filter((i) => i.rise)) {
    const name = family(item.name);
    if (!found.has(name)) found.set(name, { name, supplier: item.supplier, ...item.rise, inFourWeeks: 0 });
    found.get(name).inFourWeeks += item.rise.inFourWeeks;
  }
  return [...found.values()]
    .filter((rise) => rise.inFourWeeks > month * 0.005)
    .sort((a, b) => b.inFourWeeks - a.inFourWeeks);
}

/** Goods at rest, sizes and colours together. */
export function resting(shop, kind) {
  const found = new Map();
  for (const item of shop.stock.filter((i) => i.resting?.kind === kind)) {
    const name = family(item.name);
    if (!found.has(name)) found.set(name, { name, unit: item.unit, onHand: 0, value: 0, month: 12 });
    const entry = found.get(name);
    entry.onHand += item.onHand;
    entry.value += item.value;
    entry.month = Math.min(entry.month, item.resting.month ?? 12);
  }
  return [...found.values()].sort((a, b) => b.value - a.value);
}

/** Whole amounts are added, so that the sum agrees with the lines above it. */
export const orderCost = (orders) => sum(orders, (item) => Math.round(item.order.cost));

const andMore = (list) => (list.length > 1 ? ` and ${list.length - 1} more` : '');

/** The few things that cannot wait. Each kind of trouble gets one line, the most urgent first. */
export function todoList(shop, card = null) {
  const { settings, stock } = shop;
  const { currency, today } = settings;
  const list = [];
  const add = (level, page, title, note) => list.push({ level, page, title, note });

  const left = leftOver(shop);
  const past = left.filter(({ lot }) => lot.past);
  if (past.length) {
    const [{ item, lot }] = past;
    const note = `${amount(lot.amount, item.unit)} was good until ${dayMonth(lot.bestBefore)}. Is it still on sale?`;
    add('now', 'stock', `Check ${item.name}${andMore(past)}`, note);
  }
  const minus = stock.filter((item) => item.minus);
  if (minus.length)
    add('now', 'stock', `Count ${minus[0].name}${andMore(minus)}`, 'More was used than bought');

  // What the main card already says is not said again.
  const orders = toOrder(shop).filter((item) => !card?.about.includes(item.name));
  if (orders.length) {
    const [item] = orders;
    const why = item.onHand <= 0 ? 'Sold out' : `${lasts(item)} left, ${many(item.lead, 'day')} to deliver`;
    add(
      orders.some((o) => o.order.late) ? 'now' : 'soon',
      'stock',
      `Order ${item.name}${andMore(orders)}`,
      `${why}. About ${money(orderCost(orders), currency)} in all`,
    );
  }

  const month = shop.periods('month').at(-1);
  const before = shop.compare(month);
  const lost = before && share(month.profit, before.profit);
  if (before?.basis === 'last year' && lost < -0.1 && judge(month, before) !== 'same') {
    const note = `${money(before.profit - month.profit, currency)} less gross profit so far this month`;
    add('look', 'sales', `Sales are ${percent(-share(month.revenue, before.revenue))} below last year`, note);
  }

  const soon = left.filter(({ lot }) => !lot.past);
  if (soon.length) {
    const [{ item, lot, worth }] = soon;
    const when = lot.bestBefore === today ? 'today' : `by ${shortDate(lot.bestBefore)}`;
    const note = `About ${amount(lot.tooMuch, item.unit)} would go off, worth ${money(worth, currency)}`;
    add('soon', 'stock', `Use up ${item.name} ${when}${andMore(soon)}`, note);
  }

  const rises = dearer(shop).filter((rise) => !card?.about.includes(rise.name));
  if (rises.length) {
    const [rise] = rises;
    const note =
      rise.bills > 1
        ? `${percent(rise.share)} more since ${dayMonth(rise.since)}, about ${money(rise.inFourWeeks, currency)} every four weeks`
        : `${percent(rise.share)} more on one bill, ${dayMonth(rise.since)}. Is that the new price?`;
    add('look', 'stock', `${rise.name} cost more${andMore(rises)}`, note);
  }

  const slow = resting(shop, 'slow');
  if (slow.length) {
    const note = `${money(
      sum(slow, (s) => s.value),
      currency,
    )} of goods that hardly sell`;
    add('look', 'stock', `Decide on ${slow[0].name}${andMore(slow)}`, note);
  }
  return list.slice(0, 5);
}
