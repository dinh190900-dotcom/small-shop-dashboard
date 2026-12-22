// Puts one shop on the page. Parts with nothing to say are left out.

import { busyHours, moneyChart, moneyTable, REVENUE, SPENT } from './charts.js';
import { dayMonth, longDate, periodName, plainDate, shortDate } from './days.js';
import { byId, make, shortTable, table } from './dom.js';
import { byWorry, shelf } from './shelf.js';
import { todoList } from './todo.js';
import { amount, money, percent } from './words.js';

const LEVELS = { now: 'Now', soon: 'Soon', look: 'Check' };
let stopWatching = () => {};

const panel = (id, title, line, ...children) =>
  make(
    'section',
    { id, class: 'part', 'aria-labelledby': `${id}-title` },
    make('header', null, make('h2', { id: `${id}-title` }, title), line && make('p', null, line)),
    make('div', { class: 'panel' }, children),
  );

const card = (id, title, line, ...children) =>
  make(
    'article',
    { id, class: 'card' },
    make('h3', null, title),
    line && make('p', { class: 'soft' }, line),
    children,
  );

function today(shop) {
  const list = todoList(shop);
  const items = list.map(({ level, place, title, note }) =>
    make(
      'li',
      { class: level },
      make('span', { class: 'level' }, LEVELS[level]),
      make('a', { href: `#${place}` }, title),
      make('span', { class: 'note' }, note),
    ),
  );
  return make(
    'section',
    { class: 'part today', 'aria-labelledby': 'today-title' },
    make(
      'div',
      { class: 'panel' },
      make(
        'div',
        { class: 'todo' },
        make('h2', { id: 'today-title' }, 'To do today'),
        list.length ? make('ol', null, items) : make('p', null, 'Nothing urgent. Enjoy the day.'),
      ),
      make('div', { class: 'watch' }, shelf(shop.stock, shop.settings.today)),
    ),
  );
}

const change = (now, before) => (before > 0 ? now / before - 1 : null);

function tile(title, value, detail, moved, goodUp = true) {
  const arrow =
    moved === null || moved === undefined || Math.abs(moved) < 0.005
      ? null
      : make(
          'span',
          { class: moved > 0 === goodUp ? 'good' : 'bad' },
          `${moved > 0 ? '▲' : '▼'} ${percent(Math.abs(moved))}`,
        );
  return make(
    'div',
    { class: 'tile' },
    make('dt', null, title),
    make('dd', null, make('b', null, value), make('span', null, arrow, arrow && detail ? ' ' : null, detail)),
  );
}

function tiles(shop, period) {
  const { currency } = shop.settings;
  const before = shop.compare(period);
  const than =
    before &&
    `vs ${before.kind === 'last year' ? 'a year ago' : `${dayMonth(before.from)} to ${dayMonth(before.to)}`}`;
  const margin = (p) => (p.revenue > 0 ? 1 - p.cost / p.revenue : 0);
  const moved = (field) => before && change(period[field], before[field]);
  const each = (p) => (p.receipts ? (p.revenue + p.refunded) / p.receipts : 0);
  return make(
    'dl',
    { class: 'tiles' },
    tile('Revenue', money(period.revenue, currency), than, moved('revenue')),
    tile(
      'Spent on goods',
      money(period.spent, currency),
      period.revenue > 0 && `${percent(period.spent / period.revenue)} of revenue`,
    ),
    tile(
      'Kept after goods',
      percent(margin(period)),
      before?.revenue > 0 && `was ${percent(margin(before))}`,
    ),
    tile(
      'Average receipt',
      money(each(period), currency, true),
      `${period.receipts.toLocaleString('en-GB')} receipts`,
    ),
    period.wasted > 0 && tile('Thrown away', money(period.wasted, currency), than, moved('wasted'), false),
    period.refunded > 0 &&
      tile(
        'Refunded',
        money(period.refunded, currency),
        `${percent(period.refunded / (period.revenue + period.refunded))} of sales`,
      ),
  );
}

