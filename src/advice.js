// What to do next. Four fixed rules look for work that is worth an owner's time; with none, there is nothing to do.
// Each rule needs a fact the owner can check on paper, and gives the money both ways. Why something happened is
// not in the file, so a card asks. How the rules were chosen and tested: docs/HOW-IT-WORKS.md.

import { allAnswers, answered } from './answers.js';
import { makeDay, parts, weekday } from './days.js';
import { dearer } from './findings.js';
import { family, usualGap } from './stock.js';

const MONTH = 28;
const HOURS = 2; // the first or last two hours of a day
const WORTH = 0.1; // an order must leave at least a tenth of what it costs
const sum = (list, value) => list.reduce((total, entry) => total + value(entry), 0);
const key = (text) => text.toLowerCase();
const soldAs = (shop, name) =>
  shop.lines.filter((r) => key(shop.fullName(r.product, r.option)) === key(name));

/** The products that take an item between two days, the biggest user first. An owner knows bouquets, not stems. */
function usersOf(shop, item, from, to) {
  const found = new Map();
  for (const row of shop.lines.filter((r) => r.date >= from && r.date <= to)) {
    const name = shop.fullName(row.product, row.option);
    const recipe = shop.recipeOf(row.product, row.option);
    const part = recipe.find((p) => p.item === key(item.name));
    if (!part) continue;
    if (!found.has(name)) {
      const costOf = (p) => (shop.stock.find((s) => key(s.name) === p.item)?.cost ?? 0) * p.amount;
      const price = soldAs(shop, name).at(-1).price;
      found.set(name, { name, pieces: 0, each: part.amount, price, goods: sum(recipe, costOf) });
    }
    found.get(name).pieces += row.quantity;
  }
  return [...found.values()].sort((a, b) => b.pieces * b.each - a.pieces * a.each);
}

/** 1. Sizes that sell but were left off the last deliveries, while the other sizes came. */
function leftOff(shop) {
  const groups = new Map(); // one card is one phone call: goods that take as long and come as often
  for (const item of shop.stock.filter((i) => i.forgotten && i.order && !answered(shop, 'order', i.name))) {
    const { price } = soldAs(shop, item.name).at(-1) ?? {};
    const { amount, cost } = item.order;
    if (!price || amount * price - cost < cost * WORTH) continue;
    const rhythm = `${item.lead}/${Math.round(item.forgotten.gap / 7)}`;
    if (!groups.has(rhythm)) groups.set(rhythm, []);
    groups.get(rhythm).push({ ...item.forgotten, item, price, amount, cost });
  }
  const cards = [...groups.values()].map((group) => {
    const goods = group.sort((a, b) => b.amount * b.price - a.amount * a.price).slice(0, 3);
    const cost = sum(goods, (g) => g.cost);
    const till = sum(goods, (g) => g.amount * g.price);
    return {
      kind: 'left off',
      topic: 'order',
      about: goods.map((g) => g.item.name),
      goods,
      cost,
      till,
      half: sum(goods, (g) => Math.floor(g.amount / 2) * g.price),
      kept: till - cost,
      lead: goods[0].item.lead,
      check: Math.max(...goods.map((g) => g.to)),
    };
  });
  return cards.sort((a, b) => b.kept - a.kept)[0] ?? null;
}

/** Sales of one product this month, and on the same days last year. */
function soFar(shop, name) {
  const { from, to } = shop.periods('month').at(-1);
  const sold = (first, last) =>
    sum(
      soldAs(shop, name).filter((r) => r.date >= first && r.date <= last),
      (r) => r.quantity,
    );
  const { date, month, year } = parts(from);
  const start = makeDay(year - 1, month, date);
  const then = sold(start, start + to - from);
  return start >= shop.firstSale && then > 0 ? { now: sold(from, to), then } : null;
}

/** 2. A big day in the sheet Events that needs more than there is, while an order still arrives in time. */
function bigDay(shop) {
  const { event } = shop;
  const cards = shop.stock
    .filter((item) => item.order?.event && item.order.event.decides && !answered(shop, 'order', item.name))
    .map((item) => {
      const users = usersOf(shop, item, event.lastDate - event.days + 1, event.lastDate);
      const { amount, cost, event: big } = item.order;
      const [product] = users;
      const short = big.lastYear - item.onHand;
      if (!product || short <= 0 || item.onHand >= big.lastYear * 0.6) return null;
      const missed = Math.min(product.pieces, Math.ceil(short / product.each - 0.01));
      const others = product.goods - product.each * item.cost; // the ribbon, the paper
      return {
        kind: 'big day',
        topic: 'order',
        about: [item.name],
        item,
        event,
        product,
        lately: soFar(shop, product.name),
        only: users.length < 3, // flour goes into everything, so it is not tied to one product
        need: big.lastYear,
        single: big.single,
        short,
        missed,
        amount,
        cost,
        others,
        till: missed * product.price,
        kept: missed * (product.price - others) - cost, // the pieces to spare are paid for too
        lead: item.lead,
        gap: usualGap(shop.items.get(key(item.name)), shop.known),
        check: event.date + 1,
      };
    })
    .filter((card) => card && card.kept >= card.cost * WORTH);
  return cards.sort((a, b) => b.kept - a.kept)[0] ?? null;
}

