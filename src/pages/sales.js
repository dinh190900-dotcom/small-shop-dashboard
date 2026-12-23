// Sales: do we earn more or less, and why?

import {
  COLOURS,
  differences,
  fewColumns,
  hourColumns,
  runningTotal,
  salesColumns,
  weekdayColumns,
} from '../charts.js';
import { dayMonth, periodName, plainDate, WEEKDAYS } from '../days.js';
import { make, table } from '../dom.js';
import { reasons, reasonsTitle, salesTitle } from '../findings.js';
import { against, basis, card, legend, link, live, periodPicker, tile, tiles } from '../parts.js';
import { count, many, money, percent } from '../words.js';

const SHOWN = { week: 13, month: 13, quarter: 6 };

/** Day by day totals added up. Closed days keep the total of the day before. */
function addUp(period, to) {
  const list = [];
  for (let day = period.from; day <= to; day++) list.push((list.at(-1) ?? 0) + (period.days.get(day) ?? 0));
  return list;
}

function whyCard(shop, period, before) {
  const { currency } = shop.settings;
  const list = reasons(period, before);
  if (!list) return null; // the file does not hold the same days of a year earlier
  const total = period.profit - before.profit;
  if (Math.abs(total) < before.profit * 0.02) return null; // nothing to explain
  // Fewer customers may only mean that what they wanted was not there.
  const gone = shop.stock.filter((item) => item.emptyDays > 6).sort((a, b) => b.emptyDays - a.emptyDays)[0];
  const missing =
    total < 0 && gone && period.to === shop.known
      ? `Part of it can be missing goods: ${gone.name} has been sold out for ${many(gone.emptyDays, 'day')}.`
      : null;
  return card(
    'four',
    reasonsTitle(list, total),
    `Gross profit was ${money(before.profit, currency)} last year, now ${money(period.profit, currency)}`,
    live((width) =>
      differences(
        list,
        { name: 'In all', note: 'gross profit', value: total },
        before.profit * 0.1,
        currency,
        width,
      ),
    ),
    missing && make('p', { class: 'note' }, missing),
    link('products', 'See which products'),
  );
}

/** A guess is not told to the last pound. */
const roughly = (value, currency) => money(Number(value.toPrecision(value < 1000 ? 1 : 2)), currency);

function runningCard(shop, period, before) {
  const { currency } = shop.settings;
  const now = addUp(period, period.to);
  const usable = before?.basis === 'last year';
  const back = period.from - before?.from;
  const then = usable ? addUp(shop.between(before.from, period.ends - back), period.ends - back) : null;
  const gap = then && now.at(-1) - then[now.length - 1];
  const rest = then && then.at(-1) - then[now.length - 1];
  const title = !then
    ? 'Net sales, added up'
    : Math.abs(gap) < then[now.length - 1] * 0.02
      ? 'Level with last year'
      : `${money(Math.abs(gap), currency)} ${gap > 0 ? 'ahead of' : 'behind'} last year`;
  const note =
    then && period.partial
      ? `The days after ${dayMonth(period.to)} brought ${money(rest, currency)} last year. The same again makes about ${roughly(now.at(-1) + rest, currency)} by ${dayMonth(period.ends)}.`
      : 'Added up day by day';
  return card(
    'six',
    title,
    note,
    then && legend(['line', COLOURS.green, 'This year'], ['line dashed', COLOURS.dark, 'Last year']),
    live((width) => runningTotal(period, now, then, currency, width)),
  );
}

/** Rent and wages have to be paid whatever is sold. */
function costsCard(shop, period) {
  const found = shop.afterCosts(period);
  if (!found) return null;
  const { currency } = shop.settings;
  const cash = (value) => money(value, currency);
  const { costs, left, paidOn } = found;
  const name = periodName(period, period.kind);
  const title = !period.partial
    ? left >= 0
      ? `${cash(left)} left after all costs`
      : `${cash(-left)} short after all costs`
    : left >= 0
      ? `The bills of ${name} are paid since ${dayMonth(paidOn)}`
      : `${cash(-left)} more pays the bills of ${name}`;
  const steps = [
    ['Gross profit', cash(period.profit)],
    period.wasted > 0 && ['Thrown away', `−${cash(period.wasted)}`],
    ...costs.map((cost) => [cost.name, `−${cash(cost.amount)}`]),
    [
      period.partial ? 'So far' : 'Left',
      left < 0 ? `−${cash(-left)}` : cash(left),
      left >= 0 ? 'good' : period.partial ? 'open' : 'bad',
    ],
  ].filter(Boolean);
  return card(
    'twelve',
    title,
    `The sheet Costs, for the whole ${period.kind}. Tax on the profit is not taken off.`,
    make(
      'dl',
      { class: 'steps' },
      steps.map(([what, value, tone]) =>
        make(
          'div',
          { class: tone && 'end' },
          make('dt', null, what),
          make('dd', { class: tone || null }, value),
        ),
      ),
    ),
  );
}

