// All the sums of the dashboard. Nothing in here knows what kind of shop it is, and nothing here draws.

import { periodOf, realToday, weekday, yearBefore } from './days.js';

const RECENT = 28; // days used to work out the usual daily use
const LOOK_BACK = 90; // for goods that have been sold out for a while
const ORDER_FOR = 14; // an order should last two weeks, or as long as the goods keep

const sum = (list, value) => list.reduce((total, entry) => total + value(entry), 0);
const key = (text) => text.toLowerCase();
export const fullName = (product, option) => (option ? `${product}, ${option}` : product);

function middle(values) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted.length ? sorted[Math.floor(sorted.length / 2)] : null;
}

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

function collectItems(shop) {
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
function costOn(item, day) {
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
    if (left <= 1e-6) break;
    if (row.date > today) continue;
    const amount = Math.min(left, row.amount);
    lots.unshift({ amount, bought: row.date, bestBefore: row['best before'], cost: row.cost / row.amount });
    left -= amount;
  }
  return lots;
}

const usedBetween = (item, from, to) => {
  let total = 0;
  for (let day = from; day <= to; day++) total += item.used.get(day) ?? 0;
  return total;
};

/** Usual use in a day. Days without stock say nothing about what people wanted, so they are left out. */
function usualUse(item, levels, first, today) {
  let days = 0;
  let used = 0;
  const from = Math.max(first, today - LOOK_BACK);
  for (let day = today; day >= from && days < RECENT; day--) {
    const amount = item.used.get(day) ?? 0;
    if (amount <= 0 && (levels.get(day - 1) ?? 0) <= 1e-6) continue;
    days++;
    used += amount;
  }
  return days ? Math.max(0, used / days) : 0;
}

/** Tulips in summer are not "sold out". Last year's sales in the coming weeks tell the difference. */
function seasonLimit(item, first, today) {
  const start = yearBefore(today);
  return first <= start ? usedBetween(item, start, start + RECENT - 1) / RECENT : Infinity;
}

/** One lost sale in a month is no reason to order. */
const usedInWeeks = (use) => use * RECENT > 1.5;

function describeItem(item, first, settings) {
  const { today, warnDays, slowDays } = settings;
  const levels = followStock(item, first, today);
  const exact = levels.get(today) ?? 0;
  const onHand = Math.abs(exact) < 1e-6 ? 0 : exact;
  const lots = remainingLots(item, onHand, today);
  const cost = costOn(item, today);
  const usual = usualUse(item, levels, first, today);
  const use = onHand <= 0 ? Math.max(0, Math.min(usual, seasonLimit(item, first, today))) : usual;
  const daysLeft = onHand <= 0 ? 0 : use > 0 ? onHand / use : Infinity;
  const keeps = middle(
    item.bought.filter((row) => row['best before']).map((row) => row['best before'] - row.date),
  );

  let spoken = 0; // sold from older lots first
  const dated = lots
    .filter((lot) => lot.bestBefore)
    .sort((a, b) => a.bestBefore - b.bestBefore)
    .map((lot) => {
      const past = lot.bestBefore < today;
      const canUse = past ? 0 : Math.max(0, use * (lot.bestBefore - today + 1) - spoken);
      spoken += past ? 0 : Math.min(lot.amount, canUse);
      return { ...lot, past, tooMuch: Math.max(0, lot.amount - canUse) };
    });

  const orderDays = Math.min(ORDER_FOR + item.lead, keeps ?? Infinity);
  const needsOrder = usedInWeeks(use) && daysLeft < item.lead + 2;
  const lastUsed = Math.max(
    -Infinity,
    ...[...item.used].filter(([day, amount]) => amount > 0 && day <= today).map(([day]) => day),
  );
  const firstBought = item.bought[0]?.date ?? today;
  const quiet = today - Math.max(lastUsed, firstBought);
  return {
    name: item.name,
    unit: item.unit,
    supplier: item.supplier,
    lead: item.lead,
    onHand,
    use,
    daysLeft,
    cost,
    value: Math.max(0, onHand) * cost,
    lots,
    soon: dated.filter((lot) => lot.bestBefore - today <= warnDays),
    order: needsOrder ? { amount: Math.max(0, use * orderDays - onHand), late: daysLeft < item.lead } : null,
    slow:
      onHand > 0 &&
      today - firstBought > slowDays &&
      (quiet > slowDays || onHand / Math.max(use, 1e-9) > 180),
    quiet,
    rise: priceRise(item, today, settings.priceRise),
    minus: onHand < 0,
    levels,
  };
}