function sells(shop, period) {
  const { currency } = shop.settings;
  const goods = shop.products(period);
  const top = Math.max(...goods.map((g) => g.revenue), 1);
  const returns = goods.some((g) => g.returned);
  const columns = [
    ['Product', ''],
    ['Revenue', 'bar'],
    ['Sold', 'number'],
    ['Kept', 'number'],
    ...(returns ? [['Returned', 'number']] : []),
  ];
  return card(
    'sells',
    'What sells',
    null,
    shortTable(
      'What sells',
      columns,
      goods.map((g) => [
        g.name,
        make(
          'span',
          { class: 'bar' },
          make(
            'span',
            null,
            make('i', { style: `width:${Math.max(0, (g.revenue / top) * 100).toFixed(1)}%` }),
          ),
          make('b', null, money(g.revenue, currency)),
        ),
        g.sold.toLocaleString('en-GB'),
        g.margin === null ? '–' : percent(g.margin),
        ...(returns ? [g.sold && g.returned ? percent(g.returned / g.sold) : '–'] : []),
      ]),
      8,
    ),
  );
}

function busy(shop, period) {
  const found = shop.hours(period);
  if (!found) return null;
  const { grid, words } = busyHours(found);
  return card('busy', 'When people come', words, grid);
}

function losses(shop, period) {
  const list = shop.losses(period);
  if (!list.length) return null;
  const { currency } = shop.settings;
  return card(
    'losses',
    'Thrown away',
    null,
    shortTable(
      'Thrown away',
      [
        ['Item', ''],
        ['Mostly', ''],
        ['Amount', 'number'],
        ['Cost', 'number'],
      ],
      list.map((l) => [l.name, l.reasons[0][0], amount(l.amount, l.unit), money(l.cost, currency)]),
      5,
    ),
  );
}

/** Tiles, chart and the parts that follow the chosen month or quarter. */
function moneyPart(shop) {
  const { currency } = shop.settings;
  let kind = 'month';
  let list = shop.periods(kind);
  let chosen = list.length - 1;
  const title = make('h3', { 'aria-live': 'polite' });
  const [numbers, chart, details, follow] = ['', 'chart', '', 'cards'].map((name) =>
    make('div', { class: name || null }),
  );

  const drawChart = (focus) => {
    const width = Math.max(260, Math.floor(chart.clientWidth) || 900);
    chart.replaceChildren(moneyChart(list, kind, chosen, currency, width, choose));
    if (focus) chart.querySelector('.chosen').focus();
  };
  const show = () => {
    const period = list[chosen];
    title.textContent = periodName(period, kind) + (period.partial ? `, up to ${dayMonth(period.to)}` : '');
    numbers.replaceChildren(tiles(shop, period));
    follow.replaceChildren(
      ...[sells(shop, period), busy(shop, period), losses(shop, period)].filter(Boolean),
    );
  };
  function choose(index, focus) {
    chosen = index;
    show();
    drawChart(focus);
  }
  const switches = [
    ['month', 'Months'],
    ['quarter', 'Quarters'],
  ].map(([value, words]) => {
    const input = make('input', { type: 'radio', name: 'period', value, checked: value === kind });
    input.addEventListener('change', () => {
      kind = value;
      list = shop.periods(kind);
      details.replaceChildren(moneyTable(list, kind, currency));
      choose(list.length - 1);
    });
    return make('label', null, input, make('span', null, words));
  });
  details.append(moneyTable(list, kind, currency));
  show();

  const part = panel(
    'money',
    'Money',
    null,
    make(
      'div',
      { class: 'row' },
      title,
      make('fieldset', { class: 'switch' }, make('legend', { class: 'unseen' }, 'Show by'), switches),
    ),
    numbers,
    make(
      'p',
      { class: 'legend' },
      make('span', null, make('i', { style: `background:${REVENUE}` }), 'Revenue'),
      make('span', null, make('i', { style: `background:${SPENT}` }), 'Spent on goods'),
      make('em', null, 'Choose a column to see that time.'),
    ),
    chart,
    make('details', null, make('summary', null, 'Show the numbers'), details),
  );
  const watcher = new ResizeObserver(() => drawChart());
  watcher.observe(chart);
  stopWatching = () => watcher.disconnect();
  return [part, make('div', { class: 'part follow' }, follow)];
}