/** 3. A supplier asks more, on two deliveries or more. One dearer bill can be a mistake. */
function priceRise(shop) {
  const rise = dearer(shop).find((r) => r.bills > 1 && r.supplier && !answered(shop, 'price', r.name));
  if (!rise) return null;
  const item = shop.stock.find((i) => i.rise && family(i.name) === rise.name);
  const [product] = usersOf(shop, item, shop.known - MONTH + 1, shop.known);
  return {
    ...rise,
    kind: 'dearer',
    topic: 'price',
    about: [rise.name],
    unit: item.unit,
    product,
    kept: rise.inFourWeeks,
  };
}

/** 4. Hours at the start or end of the day that take almost nothing. Only a question: wages are not in the file. */
function quietHours(shop) {
  const hours = shop.rhythm()?.hours;
  if (!hours || hours.length < 6) return null;
  const since = shop.known - 83;
  const rows = shop.lines.filter((r) => r.date >= since && r.time !== null);
  // Sales that are typed in at closing time all carry the same hour, and say nothing about the day.
  const times = new Map();
  for (const r of rows) times.set(r.date, (times.get(r.date) ?? new Set()).add(r.time));
  const allDays = [...times.keys()];
  if ([...times.values()].filter((set) => set.size >= 3).length < allDays.length / 2) return null;

  const left = (list) => sum(list, (r) => r.total - r.cost);
  const open = allDays.length * hours.length;
  const usual = left(rows) / open;
  const found = [];
  for (const [first, last] of [
    [0, 3],
    [4, 6],
  ])
    for (const from of [hours[0].hour, hours.at(-1).hour + 1 - HOURS]) {
      const inside = (day) => weekday(day) >= first && weekday(day) <= last;
      const days = allDays.filter(inside).length;
      const sold = rows.filter((r) => inside(r.date) && r.time >= from && r.time < from + HOURS);
      const empty = days - new Set(sold.map((r) => r.date)).size;
      const each = left(sold) / (days * HOURS);
      const closed = !sold.some((r) => r.date > shop.known - MONTH);
      if (closed || days < 30 || each > usual * 0.4 || empty / days < 0.15) continue;
      const about = [`${first}-${from}`];
      found.push({
        ...{ kind: 'quiet hours', topic: 'hours', about, first, last, from, to: from + HOURS, since },
        ...{ days, empty, each, kept: left(sold), usual, total: left(rows), open },
      });
    }
  const card = found.sort((a, b) => a.each - b.each)[0];
  return card && !answered(shop, 'hours', card.about[0]) ? card : null;
}

/** The cards for today, the first one first. Small matters are left out: under half a day's gross profit in
 * four weeks they are not worth an owner's attention. */
export function advice(shop) {
  const stale = shop.settings.today - shop.known > 6;
  if (stale) return { stale, unchecked: [], cards: [], question: null };
  const month = shop.between(shop.known - MONTH + 1, shop.known);
  const floor = month.openDays ? month.profit / month.openDays / 2 : 0;
  const dated = [bigDay(shop), leftOff(shop)].filter(Boolean).sort((a, b) => b.kept - a.kept);
  // In the days before a big day nobody has time for a talk about prices.
  const busy = shop.event && shop.event.date - shop.start < 7;
  const cards = [...dated, busy ? null : priceRise(shop)].filter((card) => card && card.kept > floor);
  // Silence must not look like a clean bill: what could not be checked is said.
  const unchecked = [
    !shop.lines.some((r) => r.known) && 'orders: the sheet Purchases does not name the goods sold',
    shop.known - 364 - 60 < shop.firstSale && 'big days and seasons: the sales go back less than 14 months',
    !shop.lines.some((r) => r.time !== null) && 'quiet hours: the sales have no times',
  ].filter(Boolean);
  return { stale, unchecked, cards, question: quietHours(shop) };
}

/** What came of an order, once its day to look again has come. Only what the file says: it may have other reasons. */
export function outcomes(shop) {
  return allAnswers(shop)
    .filter((a) => a.given === 'ordered' && a.until < shop.known)
    .flatMap((given) => {
      const item = shop.stock.find((s) => s.name === given.name);
      if (!item) return [];
      const { bought } = shop.items.get(key(item.name));
      const bills = bought.filter((r) => r.date > given.day && r.date <= shop.known);
      const from = Math.min(...bills.map((r) => r.date));
      const rows = soldAs(shop, item.name).filter((r) => r.date >= from);
      return {
        given,
        item,
        bought: sum(bills, (r) => r.amount),
        cost: sum(bills, (r) => r.cost),
        sold: soldAs(shop, item.name).length ? sum(rows, (r) => r.quantity) : null,
        till: sum(rows, (r) => r.total),
      };
    });
}
