// Today: is anything wrong, and what comes first?

import { fewColumns } from '../charts.js';
import { dayMonth, parts, plainDate, shortDate } from '../days.js';
import { make } from '../dom.js';
import { lastDayFinding, todoList, toOrder } from '../findings.js';
import { against, card, link, live, tile, tiles } from '../parts.js';
import { many, money } from '../words.js';
import { nextCard } from './next.js';
import { orderLegend, orderList } from './stock.js';

const LEVELS = { now: 'Now', soon: 'Soon', look: 'Check' };

export function todayPage(shop, state, refresh) {
  const { currency } = shop.settings;
  const days = shop.lastDay();
  const last = days.at(-1);
  const found = lastDayFinding(days, currency);
  const month = shop.periods('month').at(-1);
  const before = shop.compare(month);
  const orders = toOrder(shop);
  const next = nextCard(shop, state, refresh);
  const todo = todoList(shop, next.card);
  const yearAgo = shop.between(last.day - 364, last.day - 364);
  const small = days.length > 2;
  const columns = (narrow) =>
    days.map((d, i) => ({
      name: narrow ? String(parts(d.day).date) : dayMonth(d.day),
      long: plainDate(d.day),
      value: d.revenue,
      label: narrow && i < days.length - 1 ? '' : money(d.revenue, currency),
      words: money(d.revenue, currency),
      soft: 'net sales',
      strong: i === days.length - 1,
    }));
  return [
    next.element,
    card(
      'five',
      next.card ? 'Also on the list' : 'The usual list',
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
        : make('p', null, 'Nothing else is urgent.'),
    ),
    tiles(
      tile(
        shortDate(last.day),
        money(last.revenue, currency),
        yearAgo.revenue > 0
          ? `Same ${found.name} last year ${money(yearAgo.revenue, currency)}`
          : 'The last day with sales',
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
          ? `${many(orders.length, 'item')}${next.card?.cost ? `, with the ${next.card.about.length > 1 ? next.card.about.length : 'one'} above` : ''}`
          : 'No goods run out soon',
      ),
    ),
    small &&
      card(
        'five',
        found.title,
        `Net sales on each ${found.name}, up to ${dayMonth(last.day)}`,
        live((width) => fewColumns(columns(width < 400), 'Net sales on this weekday', width, 230)),
      ),
    card(
      small ? 'seven' : 'twelve',
      orders.length ? 'What to order' : 'What runs out first',
      `How long the goods last. ${orders.length > 4 ? `The first 4 of ${orders.length}.` : ''}`,
      orderLegend(shop),
      orderList(shop, 4),
      link('stock', 'All goods'),
    ),
  ];
}
