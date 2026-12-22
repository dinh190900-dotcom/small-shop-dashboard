// The two charts. Both have a table with the same numbers.

import { monthOnly, parts, periodName, plainDate } from './days.js';
import { draw, make, table } from './dom.js';
import { addTip } from './tip.js';
import { money, ticks } from './words.js';

export const REVENUE = '#2f7d4f';
export const SPENT = '#cc8a2c';
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

/** A column with a round top that stands on the line. */
function column(x, y, width, height, colour) {
  const r = Math.min(4, width / 2, height);
  return draw('path', {
    fill: colour,
    d: `M${x} ${y + height}v${r - height}q0 ${-r} ${r} ${-r}h${width - 2 * r}q${r} 0 ${r} ${r}v${height - r}z`,
  });
}

const shortMoney = (value, currency) =>
  value >= 10000
    ? `${currency}${currency.length > 1 ? ' ' : ''}${(value / 1000).toLocaleString('en-GB', { maximumFractionDigits: 1 })}K`
    : money(value, currency);

export function moneyChart(periods, kind, chosen, currency, width, choose) {
  const [left, bottom, height] = [60, 44, 280];
  const steps = ticks(Math.max(...periods.map((p) => Math.max(p.revenue, p.spent))));
  const y = (value) => 14 + (height - bottom - 14) * (1 - value / steps.at(-1));
  const slot = (width - left) / periods.length;
  const bar = Math.max(4, Math.min(24, slot * 0.34));
  const every = slot < 30 ? 2 : 1;
  const axis = steps.map((step) => [
    draw('line', { x1: left, x2: width, y1: y(step), y2: y(step), class: step ? 'grid' : 'base' }),
    draw('text', { x: left - 8, y: y(step) + 4, 'text-anchor': 'end' }, shortMoney(step, currency)),
  ]);
  const marks = periods.map((period, i) => {
    const middle = left + slot * (i + 0.5);
    const { year, month } = parts(period.from);
    const name = `${periodName(period, kind)}${period.partial ? ', so far' : ''}`;
    const group = draw(
      'g',
      {
        class: `period${i === chosen ? ' chosen' : ''}`,
        tabindex: 0,
        role: 'button',
        'aria-pressed': String(i === chosen),
        'aria-label': `${name}: revenue ${money(period.revenue, currency)}, spent on goods ${money(period.spent, currency)}`,
      },
      draw('rect', {
        x: left + slot * i + 1,
        y: 4,
        width: slot - 2,
        height: height - 8,
        rx: 8,
        class: 'slot',
      }),
      column(middle - bar - 1, y(period.revenue), bar, y(0) - y(period.revenue), REVENUE),
      period.spent > 0 && column(middle + 1, y(period.spent), bar, y(0) - y(period.spent), SPENT),
      (periods.length - 1 - i) % every === 0 &&
        draw(
          'text',
          { x: Math.min(middle, width - 14), y: height - 24, 'text-anchor': 'middle' },
          kind === 'month' ? monthOnly(period.from) : `Q${(month + 2) / 3}`,
        ),
      (i === 0 || month === 1) &&
        draw(
          'text',
          { x: Math.min(middle, width - 14), y: height - 9, 'text-anchor': 'middle', class: 'year' },
          String(year),
        ),
    );
    group.addEventListener('click', () => choose(i));
    group.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      choose(i, true);
    });
    addTip(group, name, [
      [money(period.revenue, currency), 'revenue', REVENUE],
      [money(period.spent, currency), 'spent on goods', SPENT],
    ]);
    return group;
  });
  return draw(
    'svg',
    {
      class: 'money-chart',
      viewBox: `0 0 ${width} ${height}`,
      width,
      height,
      role: 'group',
      'aria-label': 'Revenue and money spent on goods',
    },
    axis.flat(),
    marks,
  );
}

export function moneyTable(periods, kind, currency) {
  return table(
    'Revenue and money spent on goods',
    [
      [kind === 'month' ? 'Month' : 'Quarter', ''],
      ['Revenue', 'number'],
      ['Spent on goods', 'number'],
      ['Difference', 'number'],
    ],
    [...periods]
      .reverse()
      .map((p) => [
        periodName(p, kind) + (p.partial ? `, to ${plainDate(p.to)}` : ''),
        money(p.revenue, currency),
        money(p.spent, currency),
        money(p.revenue - p.spent, currency),
      ]),
  );
}

const hourName = (hour) => `${hour}:00`;

export function busyHours({ hours, rows }) {
  const top = Math.max(...rows.flat());
  const grid = make(
    'table',
    { class: 'heat' },
    make('caption', { class: 'unseen' }, 'Receipts in an average hour'),
    make(
      'thead',
      null,
      make(
        'tr',
        null,
        make('td'),
        hours.map((hour) => make('th', { scope: 'col' }, make('span', null, String(hour)))),
      ),
    ),
    make(
      'tbody',
      null,
      rows.map((row, day) =>
        make(
          'tr',
          null,
          make('th', { scope: 'row' }, DAYS[day].slice(0, 3)),
          row.map((value, i) => {
            const cell = make(
              'td',
              { style: `--share:${(value / top).toFixed(3)}` },
              make('span', { class: 'unseen' }, value.toFixed(1)),
            );
            addTip(cell, `${DAYS[day]}, ${hourName(hours[i])} to ${hourName(hours[i] + 1)}`, [
              [value.toFixed(1), 'receipts on average'],
            ]);
            return cell;
          }),
        ),
      ),
    ),
  );
  const [day, at] = rows
    .flatMap((row, d) => row.map((value, i) => [d, i, value]))
    .sort((a, b) => b[2] - a[2])[0];
  const quiet = rows
    .map((row, d) => [d, row.reduce((a, b) => a + b, 0)])
    .filter(([, total]) => total > 0)
    .sort((a, b) => a[1] - b[1])[0][0];
  return { grid, words: `Busiest on ${DAYS[day]} at ${hourName(hours[at])}, quietest on ${DAYS[quiet]}.` };
}
