// The few things that cannot wait. Each kind of trouble gets one line, the most urgent first.

import { dayMonth, shortDate } from './days.js';
import { amount, money, percent } from './words.js';

const andMore = (list) => (list.length > 1 ? ` and ${list.length - 1} more` : '');

const here = (goods) => {
  if (goods.good > 0) return `${amount(goods.good, goods.unit)} here now`;
  return goods.onHand > 0 ? 'none here keeps until then' : 'none here now';
};

export function todoList({ stock, event, settings }) {
  const { today, currency } = settings;
  const list = [];

  const past = stock.flatMap((item) => item.soon.filter((lot) => lot.past).map((lot) => ({ item, lot })));
  if (past.length) {
    const { item, lot } = past[0];
    list.push({
      level: 'now',
      place: 'stock',
      title: `Check ${item.name}${andMore(past)}`,
      note: `${amount(lot.amount, item.unit)} went past its date on ${dayMonth(lot.bestBefore)}`,
    });
  }

  const late = stock
    .filter((item) => item.order?.late)
    .sort((a, b) => a.daysLeft - a.lead - (b.daysLeft - b.lead));
  if (late.length) {
    const [item] = late;
    const left =
      item.onHand <= 0
        ? 'Sold out'
        : item.daysLeft < 1
          ? 'Less than a day left'
          : `Left for ${Math.floor(item.daysLeft)} day${item.daysLeft < 2 ? '' : 's'}`;
    list.push({
      level: 'now',
      place: 'stock',
      title: `Order ${item.name}${andMore(late)}`,
      note: `${left}, and a delivery takes ${item.lead} day${item.lead === 1 ? '' : 's'}`,
    });
  }

  const soon = stock
    .flatMap((item) =>
      item.soon.filter((lot) => !lot.past && lot.tooMuch * lot.cost > 0.5).map((lot) => ({ item, lot })),
    )
    .sort((a, b) => b.lot.tooMuch * b.lot.cost - a.lot.tooMuch * a.lot.cost);
  if (soon.length) {
    const { item, lot } = soon[0];
    const when = lot.bestBefore === today ? 'today' : `by ${shortDate(lot.bestBefore)}`;
    list.push({
      level: 'soon',
      place: 'stock',
      title: `Sell ${item.name} ${when}${andMore(soon)}`,
      note: `About ${amount(lot.tooMuch, item.unit)} would be left over, worth ${money(lot.tooMuch * lot.cost, currency)}`,
    });
  }

  if (event?.short.length) {
    const worst = [...event.short].sort((a, b) => b.short * b.cost - a.short * a.cost)[0];
    const away = event.date - today;
    list.push({
      level: 'soon',
      place: 'event',
      title: `Buy for ${event.name}, ${away ? `${away} day${away === 1 ? '' : 's'} away` : 'today'}`,
      note: `${worst.name}: ${amount(worst.lastYear, worst.unit)} used last year, ${here(worst)}`,
    });
  }

  const rises = stock.filter((item) => item.rise).sort((a, b) => b.rise.share - a.rise.share);
  if (rises.length) {
    const [item] = rises;
    list.push({
      level: 'look',
      place: 'rises',
      title: `Look at the price of ${item.name}${andMore(rises)}`,
      note: `${item.supplier || 'The supplier'} asks ${percent(item.rise.share)} more than two months ago`,
    });
  }

  const slow = stock.filter((item) => item.slow).sort((a, b) => b.value - a.value);
  if (slow.length) {
    const total = slow.reduce((all, item) => all + item.value, 0);
    list.push({
      level: 'look',
      place: 'slow',
      title: `Decide on ${slow[0].name}${andMore(slow)}`,
      note: `${money(total, currency)} of goods that hardly sell`,
    });
  }
  return list.slice(0, 5);
}
