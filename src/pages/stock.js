// Stock: what to buy, and what to stop buying.

import { answered } from '../answers.js';
import { COLOURS, runway } from '../charts.js';
import { dayMonth, nameOfMonth, shortDate } from '../days.js';
import { make } from '../dom.js';
import { dearer, lasts, leftOver, resting, orderCost, toOrder } from '../findings.js';
import { card, legend, live, tile, tiles } from '../parts.js';
import { amount, many, money, number, percent } from '../words.js';
import { message } from './next.js';
import { seasonEnds } from '../season.js';
import { addTip } from '../tip.js';

const DAYS = 28;
const SHOWN = 10;

/** The most urgent first: orders, then goods that run out soon. */
const byNeed = (shop) => {
  const orders = toOrder(shop);
  const rest = shop.stock
    .filter((item) => !orders.includes(item) && (item.onHand !== 0 || item.use > 0))
    .sort((a, b) => b.minus - a.minus || a.daysLeft - a.lead - (b.daysLeft - b.lead) || b.value - a.value);
  return [...orders, ...rest];
};

function advice(item, shop) {
  const { currency, today } = shop.settings;
  if (item.minus) return ['Count it', 'more was used than bought'];
  const said = item.order && answered(shop, 'order', item.name);
  if (said) return [`You said: ${said.words}`, dayMonth(said.day)];
  if (!item.order) {
    const worth =
      item.lots.reduce((all, lot) => all + (lot.past ? lot.amount : (lot.tooMuch ?? 0)), 0) * item.cost;
    if (worth > 0.5 && item.soon.length) return ['Use it up', `${money(worth, currency)} may be left over`];
    return ['', ''];
  }
  const { order } = item;
  const when = order.by <= today ? 'now' : `by ${shortDate(order.by)}`;
  const why = order.event
    ? `${order.event.name}, last year ${amount(order.event.lastYear, '')}`
    : `here about ${dayMonth(order.arrives)} · ${money(order.cost, currency)}`;
  const old = item.lots.findLast((lot) => lot.tooMuch > 0.05);
  const after = old && item.spoils > 0.5 ? `, for after ${dayMonth(old.bestBefore)}` : '';
  return [
    `Order ${amount(order.amount, item.unit)}${after}`,
    `${when}${order.parts ? ', in two deliveries' : ''} · ${why}`,
  ];
}

export const orderLegend = (shop) =>
  legend(
    ['block', COLOURS.dark, 'Lasts'],
    ['block', COLOURS.red, 'Too short'],
    ...(shop.stock.some((item) => item.spoils > 0)
      ? [['block', COLOURS.amber, 'Not sold before its date']]
      : []),
    ['upright', COLOURS.ink, 'A delivery takes this long'],
  );

/** Where the amount comes from. */
function whyThis({ order, unit }, event) {
  const { kind, expected, short, daily, days, here, pack } = order.reason;
  const packs = pack > 1 ? `, bought in ${number(pack)}s` : '';
  if (kind === 'left off') return `${number(expected)} should sell before the next delivery${packs}`;
  if (kind === 'big day') return `${amount(short, unit)} missing for ${event.name}${packs}`;
  return `${amount(daily * 7, unit)} a week, for ${many(days, 'day')}, less ${amount(here, unit)} here${packs}`;
}

/** Everything to order as messages, one for each supplier. */
const listCard = (orders) =>
  make(
    'details',
    { class: 'sums list' },
    make('summary', null, 'The order as a message to each supplier'),
    message(orders.map((item) => ({ item, amount: item.order.amount }))),
  );

export function orderList(shop, limit, reasons = false) {
  const list = byNeed(shop).slice(0, limit);
  const orders = toOrder(shop);
  return make(
    'ul',
    { class: 'runway' },
    list.map((item) => {
      const [what, why] = advice(item, shop);
      const picture = live((width) => runway(item, DAYS, width), 'bar');
      addTip(picture, item.name, [
        [amount(Math.max(0, item.onHand), item.unit), 'here'],
        item.use > 0 && [
          item.sellingDays < 15
            ? `${amount(item.use * 7, item.unit)} a week`
            : `${amount(item.use, item.unit)} a day`,
          'usual use',
        ],
        [many(item.lead, 'day'), 'to deliver'],
      ]);
      return make(
        'li',
        null,
        make(
          'div',
          { class: 'name' },
          make('b', null, item.name),
          make(
            'span',
            null,
            `${amount(Math.max(0, item.onHand), item.unit)} here${item.supplier ? ` · ${item.supplier}` : ''}`,
          ),
        ),
        picture,
        make(
          'span',
          { class: `lasts${item.daysLeft < item.lead && item.use > 0 ? ' bad' : ''}` },
          lasts(item),
          item.daysLeft > 0 && item.spoils > 0.5 && make('small', null, 'then too old'),
        ),
        make(
          'div',
          { class: 'advice' },
          make('b', null, what),
          make('span', null, why),
          reasons && orders.includes(item) && make('span', null, whyThis(item, shop.event)),
        ),
      );
    }),
  );
}