const lasts = (item) => {
  if (item.onHand < 0) return 'Count it';
  if (item.onHand === 0) return item.order ? 'Sold out' : 'Not needed now';
  if (item.daysLeft > 180) return 'Hardly sells';
  return item.daysLeft < 1
    ? 'Less than a day'
    : `${Math.floor(item.daysLeft)} day${item.daysLeft < 2 ? '' : 's'}`;
};

function stockPart(shop) {
  const { currency, today: now } = shop.settings;
  const total = shop.stock.reduce((all, item) => all + item.value, 0);
  const dated = shop.stock.some((item) => item.lots.some((lot) => lot.bestBefore));
  const list = [...shop.stock].sort(byWorry);
  const rows = list.map((item) => {
    const first = item.lots.filter((lot) => lot.bestBefore).sort((a, b) => a.bestBefore - b.bestBefore)[0];
    const near = first && item.soon.length > 0;
    const date =
      first &&
      make(
        'span',
        { class: near ? 'mark soon' : null },
        first.bestBefore === now ? 'Today' : shortDate(first.bestBefore),
        near ? ` (${amount(first.amount, item.unit)})` : '',
      );
    return [
      item.name,
      make('span', { class: item.order?.late ? 'mark now' : null }, lasts(item)),
      item.order
        ? make(
            'span',
            { class: `mark ${item.order.late ? 'now' : 'soon'}` },
            amount(Math.max(item.order.amount, 1), item.unit),
          )
        : '–',
      amount(Math.max(0, item.onHand), item.unit),
      ...(dated ? [date ?? '–'] : []),
      money(item.value, currency),
    ];
  });
  return panel(
    'stock',
    'Stock on hand',
    `${money(total, currency)} of goods on ${dayMonth(now)}`,
    shortTable(
      'Stock on hand',
      [
        ['Item', ''],
        ['Lasts', ''],
        ['Order about', ''],
        ['In stock', 'number'],
        ...(dated ? [['Best before', '']] : []),
        ['Value', 'number'],
      ],
      rows,
      12,
    ),
    sizes(shop),
  );
}

/** Which sizes and colours are there. Only for shops that sell the same thing in several kinds. */
function sizes(shop) {
  const groups = new Map();
  for (const item of shop.stock) {
    const found = item.name.match(/^(.+), ([^,]+)$/);
    if (!found) continue;
    if (!groups.has(found[1])) groups.set(found[1], []);
    groups.get(found[1]).push([found[2], item]);
  }
  const several = [...groups].filter(([, list]) => list.length > 2);
  if (several.length < 2) return null;
  return make(
    'div',
    { class: 'sizes' },
    make('h3', null, 'Sizes on the rail'),
    make(
      'ul',
      null,
      several.map(([name, list]) =>
        make(
          'li',
          null,
          make('span', null, name),
          make(
            'ul',
            null,
            list.map(([size, item]) =>
              make(
                'li',
                { class: item.onHand <= 0 ? 'none' : item.order ? 'few' : null },
                size,
                make('b', null, item.onHand <= 0 ? 'none' : String(item.onHand)),
              ),
            ),
          ),
        ),
      ),
    ),
  );
}

function eventPart({ event }) {
  if (!event) return null;
  const rows = event.goods
    .sort((a, b) => b.short - a.short || b.lastYear - a.lastYear)
    .map((g) => [
      g.name,
      g.short <= 0.5
        ? 'Enough'
        : g.lead <= event.date - event.today
          ? make('span', { class: 'mark soon' }, `Buy ${amount(g.short, g.unit)}`)
          : 'Too late to order',
      amount(g.lastYear, g.unit),
      amount(g.good, g.unit),
    ]);
  return card(
    'event',
    `${event.name}, ${shortDate(event.date)}`,
    `What went in the last ${event.days} days a year ago, and what is here that keeps until then.`,
    shortTable(
      event.name,
      [
        ['Item', ''],
        ['To do', ''],
        ['Last year', 'number'],
        ['Here now', 'number'],
      ],
      rows,
      6,
    ),
  );
}

