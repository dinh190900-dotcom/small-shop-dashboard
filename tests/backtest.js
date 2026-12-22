// Lets each sample shop follow the order advice every day for a year: node tests/backtest.js
// What people bought in the file counts as what they wanted, so real shortages would be a little higher.
import { readFile } from 'node:fs/promises';
import { analyse } from '../src/numbers.js';
import { readShop } from '../src/read-shop.js';
import { describeItem, nextEvent } from '../src/stock.js';
import { readWorkbook } from '../src/xlsx.js';

const FROM = 75; // days of sales the advice may learn from before it is used

function follow(item, shop) {
  const { known, events, settings, first, open } = shop;
  const from = first + FROM;
  const keeps = item.bought.filter((r) => r['best before']).map((r) => r['best before'] - r.date);
  const life = keeps.sort((a, b) => a - b)[Math.floor(keeps.length / 2)];
  const copy = {
    ...item,
    bought: item.bought.filter((r) => r.date < from),
    used: new Map(),
    wasted: [],
    counts: [],
  };
  for (const [day, amount] of item.used) if (day < from) copy.used.set(day, amount);
  copy.relatives = item.relatives.map((other) => (other === item ? copy : other));
  const cost = item.bought[0] ? item.bought[0].cost / item.bought[0].amount : 0;
  const total = { wanted: 0, short: 0, wasted: 0, held: 0, used: 0, days: 0 };
  for (let day = from; day <= known; day++) {
    const seen = describeItem(copy, {
      ...settings,
      first,
      open,
      today: day - 1,
      start: day,
      events,
      event: nextEvent(events, first, day),
    });
    const old = seen.lots.filter((lot) => lot.past);
    const thrown = old.reduce((all, lot) => all + lot.amount, 0);
    if (thrown > 0) copy.wasted.push({ date: day, amount: thrown });
    // A new season is the owner's own decision: with no recent sales there is nothing to advise.
    if (!seen.use) copy.bought.push(...item.bought.filter((r) => r.date === day));
    const arriving = copy.bought.filter((r) => r.date === day).reduce((all, r) => all + r.amount, 0);
    const here = Math.max(0, seen.onHand - thrown + arriving);
    const wanted = Math.max(0, item.used.get(day) ?? 0);
    copy.used.set(day, Math.min(here, wanted));
    total.wanted += wanted * cost;
    total.used += Math.min(here, wanted) * cost;
    total.short += Math.max(0, wanted - here) * cost;
    total.wasted += thrown * cost;
    total.held += here * cost;
    total.days++;
    const onTheWay = copy.bought.filter((r) => r.date >= day).reduce((all, r) => all + r.amount, 0);
    const amount = Math.ceil((seen.order?.amount ?? 0) - onTheWay);
    if (amount <= 0) continue;
    const date = day + item.lead;
    copy.bought.push({
      date,
      item: item.name,
      amount,
      cost: amount * cost,
      'best before': life ? date + life : null,
    });
  }
  return total;
}

for (const key of ['cafe', 'flowers', 'clothes']) {
  const bytes = await readFile(`samples/${key}-after.xlsx`);
  const book = await readWorkbook(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length));
  const read = readShop(book);
  const shop = { ...analyse(read), events: read.events };
  shop.first = Math.min(...read.purchases.map((r) => r.date), ...read.sales.map((r) => r.date));
  const lines = [...shop.items.values()].filter((i) => i.bought.length).map((i) => follow(i, shop));
  const add = (field) => lines.reduce((all, line) => all + line[field], 0);
  const share = (a, b) => `${((100 * a) / b).toFixed(1)}%`;
  console.log(
    `${key}: ${share(add('short'), add('wanted'))} could not be sold, ${share(add('wasted'), add('wasted') + add('used'))} thrown away, ${Math.round(add('held') / lines[0].days)} of goods in stock on average`,
  );
}
