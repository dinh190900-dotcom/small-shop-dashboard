// Everything about goods: what is here, how long it lasts, what to order and what will not sell.

import { parts, yearBefore } from './days.js';
import { roundUp } from './words.js';

const RECENT = 28; // days used to work out the usual daily use
const LOOK_BACK = 90; // for goods that have been sold out for a while
const ORDER_FOR = 14; // an order should last two weeks, or as long as the goods keep
const SAFETY = 1.28; // enough for nine out of ten busy spells
const EVENT_DAYS = 5; // the rush before a big day says nothing about a usual week

const NOTHING = 1e-6;
const sum = (list, value) => list.reduce((total, entry) => total + value(entry), 0);
const key = (text) => text.toLowerCase();
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

export function middle(values) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted.length ? sorted[Math.floor(sorted.length / 2)] : null;
}

/** “Wool jumper, Grey, M” belongs to “Wool jumper”. */
export const family = (name) => name.split(',')[0];

export function collectItems(shop) {
  const items = new Map();
  const add = (name) => {
    if (!items.has(key(name))) {
      items.set(key(name), {
        name,
        unit: '',
        supplier: '',
        lead: 1,
        bought: [],
        used: new Map(),
        wasted: [],
        counts: [],
      });
    }
    return items.get(key(name));
  };
  for (const row of shop.items) {
    Object.assign(add(row.item), {
      unit: row.unit,
      supplier: row.supplier,
      lead: row['days to deliver'] ?? 1,
    });
  }
  for (const row of shop.purchases) add(row.item).bought.push(row);
  for (const item of items.values()) item.bought.sort((a, b) => a.date - b.date);
  for (const row of shop.waste) add(row.item).wasted.push(row);
  for (const row of shop.counts) add(row.item).counts.push(row);
  return items;
}

/** The price of one unit on a day: what the last delivery before it cost. */
export function costOn(item, day) {
  let cost = item.bought[0] ? item.bought[0].cost / item.bought[0].amount : 0;
  for (const row of item.bought) {
    if (row.date > day) break;
    if (row.amount) cost = row.cost / row.amount;
  }
  return cost;
}

/** Stock at the end of each day. A stock count replaces everything worked out before it. */
function followStock(item, first, today) {
  const change = new Map();
  const add = (day, amount) => change.set(day, (change.get(day) ?? 0) + amount);
  for (const row of item.bought) add(row.date, row.amount);
  for (const row of item.wasted) add(row.date, -row.amount);
  for (const [day, amount] of item.used) add(day, -amount);
  const counted = new Map(item.counts.map((row) => [row.date, row.counted]));
  const levels = new Map();
  let level = 0;
  for (let day = first; day <= today; day++) {
    level = counted.get(day) ?? level + (change.get(day) ?? 0);
    levels.set(day, level);
  }
  return levels;
}

/** Old goods are used first, so what is left belongs to the newest deliveries. */
function remainingLots(item, onHand, today) {
  const lots = [];
  let left = onHand;
  for (const row of [...item.bought].reverse()) {
    if (left <= NOTHING) break;
    if (row.date > today) continue;
    const amount = Math.min(left, row.amount);
    lots.unshift({ amount, bought: row.date, bestBefore: row['best before'], cost: row.cost / row.amount });
    left -= amount;
  }
  return lots;
}

export const usedBetween = (item, from, to) => {
  let total = 0;
  for (let day = from; day <= to; day++) total += item.used.get(day) ?? 0;
  return total;
};

const nearEvent = (events, day) => events.some((e) => day <= e.date && day >= e.date - EVENT_DAYS);

/** Usual use in a day, and how much it changes from day to day. Three kinds of days are left out or cut:
 * days without stock, days just before a big day, and one-off orders of more than three times the usual. */
function usualUse(item, levels, first, today, events) {
  const days = [];
  const from = Math.max(first, today - LOOK_BACK);
  for (let day = today; day >= from && days.length < RECENT; day--) {
    const amount = item.used.get(day) ?? 0;
    if (nearEvent(events, day) || (amount <= 0 && (levels.get(day - 1) ?? 0) <= NOTHING)) continue;
    days.push(Math.max(0, amount));
  }
  const selling = days.filter((amount) => amount > 0);
  if (selling.length < 2) return { use: 0, spread: 0, sellingDays: selling.length };
  const top = 3 * middle(selling);
  const cut = days.map((amount) => Math.min(amount, top));
  const use = sum(cut, (amount) => amount) / cut.length;
  const spread = Math.sqrt(sum(cut, (amount) => (amount - use) ** 2) / cut.length);
  return { use, spread, sellingDays: selling.length };
}

