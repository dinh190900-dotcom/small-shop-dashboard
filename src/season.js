// Goods whose season ends soon: will they be gone by then, or is it time to lower the price?

import { bothYears, family } from './stock.js';

const AHEAD = 210; // days of last year to look at
const SOON = 150; // a season that ends later is no worry yet
const QUIET = 60; // after a season hardly anything sells for this long

const sum = (list, value) => list.reduce((total, entry) => total + value(entry), 0);
const key = (text) => text.toLowerCase();

/** The last day of the season, or null for goods that sell all year. */
function seasonEnd(items, start) {
  const sold = (day) => sum(items, (item) => Math.max(0, item.used.get(day - 364) ?? 0));
  const days = Array.from({ length: AHEAD }, (_, i) => sold(start + i));
  const total = sum(days, (amount) => amount);
  if (total < 10 || sum(days.slice(-QUIET), (amount) => amount) > total * 0.03) return null;
  let [end, so] = [-1, 0];
  while (so < total * 0.95) so += days[++end];
  return end <= SOON ? start + end : null;
}

/** Each kind of goods whose season ends, with what may be left, the most money first. */
export function seasonEnds(shop) {
  const { start, firstSale: first, known, open } = shop;
  if (start - 364 < first) return [];
  const groups = new Map();
  for (const item of shop.stock) {
    const name = family(item.name);
    groups.set(name, [...(groups.get(name) ?? []), item]);
  }
  const found = [];
  for (const [name, stock] of groups) {
    const items = stock.map((item) => shop.items.get(key(item.name)));
    const here = sum(stock, (item) => Math.max(0, item.onHand));
    const end = here > 0 ? seasonEnd(items, start) : null;
    if (end === null) continue;
    // A size that is sold out says nothing about how fast the others go.
    const selling = items.filter((_, i) => !stock[i].emptyDays);
    const { now, then } = bothYears(selling, known - 41, known, { open, first });
    const pace = then < 30 ? 1 : Math.min(1, now / then); // slower than last year counts, faster does not
    const parts = stock.map((item, i) => {
      let sales = 0;
      for (let day = start; day <= end; day++) sales += items[i].used.get(day - 364) ?? 0;
      const left = Math.floor(Math.max(0, item.onHand - sales * pace));
      return { name: item.name.slice(name.length + 2), sales: sales * pace, left, worth: left * item.cost };
    });
    found.push({
      name,
      end,
      here,
      unit: stock[0].unit,
      sales: sum(parts, (part) => part.sales),
      left: sum(parts, (part) => part.left),
      worth: sum(parts, (part) => part.worth),
      parts: parts.filter((part) => part.left > 0),
    });
  }
  return found.sort((a, b) => b.worth - a.worth);
}