function rhythmCard(shop) {
  const rhythm = shop.rhythm();
  if (!rhythm) return null;
  const { currency } = shop.settings;
  const best = rhythm.weekdays.reduce((top, day, i, all) => (day.value > all[top].value ? i : top), 0);
  return card(
    'six',
    `${WEEKDAYS[best]} is the best day`,
    'Average of the last 12 weeks, also when another time is chosen',
    make('h3', null, 'Net sales by weekday'),
    live((width) =>
      fewColumns(weekdayColumns(rhythm.weekdays, currency), 'Net sales by weekday', width, 118),
    ),
    rhythm.hours && make('h3', null, 'Receipts by hour'),
    rhythm.hours && live((width) => fewColumns(hourColumns(rhythm.hours, 3), 'Receipts by hour', width, 92)),
  );
}

function numbersTable(shop, kind) {
  const { currency } = shop.settings;
  const list = shop.periods(kind).reverse().slice(0, 60);
  const whole = (value) => money(value, currency);
  const wasted = list.some((p) => p.wasted);
  return make(
    'details',
    { class: 'card twelve' },
    make('summary', null, 'All numbers, for the bookkeeper'),
    table(
      'All numbers',
      [
        [{ week: 'Week', month: 'Month', quarter: 'Quarter' }[kind], ''],
        ['Days open', 'number'],
        ['Net sales', 'number'],
        ['Refunds in it', 'number'],
        ['Cost of goods sold', 'number'],
        ['Gross profit', 'number'],
        ['Margin', 'number'],
        ...(wasted ? [['Thrown away', 'number']] : []),
        ['Goods bought', 'number'],
      ],
      list.map((p) => [
        periodName(p, kind) + (p.partial ? `, to ${plainDate(p.to)}` : ''),
        String(p.openDays),
        whole(p.revenue),
        whole(p.refunded),
        whole(p.cost),
        whole(p.profit),
        percent(p.margin),
        ...(wasted ? [whole(p.wasted)] : []),
        whole(p.spent),
      ]),
    ),
    make(
      'p',
      { class: 'soft' },
      'Net sales are after refunds. Gross profit is net sales less the cost of the goods that were sold, before waste, wages and rent. Goods bought are what the suppliers were paid in that time, so they do not belong to the sales beside them.',
    ),
  );
}

export function salesPage(shop, state, refresh) {
  const { currency } = shop.settings;
  const all = shop.periods(state.kind);
  // The latest columns, or those around an older choice.
  const end = state.back < SHOWN[state.kind] ? all.length : all.length - state.back + 3;
  const start = Math.max(0, end - SHOWN[state.kind]);
  const list = all
    .slice(start, end)
    .map((period) => ({ period, before: shop.compare(period) }))
    .map(({ period, before }) => ({ period, before: before?.basis === 'last year' ? before : null }));
  const chosen = all.length - 1 - state.back - start;
  const period = all[all.length - 1 - state.back];
  const before = shop.compare(period);
  const usable = before?.basis === 'last year';
  const each = (p) => p.revenue / Math.max(1, p.receipts);
  const choose = (i, focus) =>
    refresh({ back: all.length - 1 - start - i }, focus && '.period[aria-pressed=true]');
  const marginMoved = usable && Math.round((period.margin - before.margin) * 100);

  const why = whyCard(shop, period, before);

  return [
    make(
      'div',
      { class: 'head' },
      make(
        'div',
        null,
        make('h2', null, salesTitle(period, before, state.kind)),
        make('p', { class: 'soft' }, basis(period, before)),
      ),
      periodPicker(shop, state, (kind, back, focus) => refresh({ kind, back }, focus)),
    ),
    tiles(
      tile('Net sales', money(period.revenue, currency), ...against('revenue', period, before, currency)),
      tile('Gross profit', money(period.profit, currency), ...against('profit', period, before, currency)),
      tile(
        'Gross margin',
        percent(period.margin),
        period.costKnown < 0.995
          ? `Cost known for ${percent(period.costKnown)} of sales`
          : usable && (marginMoved ? `Last year ${percent(before.margin)}` : 'The same as last year'),
      ),
      period.receipts !== null &&
        tile('Receipts', count(period.receipts), usable && `Last year ${count(before.receipts)}`),
      period.receipts !== null &&
        tile(
          'Average receipt',
          money(each(period), currency, true),
          usable && `Last year ${money(each(before), currency, true)}`,
        ),
    ),
    card(
      why ? 'eight' : 'twelve',
      `Net sales by ${state.kind}`,
      'Choose a column to see that time.',
      list.some((entry) => entry.before) &&
        legend(['block', COLOURS.green, 'Chosen'], ['line', COLOURS.ink, 'Same days last year']),
      live((width) => {
        const fit = Math.max(6, Math.floor((width - 48) / 19));
        const from = Math.max(0, Math.min(chosen, list.length - fit));
        return salesColumns(
          list.slice(from, from + Math.max(fit, 1)),
          chosen - from,
          state.kind,
          currency,
          width,
          (i, focus) => choose(i + from, focus),
        );
      }),
    ),
    why,
    costsCard(shop, period),
    runningCard(shop, period, before),
    rhythmCard(shop),
    numbersTable(shop, state.kind),
  ];
}
