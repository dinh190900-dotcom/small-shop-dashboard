// The sums about sales, and the shop as a whole. Nothing here knows what kind of shop it is or draws anything.

import { periodOf, realToday, weekday, yearBefore } from './days.js';
import { collectItems, costOn, describeItem, family, middle, nextEvent } from './stock.js';

const HOURS_FROM = 84; // busy hours come from the last twelve weeks
const sum = (list, value) => list.reduce((total, entry) => total + value(entry), 0);
const key = (text) => text.toLowerCase();
export const fullName = (product, option) => (option ? `${product}, ${option}` : product);

/** What one sold product takes from stock. Without a recipe, the product itself is the item in stock. */
function makeRecipes(shop) {
  const recipes = new Map();
  for (const line of shop.recipes) {
    const name = key(fullName(line.product, line.option));
    if (!recipes.has(name)) recipes.set(name, []);
    recipes.get(name).push({ item: key(line.item), amount: line['amount for one'] });
  }
  return (product, option) => {
    const name = key(fullName(product, option));
    return recipes.get(name) ?? recipes.get(key(product)) ?? [{ item: name, amount: 1 }];
  };
}

/** Rows that can be read but look wrong. */
function oddRows(shop, stock, items, today) {
  const odd = [];
  const listed = new Map(shop.products.map((p) => [key(fullName(p.product, p.option)), p]));
  const costs = new Map(
    [...items].map(([name, item]) => [
      name,
      middle(item.bought.filter((r) => r.amount).map((r) => r.cost / r.amount)),
    ]),
  );
  const seen = new Set();
  for (const row of shop.sales) {
    const name = fullName(row.product, row.option);
    const product = listed.get(key(name));
    const add = (why) => odd.push({ sheet: 'Sales', row: row.row, why: `${name}: ${why}` });
    if (row.date > today) add('the date is in the future');
    if (listed.size && !product) add('not in the sheet Products');
    else if (product?.price && Math.abs(row.price / product.price - 1) > 0.5)
      add('the price is far from the usual one');
    if (row.receipt) {
      const twice = [row.date, row.receipt, name, row.quantity].join('|');
      if (seen.has(twice)) add('may be entered twice');
      seen.add(twice);
    }
  }
  for (const row of shop.purchases) {
    const times = row.cost / row.amount / costs.get(key(row.item));
    if (row.date > today)
      odd.push({ sheet: 'Purchases', row: row.row, why: `${row.item}: the date is in the future` });
    if (times > 3 || times < 1 / 3)
      odd.push({ sheet: 'Purchases', row: row.row, why: `${row.item}: the cost is far from the usual one` });
  }
  for (const entry of stock.filter((s) => s.minus)) {
    const why = `${entry.name}: more was used than bought. Please count it`;
    odd.push({ sheet: 'Purchases', row: null, why });
  }
  return [...shop.skipped, ...odd];
}

/** The file is complete up to this day. Days after the last sale only count when the shop is usually closed
 * then: a quiet Sunday is no gap, but a week without rows was not typed in yet. */
function knownUntil(days, lastSale, today) {
  let day = lastSale;
  while (day < today && [1, 2, 3, 4].every((weeks) => !days.has(day + 1 - 7 * weeks))) day++;
  return day < today - 6 ? lastSale : day;
}

