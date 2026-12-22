// Today: is anything wrong, and what comes first?

import { COLOURS, salesColumns } from '../charts.js';
import { shortDate, weekday, WEEKDAYS } from '../days.js';
import { make } from '../dom.js';
import { orderCost, todoList, toOrder, weekTitle } from '../findings.js';
import { against, card, legend, link, live, tile, tiles } from '../parts.js';
import { many, money } from '../words.js';
import { nextCard } from './next.js';
import { orderLegend, orderList } from './stock.js';

const LEVELS = { now: 'Now', soon: 'Soon', look: 'Check' };

export function todayPage(shop, state, refresh) {
  const { currency } = shop.settings;
  const day = shop.between(shop.known, shop.known);
  const yearAgo = shop.between(shop.known - 364, shop.known - 364);
  const weeks = shop
    .periods('week')
    .slice(-8)
    .map((period) => ({ period, before: shop.compare(period) }))
    .map(({ period, before }) => ({ period, before: before?.basis === 'last year' ? before : null }));
  const week = weeks.at(-1);
  const month = shop.periods('month').at(-1);
  const before = shop.compare(month);
  const orders = toOrder(shop);
  const next = nextCard(shop, state, refresh);
  const todo = todoList(shop, next.card);
  const small = weeks.length > 2;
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
            todo.map(({ level, page, title, note, part }) =>
              make(
                'li',
                null,
                make('span', { class: `mark ${level}` }, LEVELS[level]),
                make(
                  'div',
                  null,
                  make('a', { href: `#${page}`, 'data-page': page, 'data-part': part ?? null }, title),
                  make('span', null, note),
                ),
              ),
            ),
          )
        : make('p', null, 'Nothing else is urgent.'),
    ),
    tiles(
      tile(
        shortDate(shop.known),
        money(day.revenue, currency),
        yearAgo.revenue > 0
          ? `Same ${WEEKDAYS[weekday(shop.known)]} last year ${money(yearAgo.revenue, currency)}`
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
        orders.length ? money(orderCost(orders), currency) : 'Nothing',
        orders.length
          ? `${many(orders.length, 'item')}${next.card?.cost ? `, with the ${next.card.about.length > 1 ? next.card.about.length : 'one'} above` : ''}`
          : 'No goods run out soon',
      ),
    ),
    small &&
      card(
        'five',
        weekTitle(week.period, week.before),
        'Net sales by week. Choose a column to see more.',
        week.before && legend(['line', COLOURS.ink, 'Same week last year']),
        live((width) =>
          salesColumns(weeks, weeks.length - 1, 'week', currency, width, (i) => {
            refresh({ kind: 'week', back: weeks.length - 1 - i });
            location.hash = `${location.hash.split('/')[0] || '#'}/sales`;
          }),
        ),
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