/** How the weeks after a delivery compared with the weeks before it, a year ago. It only ever lowers an
 * order: winter coats that arrive in January should not be bought at the pace of December. */
function seasonAhead(relatives, first, today, lead, events) {
  const then = yearBefore(today);
  if (then - RECENT < first) return 1;
  const daily = (from, to) => {
    let [used, days] = [0, 0];
    for (let day = from; day <= to; day++) {
      if (nearEvent(events, day)) continue;
      days++;
      used += sum(relatives, (item) => item.used.get(day) ?? 0);
    }
    return { used, daily: days ? used / days : 0 };
  };
  const before = daily(then - RECENT + 1, then);
  if (before.used < 10) return 1;
  return clamp(daily(then + lead, then + lead + ORDER_FOR - 1).daily / before.daily, 0.3, 1);
}

/** The next big day within a month, together with the same day a year ago. */
export function nextEvent(events, first, start) {
  const coming = events
    .filter((e) => e.date >= start && e.date - start < 30)
    .sort((a, b) => a.date - b.date)[0];
  if (!coming) return null;
  const last = events.find(
    (e) => key(e.event) === key(coming.event) && coming.date - e.date > 300 && coming.date - e.date < 430,
  );
  if (!last || last.date - 7 < first) return null;
  const days = Math.min(coming.date - start + 1, 7);
  return { name: coming.event, date: coming.date, days, lastDate: last.date };
}

/** Goes through the days up to the big day, using the lots while they keep. Gives what is missing. */
function eventNeed(item, lots, event, start) {
  const lastYear = usedBetween(item, event.lastDate - event.days + 1, event.lastDate);
  const left = lots.map((lot) => ({ ...lot }));
  let short = 0;
  for (let i = Math.max(0, event.date - event.days + 1 - start); start + i <= event.date; i++) {
    const day = start + i;
    let need = Math.max(0, item.used.get(event.lastDate - (event.date - day)) ?? 0);
    for (const lot of left) {
      if (lot.bestBefore && lot.bestBefore < day) continue;
      const taken = Math.min(lot.amount, need);
      lot.amount -= taken;
      need -= taken;
    }
    short += need;
  }
  return { lastYear, short };
}

/** One amount per item: the larger of a usual order and what the big day needs. */
function orderFor(item, facts, { today, start, event }) {
  const { use, spread, sellable, daysLeft, keeps, season, lots } = facts;
  const wait = item.lead + 1;
  const safe = (daily) => daily * wait + SAFETY * spread * Math.sqrt(wait);
  let usual = 0;
  if (use > 0 && sellable < safe(use)) {
    const enough = use * season * Math.min(ORDER_FOR + item.lead, keeps ?? Infinity);
    usual = Math.max(0, Math.max(safe(use * season), enough) - sellable);
  }
  const big = event && start + item.lead <= event.date ? eventNeed(item, lots, event, start) : null;
  // Rounded here, so that the money belongs to the pieces on the page.
  const amount = roundUp(Math.max(usual, big?.short ?? 0), item.unit);
  if (amount < (Number.isInteger(item.bought[0]?.amount) ? 0.5 : 0.05)) return null;
  const forEvent = big && big.short >= usual;
  return {
    amount,
    cost: amount * facts.cost,
    late: daysLeft < item.lead,
    by: today + Math.max(0, Math.floor(daysLeft - item.lead)),
    arrives: today + Math.max(0, Math.floor(daysLeft - item.lead)) + item.lead,
    event: big?.short > 0.5 ? { name: event.name, lastYear: big.lastYear, days: event.days } : null,
    parts: Boolean(forEvent && keeps && keeps < event.date - start),
  };
}

