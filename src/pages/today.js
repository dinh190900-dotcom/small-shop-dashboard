// Today: is anything wrong, and what comes first?

import { fewColumns, hourColumns } from '../charts.js';
import { dayMonth, parts, plainDate, shortDate, weekday, WEEKDAYS } from '../days.js';
import { make } from '../dom.js';
import { lastDayFinding, todoList, toOrder } from '../findings.js';
import { against, card, link, live, tile, tiles } from '../parts.js';
import { many, money } from '../words.js';
import { orderList } from './stock.js';

const LEVELS = { now: 'Now', soon: 'Soon', look: 'Check' };

function nextDay(shop) {
  const rhythm = shop.rhythm();
  if (!rhythm?.hours) return null;
  let day = shop.start;
  while (rhythm.weekdays[weekday(day)].days < 4) if (++day > shop.start + 7) return null;
  const hours = rhythm.hoursOn(weekday(day));
  const best = [...hours].sort((a, b) => b.value - a.value)[0];
  const average = hours.reduce((all, h) => all + h.value, 0) / hours.length;
  const name = WEEKDAYS[weekday(day)];
  const rush = best.value >= average * 1.5;
  return card(
    'five',
    rush ? `${name} is busiest from ${best.hour}:00` : `No clear rush on ${name}`,
    `Receipts in an average hour, last ${rhythm.weekdays[weekday(day)].days} ${name}s`,
    live((width) => fewColumns(hourColumns(hours, rush ? 1 : 0), `Receipts by hour on ${name}`, width, 190)),
  );
}

export function todayPage(shop) {
  const { currency } = shop.settings;
  const days = shop.lastDay();
  const last = days.at(-1);
  const found = lastDayFinding(days, currency);
  const month = shop.periods('month').at(-1);
  const before = shop.compare(month);
  const orders = toOrder(shop);
  const todo = todoList(shop);
  const next = nextDay(shop);
  const small = days.length > 2 && {
    entries: days.map((d, i) => ({
      name: String(parts(d.day).date),
      long: plainDate(d.day),
      value: d.revenue,
      label: money(d.revenue, currency),
      words: money(d.revenue, currency),
      soft: 'net sales',
      strong: i === days.length - 1,
    })),
  };
  return [
    tiles(
      tile(
        shortDate(last.day),
        money(last.revenue, currency),
        found.word === 'Normal'
          ? `A normal ${found.name}`
          : found.word
            ? found.title
            : 'The last day with sales',
        found.word === 'Best' ? 'good' : found.word === 'Weakest' ? 'bad' : null,
      ),
      tile(
        'Net sales this month',
        money(month.revenue, currency),
        ...against('revenue', month, before, currency),
      ),
      tile(
        'Gross profit this month',
        money(month.profit, currency),
        ...against('profit', month, before, currency),
      ),
      tile(
        'To order',
        orders.length
          ? money(
              orders.reduce((all, o) => all + o.order.cost, 0),
              currency,
            )
          : 'Nothing',
        orders.length
          ? `${many(orders.length, 'item')}${orders.some((o) => o.order.event) ? `, with ${shop.event.name}` : ''}`
          : 'No goods run out soon',
      ),
    ),
    card(
      small ? 'seven' : 'twelve',
      'To do',
      null,
      todo.length
        ? make(
            'ol',
            { class: 'todo' },
            todo.map(({ level, page, title, note }) =>
              make(
                'li',
                null,
                make('span', { class: `mark ${level}` }, LEVELS[level]),
                make(
                  'div',
                  null,
                  make('a', { href: `#${page}`, 'data-page': page }, title),
                  make('span', null, note),
                ),
              ),
            ),
          )
        : make('p', null, 'Nothing urgent today.'),
    ),
    small &&
      card(
        'five',
        found.title,
        `Net sales on each ${found.name}, up to ${dayMonth(last.day)}`,
        live((width) =>
          fewColumns(small.entries.slice(width < 400 ? -6 : -8), 'Net sales on this weekday', width, 180),
        ),
      ),
    card(
      next ? 'seven' : 'twelve',
      orders.length ? 'What to order' : 'What runs out first',
      `How long the goods last. ${orders.length > 4 ? `The first 4 of ${orders.length}.` : ''}`,
      orderList(shop, 4),
      link('stock', 'All goods'),
    ),
    next,
  ];
}