/** Sizes and colours side by side. Only for shops that sell the same thing in several kinds. */
function sizesCard(shop) {
  const groups = new Map();
  for (const item of shop.stock) {
    const at = item.name.lastIndexOf(', ');
    if (at < 0) continue;
    const name = item.name.slice(0, at);
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name).push([item.name.slice(at + 2), item]);
  }
  const several = [...groups].filter(([, list]) => list.length > 2 && list.some(([, item]) => item.use > 0));
  if (several.length < 2) return null;
  const gone = several.flatMap(([, list]) => list.filter(([, item]) => item.emptyDays > 0)).length;
  return card(
    'side',
    gone ? `${many(gone, 'size')} sold out` : 'No size is sold out',
    'Pieces here, by size',
    make(
      'ul',
      { class: 'sizes' },
      several.map(([name, list]) =>
        make(
          'li',
          null,
          make('span', null, name),
          list.map(([size, item]) =>
            make(
              'span',
              { class: `size${item.emptyDays ? ' none' : item.order ? ' few' : ''}` },
              make('i', null, size),
              make('b', null, String(Math.max(0, item.onHand))),
            ),
          ),
        ),
      ),
    ),
  );
}

const lines = (list) =>
  make(
    'ul',
    { class: 'lines' },
    list.map(([name, value, note, tone]) =>
      make(
        'li',
        null,
        make('b', null, name),
        make('b', { class: tone || null }, value),
        make('span', null, note),
      ),
    ),
  );

function clearCard(shop) {
  const { currency } = shop.settings;
  const over = leftOver(shop).map(({ item, lot, worth }) => [
    item.name,
    money(lot.past ? lot.amount * lot.cost : worth, currency),
    lot.past
      ? `${amount(lot.amount, item.unit)} to be used by ${dayMonth(lot.bestBefore)}`
      : `${amount(lot.tooMuch, item.unit)} will not sell by ${shortDate(lot.bestBefore)}`,
    'bad',
  ]);
  const named = new Set(over.map(([name]) => name));
  const slow = resting(shop, 'slow')
    .filter((g) => !named.has(g.name))
    .map((g) => [g.name, money(g.value, currency), `${amount(g.onHand, g.unit)} that hardly sell`]);
  const season = resting(shop, 'season').map((g) => [
    g.name,
    money(g.value, currency),
    `${amount(g.onHand, g.unit)}. Keep: sales start in ${nameOfMonth(g.month)}`,
  ]);
  const list = [...over, ...slow, ...season];
  if (!list.length) return null;
  return card(
    'side at-clear',
    over.length || slow.length ? 'Use up or clear' : 'Waiting for the season',
    'Cost of the goods',
    lines(list.slice(0, 5)),
  );
}

/** Lower the price now, or wait? Last year shows what still sells before the season is over. */
function seasonCard(shop) {
  const { currency } = shop.settings;
  const list = seasonEnds(shop);
  if (!list.length) return null;
  const [first] = list;
  const part = ({ name, left }) => (name ? `${name} ${left}` : null);
  return card(
    'side',
    first.left
      ? `About ${amount(first.left, first.unit)} of ${first.name} may be left over`
      : 'No sale needed before the season ends',
    'Goods that stop selling soon, at the pace of this year',
    lines(
      list
        .slice(0, 4)
        .map((g) => [
          g.name,
          g.left ? money(g.worth, currency) : `${amount(g.here, g.unit)} here`,
          g.left
            ? [
                `${amount(g.left, g.unit)} of ${number(Math.round(g.here))} left after ${dayMonth(g.end)}, at cost`,
                g.parts.slice(0, 4).map(part).filter(Boolean).join(' · '),
              ]
                .filter(Boolean)
                .join('. ')
            : `Customers for about ${number(Math.round(g.sales))} until ${dayMonth(g.end)}`,
          g.left ? 'bad' : null,
        ]),
    ),
  );
}