/** Goods that do not sell now: slow, or only waiting for their season? Last year tells the difference. */
function resting(item, onHand, use, quiet, { first, today, slowDays }) {
  const firstBought = item.bought[0]?.date ?? today;
  const still = quiet > slowDays || onHand / Math.max(use, 1e-9) > 180;
  if (onHand <= 0 || today - firstBought <= slowDays || !still) return null;
  const then = yearBefore(today);
  if (then < first || usedBetween(item, then + 1, then + 180) < onHand) return { kind: 'slow' };
  const wanted = usedBetween(item, then + 1, then + 180) / 10;
  let [day, sold] = [then, 0];
  while (sold < wanted) sold += item.used.get(++day) ?? 0;
  return { kind: 'season', month: parts(day).month };
}

/** When a supplier asks more: the price now against the middle price of two to six months ago. */
function priceRise(item, today, limit, use) {
  const priced = item.bought.filter((row) => row.date <= today && row.amount);
  const latest = priced.at(-1);
  if (!latest || today - latest.date > 60) return null;
  const price = (row) => row.cost / row.amount;
  const was = middle(priced.filter((r) => r.date <= today - 60 && r.date >= today - 180).map(price));
  const now = price(latest);
  if (!was || now / was - 1 < limit) return null;
  let since = latest.date;
  for (const row of [...priced].reverse()) {
    if (price(row) < (was + now) / 2) break;
    since = row.date;
  }
  return { now, was, since, share: now / was - 1, inFourWeeks: (now - was) * use * RECENT };
}

/** Everything the pages need to know about one item. */
export function describeItem(item, view) {
  const { today, start, first, events, warnDays } = view;
  const levels = followStock(item, first, today);
  const exact = levels.get(today) ?? 0;
  const onHand = Math.abs(exact) < NOTHING ? 0 : exact;
  const lots = remainingLots(item, onHand, today);
  const cost = costOn(item, today);
  const usual = usualUse(item, levels, first, today, events);
  let { use } = usual;
  if (onHand <= 0) {
    // Tulips in summer are not “sold out”. Last year's sales in the coming weeks tell the difference.
    const then = yearBefore(today);
    if (first <= then) use = Math.max(0, Math.min(use, usedBetween(item, then, then + RECENT - 1) / RECENT));
  }

  let spoken = 0; // sold from older lots first
  for (const lot of [...lots].sort((a, b) => (a.bestBefore ?? Infinity) - (b.bestBefore ?? Infinity))) {
    lot.past = Boolean(lot.bestBefore && lot.bestBefore < start);
    if (!lot.bestBefore) continue;
    const canSell = lot.past ? 0 : Math.max(0, use * (lot.bestBefore - start + 1) - spoken);
    spoken += Math.min(lot.amount, canSell);
    lot.tooMuch = Math.max(0, lot.amount - canSell);
  }
  const good = lots.filter((lot) => !lot.past);
  const sellable = sum(good, (lot) => lot.amount - (lot.tooMuch ?? 0));
  const daysLeft = onHand <= 0 ? 0 : use > 0 ? sellable / use : good.length ? Infinity : 0;
  const keeps = middle(
    item.bought.filter((row) => row['best before']).map((row) => row['best before'] - row.date),
  );
  const season = seasonAhead(item.relatives ?? [item], first, today, item.lead, events);
  const sold = [...item.used].filter(([day, amount]) => amount > 0 && day <= today).map(([day]) => day);
  const quiet = today - Math.max(sold.length ? Math.max(...sold) : -Infinity, item.bought[0]?.date ?? today);
  const minus = onHand < 0;
  let emptyDays = 0;
  while (today - emptyDays >= first && (levels.get(today - emptyDays) ?? 0) <= NOTHING) emptyDays++;

  const facts = { use, spread: usual.spread, sellable, daysLeft, keeps, season, lots: good, cost };
  return {
    name: item.name,
    unit: item.unit,
    supplier: item.supplier,
    lead: item.lead,
    onHand,
    use,
    sellingDays: usual.sellingDays,
    daysLeft,
    spoils: use > 0 ? sum(good, (lot) => lot.tooMuch ?? 0) / use : 0,
    cost,
    value: Math.max(0, onHand) * cost,
    lots,
    soon: lots.filter((lot) => lot.bestBefore && lot.bestBefore - today <= warnDays),
    order: minus ? null : orderFor(item, facts, view),
    resting: resting(item, onHand, use, quiet, view),
    quiet,
    rise: priceRise(item, today, view.priceRise, use),
    minus,
    emptyDays: onHand <= 0 && use > 0 ? emptyDays : 0,
    levels,
  };
}