function priceRise(item, today, limit) {
  const latest = item.bought.filter((row) => row.date <= today && row.amount).at(-1);
  if (!latest || today - latest.date > 60) return null;
  const before = item.bought.filter((row) => row.date <= today - 60 && row.amount).at(-1);
  if (!before) return null;
  const [now, was] = [latest.cost / latest.amount, before.cost / before.amount];
  return was > 0 && now / was - 1 >= limit ? { now, was, share: now / was - 1 } : null;
}

/** The next big day, and what went in the same last days a year ago.
 * Only goods that can still arrive in time count as short. */
function nextEvent(shop, stock, items, first, today) {
  const coming = shop.events
    .filter((e) => e.date >= today && e.date - today <= 30)
    .sort((a, b) => a.date - b.date)[0];
  if (!coming) return null;
  const last = shop.events.find(
    (e) => key(e.event) === key(coming.event) && coming.date - e.date > 300 && coming.date - e.date < 430,
  );
  if (!last || last.date - 7 < first) return null;
  const days = Math.min(coming.date - today + 1, 7);
  const goods = stock
    .map((entry) => {
      const lastYear = usedBetween(items.get(key(entry.name)), last.date - days + 1, last.date);
      const good = sum(
        entry.lots.filter((lot) => !lot.bestBefore || lot.bestBefore >= coming.date),
        (lot) => lot.amount,
      );
      return {
        name: entry.name,
        unit: entry.unit,
        lastYear,
        good,
        onHand: entry.onHand,
        short: Math.max(0, lastYear - good),
        lead: entry.lead,
        cost: entry.cost,
      };
    })
    .filter((entry) => entry.lastYear > 0);
  return {
    name: coming.event,
    date: coming.date,
    days,
    goods,
    short: goods.filter((entry) => entry.short > 0.5 && entry.lead <= coming.date - today),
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
  for (const entry of stock) {
    if (entry.minus)
      odd.push({
        sheet: 'Purchases',
        row: null,
        why: `${entry.name}: more was used than bought. Please count it`,
      });
  }
  return [...shop.skipped, ...odd];
}

export function analyse(shop) {
  const { settings } = shop;
  const { today } = settings;
  const past = (rows) => rows.filter((row) => row.date <= today);
  const sales = past(shop.sales);
  const purchases = past(shop.purchases);
  const waste = past(shop.waste);
  const recipeOf = makeRecipes(shop);
  const items = collectItems(shop);
  const first = Math.min(...sales.map((r) => r.date), ...purchases.map((r) => r.date));
  const firstSale = Math.min(...sales.map((r) => r.date), today);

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
      cost += amount * costAt(part.item, row.date);
    }
    return { ...row, total: row.quantity * row.price, cost, known };
  });

  const stock = [...items.values()].map((item) => describeItem(item, first, settings));
  const wasteLines = waste.map((row) => ({ ...row, cost: row.amount * costAt(key(row.item), row.date) }));
  const groups = new Map(shop.products.map((p) => [key(p.product), p.group]));

  /** Totals between two days, both included. */
  function between(from, to) {
    const inside = (row) => row.date >= from && row.date <= to;
    const sold = lines.filter(inside);
    const revenue = sum(sold, (row) => row.total);
    const cost = sum(sold, (row) => row.cost);
    const receipts = new Set(
      sold.filter((row) => row.quantity > 0).map((row) => `${row.date}|${row.receipt || row.row}`),
    ).size;
    return {
      from,
      to,
      revenue,
      cost,
      receipts,
      spent: sum(purchases.filter(inside), (row) => row.cost),
      wasted: sum(wasteLines.filter(inside), (row) => row.cost),
      refunded: sum(
        sold.filter((row) => row.quantity < 0),
        (row) => -row.total,
      ),
    };
  }

  /** Each period up to today, oldest first. */
  function periods(kind) {
    const list = [];
    for (let day = first; day <= today;) {
      const { from, to } = periodOf(day, kind);
      list.push({ ...between(from, Math.min(to, today)), ends: to, partial: to > today });
      day = to + 1;
    }
    return list;
  }

  /** The same days a year earlier, or the same number of days just before when the file is too young. */
  function compare(period) {
    const from = yearBefore(period.from);
    if (from >= firstSale) return { kind: 'last year', ...between(from, yearBefore(period.to)) };
    const length = period.to - period.from + 1;
    const start = periodOf(period.from - 1, period.ends - period.from > 40 ? 'quarter' : 'month').from;
    if (start < firstSale) return null;
    return { kind: 'before', ...between(start, Math.min(start + length - 1, period.from - 1)) };
  }

  function products({ from, to }) {
    const found = new Map();
    for (const row of lines) {
      if (row.date < from || row.date > to) continue;
      const name = key(row.product);
      if (!found.has(name)) {
        found.set(name, {
          name: row.product,
          group: groups.get(name) ?? '',
          sold: 0,
          returned: 0,
          revenue: 0,
          cost: 0,
          known: true,
        });
      }
      const entry = found.get(name);
      if (row.quantity > 0) entry.sold += row.quantity;
      else entry.returned -= row.quantity;
      entry.revenue += row.total;
      entry.cost += row.cost;
      entry.known &&= row.known;
    }
    return [...found.values()]
      .map((entry) => ({
        ...entry,
        margin: entry.known && entry.revenue > 0 ? 1 - entry.cost / entry.revenue : null,
      }))
      .sort((a, b) => b.revenue - a.revenue);
  }

  /** Receipts on an average Monday at 8:00, and so on. */
  function hours({ from, to }) {
    const days = Array(7).fill(0);
    for (let day = Math.max(from, firstSale); day <= to; day++) days[weekday(day)]++;
    const seen = new Set();
    const grid = Array.from({ length: 7 }, () => Array(24).fill(0));
    for (const row of lines) {
      const receipt = `${row.date}|${row.receipt || row.row}`;
      if (row.date < from || row.date > to || row.time === null || row.quantity <= 0 || seen.has(receipt))
        continue;
      seen.add(receipt);
      grid[weekday(row.date)][row.time]++;
    }
    if (!seen.size) return null;
    const open = [...Array(24).keys()].filter((hour) => grid.some((row) => row[hour]));
    const list = [];
    for (let hour = open[0]; hour <= open.at(-1); hour++) list.push(hour);
    return {
      hours: list,
      rows: grid.map((row, i) => list.map((hour) => (days[i] ? row[hour] / days[i] : 0))),
    };
  }

  function losses({ from, to }) {
    const found = new Map();
    for (const row of wasteLines) {
      if (row.date < from || row.date > to) continue;
      if (!found.has(key(row.item)))
        found.set(key(row.item), { name: row.item, cost: 0, amount: 0, reasons: new Map() });
      const entry = found.get(key(row.item));
      entry.cost += row.cost;
      entry.amount += row.amount;
      const reason = row.reason || 'No reason given';
      entry.reasons.set(reason, (entry.reasons.get(reason) ?? 0) + row.cost);
    }
    return [...found.values()]
      .map((entry) => ({
        ...entry,
        unit: items.get(key(entry.name)).unit,
        reasons: [...entry.reasons].sort((a, b) => b[1] - a[1]),
      }))
      .sort((a, b) => b.cost - a.cost);
  }

  return {
    settings,
    stock,
    periods,
    compare,
    products,
    hours,
    losses,
    between,
    event: nextEvent(shop, stock, items, first, today),
    odd: oddRows(shop, stock, items, today),
    rowsRead: shop.sales.length + shop.purchases.length + shop.waste.length,
    old: realToday() - today,
  };
}