export function analyse(shop) {
  const { settings } = shop;
  const { today } = settings;
  const past = (rows) => rows.filter((row) => row.date <= today);
  const sales = past(shop.sales);
  const purchases = past(shop.purchases);
  const recipeOf = makeRecipes(shop);
  const items = collectItems(shop);
  const first = Math.min(...sales.map((r) => r.date), ...purchases.map((r) => r.date), today);
  const firstSale = Math.min(...sales.map((r) => r.date), today);
  const lastSale = Math.max(...sales.map((r) => r.date), firstSale);
  const known = knownUntil(new Set(sales.map((r) => r.date)), lastSale, today);
  const start = known + 1; // the first day that is not in the file yet
  const hasReceipts = sales.some((row) => row.receipt);

  const costs = new Map();
  const costAt = (name, day) => {
    const place = `${name}|${day}`;
    if (!costs.has(place)) costs.set(place, items.has(name) ? costOn(items.get(name), day) : 0);
    return costs.get(place);
  };
  const lines = sales.map((row) => {
    let cost = 0;
    let known = true;
    for (const part of recipeOf(row.product, row.option)) {
      const item = items.get(part.item);
      const amount = part.amount * row.quantity;
      if (!item?.bought.length) known = false;
      if (!item) continue;
      item.used.set(row.date, (item.used.get(row.date) ?? 0) + amount);
      item.largest.set(row.date, Math.max(item.largest.get(row.date) ?? 0, amount));
      cost += amount * costAt(part.item, row.date);
    }
    const receipt = `${row.date}|${row.receipt || row.row}`;
    return { ...row, receipt, total: row.quantity * row.price, cost, known };
  });
  const wasteLines = past(shop.waste).map((row) => ({
    ...row,
    cost: row.amount * costAt(key(row.item), row.date),
  }));

  for (const item of items.values())
    item.relatives = [...items.values()].filter((other) => family(other.name) === family(item.name));
  const event = nextEvent(
    shop.events,
    first,
    start,
    Math.max(0, ...[...items.values()].map((item) => item.lead)),
  );
  const open = { days: new Set(sales.map((row) => row.date)) };
  open.usual = open.days.size / (known - firstSale + 1);
  const view = { ...settings, first, start, events: shop.events, event, open };
  const stock = [...items.values()].map((item) => describeItem(item, view));
  const groups = new Map(shop.products.map((p) => [key(p.product), p.group]));

  /** Totals between two days, both included. */
  function between(from, to) {
    const inside = (row) => row.date >= from && row.date <= to;
    const sold = lines.filter(inside);
    const knownLines = sold.filter((row) => row.known);
    const [days, receipts] = [new Map(), new Map()];
    let refunded = 0;
    for (const row of sold) {
      days.set(row.date, (days.get(row.date) ?? 0) + row.total);
      if (row.quantity > 0) receipts.set(row.receipt, (receipts.get(row.receipt) ?? 0) + row.total);
      else refunded -= row.total;
    }
    const revenue = sum(sold, (row) => row.total);
    const knownRevenue = sum(knownLines, (row) => row.total);
    const cost = sum(knownLines, (row) => row.cost);
    const each = [...(hasReceipts ? receipts : days).values()];
    const average = hasReceipts || !each.length ? 0 : revenue / each.length;
    return {
      from,
      to,
      revenue,
      cost,
      profit: knownRevenue - cost,
      margin: knownRevenue > 0 ? 1 - cost / knownRevenue : 0,
      costKnown: revenue ? knownRevenue / revenue : 1,
      receipts: hasReceipts ? receipts.size : null,
      noise: sum(each, (value) => (value - average) ** 2), // how much chance alone can move the total
      openDays: days.size,
      days,
      refunded,
      spent: sum(purchases.filter(inside), (row) => row.cost),
      wasted: sum(wasteLines.filter(inside), (row) => row.cost),
    };
  }

  /** Each period up to the last day in the file, oldest first. */
  function periods(kind) {
    const list = [];
    for (let day = first; day <= known;) {
      const { from, to } = periodOf(day, kind);
      list.push({ kind, ...between(from, Math.min(to, known)), ends: to, partial: to > known });
      day = to + 1;
    }
    return list;
  }

  /** The same days a year earlier, or the period before when the file is too young. */
  function compare(period) {
    const back = period.kind === 'week' ? (day) => day - 364 : yearBefore;
    if (back(period.from) >= firstSale) {
      const shifted = between(period.from - 364, period.to - 364);
      return {
        basis: 'last year',
        weekdays: shifted.revenue,
        ...between(back(period.from), back(period.to)),
      };
    }
    const before = periodOf(period.from - 1, period.kind);
    if (before.from < firstSale) return null;
    const length = period.to - period.from;
    return {
      basis: 'before',
      ends: before.to,
      ...between(before.from, Math.min(before.from + length, before.to)),
    };
  }

  /** What each product earned, next to what it earned in another time. */
  function products(period, before) {
    const found = new Map();
    const add = (row, when) => {
      const name = key(row.product);
      if (!found.has(name)) {
        const empty = () => ({ sold: 0, returned: 0, revenue: 0, cost: 0, known: true });
        found.set(name, {
          name: row.product,
          group: groups.get(name) ?? '',
          now: empty(),
          before: empty(),
        });
      }
      const entry = found.get(name)[when];
      if (row.quantity > 0) entry.sold += row.quantity;
      else entry.returned -= row.quantity;
      entry.revenue += row.total;
      entry.cost += row.cost;
      entry.known &&= row.known;
    };
    for (const row of lines) {
      if (row.date >= period.from && row.date <= period.to) add(row, 'now');
      if (before && row.date >= before.from && row.date <= before.to) add(row, 'before');
    }
    const profit = (entry) => (entry.known ? entry.revenue - entry.cost : null);
    return [...found.values()]
      .map(({ name, group, now, before: then }) => ({
        name,
        group,
        ...now,
        profit: profit(now),
        margin: now.known && now.revenue > 0 ? 1 - now.cost / now.revenue : null,
        change: before && now.known && then.known ? profit(now) - profit(then) : null,
        kept: now.sold - now.returned,
        keptBefore: before ? then.sold - then.returned : null,
        isNew: Boolean(before) && !then.sold,
      }))
      .sort((a, b) => (b.profit ?? -Infinity) - (a.profit ?? -Infinity) || b.revenue - a.revenue);
  }

  /** Gross profit of one product in each of the last thirteen months. */
  const trend = (name) =>
    months.slice(-13).map((month) => ({
      ...month,
      profit: sum(
        lines.filter((r) => key(r.product) === key(name) && r.date >= month.from && r.date <= month.to),
        (row) => row.total - row.cost,
      ),
    }));

  /** Average sales of each weekday and average receipts of each hour, over the last twelve weeks. */
  function rhythm() {
    const from = lastSale - HOURS_FROM + 1;
    if (from < firstSale) return null;
    const recent = between(from, lastSale);
    const weekdays = Array.from({ length: 7 }, () => ({ days: 0, sales: 0, hours: Array(24).fill(0) }));
    for (const [day, total] of recent.days) {
      weekdays[weekday(day)].days++;
      weekdays[weekday(day)].sales += total;
    }
    const seen = new Set();
    for (const row of lines) {
      if (row.date < from || row.time === null || row.quantity <= 0 || seen.has(row.receipt)) continue;
      seen.add(row.receipt);
      weekdays[weekday(row.date)].hours[row.time]++;
    }
    const all = Array.from({ length: 24 }, (_, hour) => sum(weekdays, (day) => day.hours[hour]));
    const open = all.flatMap((count, hour) => (count > seen.size / 200 ? [hour] : []));
    const range = open.length ? [open[0], open.at(-1) + 1] : null;
    const hourly = (counts, days) =>
      range && counts.slice(...range).map((count, i) => ({ hour: range[0] + i, value: count / days }));
    return {
      weekdays: weekdays.map(({ days, sales: total }) => ({ days, value: days ? total / days : 0 })),
      hours: hourly(all, recent.openDays),
    };
  }

  function losses(from, to) {
    const found = new Map();
    for (const row of wasteLines.filter((r) => r.date >= from && r.date <= to)) {
      if (!found.has(key(row.item)))
        found.set(key(row.item), { name: row.item, cost: 0, amount: 0, reasons: new Map() });
      const entry = found.get(key(row.item));
      entry.cost += row.cost;
      entry.amount += row.amount;
      if (row.reason) entry.reasons.set(row.reason, (entry.reasons.get(row.reason) ?? 0) + row.cost);
    }
    return [...found.values()]
      .map((entry) => ({
        ...entry,
        unit: items.get(key(entry.name)).unit,
        reason: [...entry.reasons].sort((a, b) => b[1] - a[1])[0]?.[0] ?? '',
      }))
      .sort((a, b) => b.cost - a.cost);
  }

  /** What a month or quarter leaves after the bills that come every month. Before its end, the day that paid them. */
  function afterCosts(period) {
    if (!shop.costs.length || period.kind === 'week' || period.from < firstSale) return null;
    const costs = shop.costs.map(({ name, month }) => ({
      name,
      amount: month * (period.kind === 'quarter' ? 3 : 1),
    }));
    const all = sum(costs, (cost) => cost.amount);
    const earned = ({ profit, wasted }) => profit - wasted;
    let paidOn = null;
    for (let day = period.from; day <= period.to && paidOn === null; day++)
      if (earned(between(period.from, day)) >= all) paidOn = day;
    return { costs, all, left: earned(period) - all, paidOn };
  }

  const months = periods('month');
  return {
    settings,
    stock,
    event,
    start,
    known,
    hasReceipts,
    periods,
    compare,
    products,
    trend,
    rhythm,
    losses,
    afterCosts,
    between,
    odd: oddRows(shop, stock, items, today),
    rowsRead: shop.sales.length + shop.purchases.length + shop.waste.length,
    old: realToday() - today,
    items,
    lines,
    open,
    firstSale,
    recipeOf,
    fullName,
  };
}