function risesPart({ stock, settings }) {
  const list = stock.filter((item) => item.rise).sort((a, b) => b.rise.share - a.rise.share);
  if (!list.length) return null;
  return card(
    'rises',
    'Prices going up',
    'Compared with two months ago.',
    shortTable(
      'Prices going up',
      [
        ['Item', ''],
        ['Was', 'number'],
        ['Now', 'number'],
        ['', 'number'],
      ],
      list.map((i) => [
        i.name,
        money(i.rise.was, settings.currency, true),
        money(i.rise.now, settings.currency, true),
        `+${percent(i.rise.share)}`,
      ]),
      5,
    ),
  );
}

function slowPart({ stock, settings }) {
  const list = stock.filter((item) => item.slow).sort((a, b) => b.value - a.value);
  if (!list.length) return null;
  return card(
    'slow',
    'Slow stock',
    'Money that sits on the shelf.',
    shortTable(
      'Slow stock',
      [
        ['Item', ''],
        ['In stock', 'number'],
        ['Last sold', 'number'],
        ['Value', 'number'],
      ],
      list.map((i) => [
        i.name,
        amount(i.onHand, i.unit),
        i.quiet < 2 ? 'Just now' : `${i.quiet} days ago`,
        money(i.value, settings.currency),
      ]),
      5,
    ),
  );
}

function checks(shop, changes, questions) {
  const { odd, rowsRead } = shop;
  const parts = [];
  if (odd.length) {
    parts.push(
      make(
        'details',
        { open: odd.length < 6 },
        make('summary', null, `${odd.length} rows to check`),
        shortTable(
          'Rows to check',
          [
            ['Sheet', ''],
            ['Row', 'number'],
            ['What looks odd', ''],
          ],
          odd.map((o) => [o.sheet, o.row ?? '–', o.why]),
          10,
        ),
      ),
    );
  }
  if (questions.length) {
    parts.push(
      make(
        'details',
        null,
        make('summary', null, `${questions.length} question${questions.length > 1 ? 's' : ''} for the owner`),
        table(
          'Questions for the owner',
          [
            ['Sheet', ''],
            ['Question', ''],
            ['Used until answered', ''],
          ],
          questions,
        ),
      ),
    );
  }
  if (changes.length) {
    const total = changes.reduce((all, row) => all + Number(row[2] || 0), 0);
    parts.push(
      make(
        'details',
        null,
        make('summary', null, `${total.toLocaleString('en-GB')} repairs made while cleaning this file`),
        table(
          'Repairs',
          [
            ['Sheet', ''],
            ['What was repaired', ''],
            ['Times', 'number'],
            ['Before', ''],
            ['After', ''],
          ],
          changes.map((row) =>
            [row[0], row[1], Number(row[2]).toLocaleString('en-GB'), row[3], row[4]].map(String),
          ),
        ),
      ),
    );
  }
  return panel(
    'file',
    'About this file',
    `${rowsRead.toLocaleString('en-GB')} rows read${odd.length ? '' : ', nothing looks odd'}.`,
    parts,
  );
}

export function showShop(shop, { changes = [], questions = [] } = {}) {
  stopWatching();
  const { name, today: now } = shop.settings;
  byId('shop-name').textContent = name;
  byId('shop-date').textContent = longDate(now);
  document.title = `${name}: shop dashboard`;
  if (shop.event) shop.event.today = now;
  const cards = [eventPart(shop), risesPart(shop), slowPart(shop)].filter(Boolean);
  const [moneyBlock, follow] = moneyPart(shop);
  byId('dashboard').replaceChildren(
    ...[
      shop.old > 45 && make('p', { class: 'aside' }, `These numbers stop on ${plainDate(now)}.`),
      today(shop),
      moneyBlock,
      follow,
      stockPart(shop),
      cards.length && make('div', { class: 'part' }, make('div', { class: 'cards' }, cards)),
      checks(shop, changes, questions),
    ].filter(Boolean),
  );
}