function wasteCard(shop) {
  const { currency } = shop.settings;
  const list = shop.losses(shop.known - 90, shop.known);
  if (!list.length) return null;
  const total = list.reduce((all, l) => all + l.cost, 0);
  const rest = list.slice(4).reduce((all, l) => all + l.cost, 0);
  const shown = [...list.slice(0, 4), ...(rest ? [{ name: 'Others', cost: rest }] : [])];
  return card(
    'side',
    list.length > 1 && list[0].cost > total * 0.3
      ? `${list[0].name}: ${percent(list[0].cost / total)} of the waste`
      : 'Thrown away',
    `${money(total, currency)} thrown away in 13 weeks`,
    make(
      'ul',
      { class: 'bars' },
      shown.map((l) =>
        make(
          'li',
          null,
          make('span', null, l.name, l.reason && make('em', null, ` ${l.reason.toLowerCase()}`)),
          make('b', null, money(l.cost, currency)),
          make('i', { style: `width:${((l.cost / list[0].cost) * 100).toFixed(1)}%` }),
        ),
      ),
    ),
  );
}

function dearerCard(shop) {
  const { currency } = shop.settings;
  const list = dearer(shop);
  if (!list.length) return null;
  return card(
    'side at-dearer',
    `${list[0].name} cost ${percent(list[0].share)} more`,
    'Supplier prices against two to six months ago',
    lines(
      list
        .slice(0, 3)
        .map((r) => [
          r.name,
          `${money(r.was, currency, true)} → ${money(r.now, currency, true)}`,
          `since ${dayMonth(r.since)}, about ${money(r.inFourWeeks, currency)} more every four weeks`,
        ]),
    ),
  );
}

export function stockPage(shop, state, refresh) {
  const { currency } = shop.settings;
  const { stock, known } = shop;
  const total = stock.reduce((all, item) => all + item.value, 0);
  const daily = stock.reduce((all, item) => all + item.use * item.cost, 0);
  const orders = toOrder(shop);
  const slow = resting(shop, 'slow').reduce((all, g) => all + g.value, 0);
  const minus = stock.filter((item) => item.minus).length;
  const [now, before] = [shop.between(known - 27, known), shop.between(known - 55, known - 28)];
  const wasteShare = (p) => (p.cost + p.wasted > 0 ? p.wasted / (p.cost + p.wasted) : 0);
  const list = byNeed(shop);
  const late = orders.filter((o) => o.order.late).length;
  return [
    tiles(
      tile(
        'To order',
        orders.length ? money(orderCost(orders), currency) : 'Nothing',
        many(orders.length, 'item') + (orders.some((o) => o.order.event) ? `, with ${shop.event.name}` : ''),
      ),
      tile(
        'Goods in stock, at cost',
        money(total, currency),
        minus
          ? `${many(minus, 'item')} must be counted first`
          : daily > 0 && `Enough for about ${many(Math.round(total / daily), 'day')}`,
        minus ? 'bad' : null,
      ),
      slow > 0 && tile('Hardly sells', money(slow, currency), `${percent(slow / total)} of the stock`),
      shop.between(0, known).wasted > 0 &&
        tile(
          'Thrown away in 4 weeks',
          money(now.wasted, currency),
          `${(100 * wasteShare(now)).toFixed(1)}% of goods used, before ${(100 * wasteShare(before)).toFixed(1)}%`,
        ),
    ),
    card(
      'eight tall',
      late
        ? `${many(late, 'item')} ${late === 1 ? 'runs' : 'run'} out before a delivery can come`
        : orders.length
          ? `${many(orders.length, 'item')} to order`
          : 'Nothing runs out before a delivery',
      `How long the goods last, from today to ${DAYS} days. Orders already on the way are not in the file.`,
      orderLegend(shop),
      orderList(shop, state.allStock ? list.length : Math.max(SHOWN, orders.length), true),
      orders.length > 0 && listCard(orders),
      list.length > SHOWN &&
        make(
          'button',
          { type: 'button', class: 'more', onclick: () => refresh({ allStock: !state.allStock }, '.more') },
          state.allStock ? 'Show fewer' : `Show all ${list.length}`,
        ),
    ),
    make(
      'div',
      { class: 'four stack' },
      sizesCard(shop),
      clearCard(shop),
      seasonCard(shop),
      dearerCard(shop),
      wasteCard(shop),
    ),
  ];
}
