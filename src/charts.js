// The charts. Each one gets the width it has and gives back a picture made of plain SVG.
// Green is always the chosen time or thing, grey is what it is compared with, and red and amber are
// kept for goods that need attention.

import { dayMonth, monthOnly, parts, periodName, WEEKDAYS } from './days.js';
import { draw } from './dom.js';
import { addTip } from './tip.js';
import { money, shortMoney, signed, ticks } from './words.js';

export const COLOURS = {
  green: '#2f7d4f',
  pale: '#b7d1c1',
  grey: '#c4beb5',
  dark: '#7d756c',
  ink: '#29241f',
  red: '#b3372a',
  amber: '#d9952b',
};

const svg = (width, height, label, ...children) =>
  draw(
    'svg',
    { viewBox: `0 0 ${width} ${height}`, width, height, role: 'group', 'aria-label': label },
    children,
  );
const text = (x, y, words, props = {}) => draw('text', { x, y, ...props }, words);
const line = (x1, y1, x2, y2, props) => draw('line', { x1, y1, x2, y2, ...props });

/** A bar with two round corners at the end away from the line it stands on. */
function bar(x, y, width, height, colour, side = 'top') {
  if (width <= 0 || height <= 0) return null;
  const r = Math.min(3, width / 2, height / 2);
  const d = {
    top: `M${x} ${y + height}V${y + r}q0 ${-r} ${r} ${-r}h${width - 2 * r}q${r} 0 ${r} ${r}V${y + height}z`,
    right: `M${x} ${y}h${width - r}q${r} 0 ${r} ${r}v${height - 2 * r}q0 ${r} ${-r} ${r}h${r - width}z`,
    left: `M${x + width} ${y}h${r - width}q${-r} 0 ${-r} ${r}v${height - 2 * r}q0 ${r} ${r} ${r}h${width - r}z`,
    none: `M${x} ${y}h${width}v${height}h${-width}z`,
  }[side];
  return draw('path', { d, fill: colour });
}

function moneyAxis(steps, y, left, right, currency) {
  return steps.map((step) => [
    line(left, y(step), right, y(step), { class: step ? 'grid' : 'base' }),
    text(left - 8, y(step) + 4, shortMoney(step, currency), { 'text-anchor': 'end' }),
  ]);
}

/** Net sales of each period, with last year as a short line across the same column. */
export function salesColumns(list, chosen, kind, currency, width, choose) {
  const [left, height, base] = [48, 236, 196];
  const tops = list.flatMap(({ period, before }) => [period.revenue, before?.revenue ?? 0]);
  const top = Math.max(...tops, 1);
  const steps = ticks(top).filter((step) => step <= top);
  const y = (value) => base - (base - 22) * (Math.max(0, value) / top);
  const slot = (width - left) / list.length;
  const wide = Math.min(34, slot * 0.62);
  const columns = list.map(({ period, before }, i) => {
    const centre = left + slot * (i + 0.5);
    const { year, month, date } = parts(period.from);
    const name = `${periodName(period, kind)}${period.partial ? ', so far' : ''}`;
    const small = {
      week: `${date}`,
      month: monthOnly(period.from).slice(0, slot < 36 ? 1 : 3),
      quarter: `Q${(month + 2) / 3}`,
    }[kind];
    const starts = (from) => (kind === 'week' ? parts(from).date <= 7 : parts(from).month === 1);
    const close = list.slice(1, Math.ceil(44 / slot) + 1).some((next) => starts(next.period.from));
    const newLine = i === 0 ? !close : starts(period.from);
    const group = draw(
      'g',
      {
        class: 'period',
        tabindex: 0,
        role: 'button',
        'aria-pressed': String(i === chosen),
        'aria-label': `${name}: ${money(period.revenue, currency)}${before ? `, last year ${money(before.revenue, currency)}` : ''}`,
      },
      draw('rect', { x: left + slot * i, y: 2, width: slot, height: height - 4, class: 'slot' }),
      bar(
        centre - wide / 2,
        y(period.revenue),
        wide,
        base - y(period.revenue),
        i === chosen ? COLOURS.green : COLOURS.pale,
      ),
      before &&
        line(centre - wide / 2 - 4, y(before.revenue), centre + wide / 2 + 4, y(before.revenue), {
          class: 'tick',
        }),
      i === chosen &&
        text(
          centre,
          Math.min(y(period.revenue), before ? y(before.revenue) : base) - 7,
          shortMoney(period.revenue, currency),
          {
            'text-anchor': 'middle',
            class: 'strong',
          },
        ),
      text(centre, base + 17, small, { 'text-anchor': 'middle', class: i === chosen ? 'strong' : null }),
      newLine &&
        text(centre, base + 33, kind === 'week' ? monthOnly(period.from) : String(year), {
          'text-anchor': 'middle',
        }),
    );
    group.addEventListener('click', () => choose(i));
    group.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      choose(i, true);
    });
    addTip(group, name, [
      [money(period.revenue, currency), 'net sales', i === chosen ? COLOURS.green : COLOURS.pale],
      before && [money(before.revenue, currency), 'same days last year', COLOURS.ink],
    ]);
    return group;
  });
  return svg(width, height, 'Net sales', moneyAxis(steps, y, left, width, currency), columns);
}

/** From last year's gross profit to this year's, step by step. */
export function bridge(start, steps, end, currency, width) {
  const [row, bars, top] = [44, 16, 8];
  const left = Math.min(118, width * 0.34);
  const right = width - 76;
  const levels = [start.value];
  for (const step of steps) levels.push(levels.at(-1) + step.value);
  const [low, high] = [Math.min(0, ...levels), Math.max(...levels, end.value, 1)];
  const x = (value) => left + ((value - low) / (high - low)) * (right - left);
  const rows = [
    { ...start, from: 0, to: start.value, colour: COLOURS.grey, words: money(start.value, currency) },
    ...steps.map((step, i) => ({
      ...step,
      from: levels[i],
      to: levels[i + 1],
      colour: step.value < 0 ? COLOURS.dark : COLOURS.pale,
      words: signed(step.value, currency),
    })),
    { ...end, from: 0, to: end.value, colour: COLOURS.green, words: money(end.value, currency) },
  ];
  return svg(
    width,
    rows.length * row + top,
    'Why gross profit changed',
    line(x(0), 0, x(0), rows.length * row + top, { class: 'base' }),
    rows.map((r, i) => {
      const y = top + i * row;
      const [a, b] = [Math.min(x(r.from), x(r.to)), Math.max(x(r.from), x(r.to))];
      const side =
        r.from === 0 && i !== 0 && i !== rows.length - 1 ? 'none' : r.to >= r.from ? 'right' : 'left';
      return [
        text(0, y + 13, r.name, { class: 'strong' }),
        text(0, y + 28, r.note),
        bar(a, y + 3, Math.max(1.5, b - a), bars, r.colour, b - a < 6 ? 'none' : side),
        i < rows.length - 1 && line(x(r.to), y + 3 + bars, x(r.to), y + row + 3, { class: 'join' }),
        text(b + 7, y + 15, r.words, { class: 'strong' }),
      ];
    }),
  );
}

/** The running total of a period beside last year's. Last year goes on to the end, as a guide. */
export function runningTotal(period, now, before, currency, width) {
  const [left, height, base] = [48, 262, 232];
  const right = width - 12;
  const length = Math.max(period.ends - period.from, 1);
  const top = Math.max(now.at(-1) ?? 0, before?.at(-1) ?? 0, 1);
  const steps = ticks(top).filter((step) => step <= top);
  const y = (value) => base - (base - 16) * (value / top);
  const x = (i) => left + ((right - left) * i) / length;
  const path = (list) =>
    list.map((value, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(value).toFixed(1)}`).join('');
  const dates = [0, 0.25, 0.5, 0.75, 1].map((part) => Math.round(length * part));
  const last = now.length - 1;
  const cursor = line(0, 16, 0, base, { class: 'cursor', visibility: 'hidden' });
  const picture = svg(
    width,
    height,
    'Net sales added up day by day',
    moneyAxis(steps, y, left, right, currency),
    dates.map((i, n) =>
      text(x(i), base + 18, dayMonth(period.from + i), {
        'text-anchor': n === 0 ? 'start' : n === 4 ? 'end' : 'middle',
      }),
    ),
    before &&
      draw('path', { d: path(before), class: 'line', stroke: COLOURS.dark, 'stroke-dasharray': '5 4' }),
    draw('path', { d: path(now), class: 'line', stroke: COLOURS.green }),
    draw('circle', { cx: x(last), cy: y(now[last]), r: 4.5, fill: COLOURS.green, class: 'dot' }),
    cursor,
  );
  const spots = Array.from({ length: length + 1 }, (_, i) => {
    const spot = draw('rect', {
      x: x(i) - (right - left) / length / 2,
      y: 0,
      width: (right - left) / length,
      height: base,
      fill: 'transparent',
    });
    addTip(spot, dayMonth(period.from + i), [
      i <= last && [money(now[i], currency), 'this year', COLOURS.green],
      before?.[i] !== undefined && [money(before[i], currency), 'last year', COLOURS.dark],
    ]);
    spot.addEventListener('pointerenter', () => {
      cursor.setAttribute('x1', x(i));
      cursor.setAttribute('x2', x(i));
      cursor.setAttribute('visibility', 'visible');
    });
    return spot;
  });
  picture.addEventListener('pointerleave', () => cursor.setAttribute('visibility', 'hidden'));
  picture.append(...spots);
  return picture;
}

/** A few columns with their value on top. entries: { name, long, value, words, strong } */
export function fewColumns(entries, label, width, height = 150) {
  const base = height - 22;
  const top = Math.max(...entries.map((e) => e.value), 1);
  const slot = width / entries.length;
  const wide = Math.min(46, slot * 0.68);
  const every = Math.ceil(26 / slot);
  return svg(
    width,
    height,
    label,
    line(0, base, width, base, { class: 'base' }),
    entries.map((e, i) => {
      const [centre, tall] = [slot * (i + 0.5), ((base - 20) * e.value) / top];
      const group = draw(
        'g',
        { tabindex: e.value ? 0 : null, role: 'img', 'aria-label': `${e.long}: ${e.words}` },
        draw('rect', { x: slot * i, y: 0, width: slot, height: base, fill: 'transparent' }),
        bar(centre - wide / 2, base - tall, wide, tall, e.strong ? COLOURS.green : COLOURS.pale),
        e.label &&
          text(centre, base - tall - 6, e.label, {
            'text-anchor': 'middle',
            class: e.strong ? 'strong' : null,
          }),
        i % every === 0 &&
          text(centre, base + 16, e.name, { 'text-anchor': 'middle', class: e.strong ? 'strong' : null }),
      );
      if (e.value) addTip(group, e.long, [[e.words, e.soft ?? '', e.strong ? COLOURS.green : COLOURS.pale]]);
      return group;
    }),
  );
}

export const weekdayColumns = (weekdays, currency) => {
  const top = Math.max(...weekdays.map((d) => d.value));
  return weekdays.map((day, i) => ({
    name: WEEKDAYS[i].slice(0, 3),
    long: WEEKDAYS[i],
    value: day.value,
    label: day.days ? shortMoney(day.value, currency) : 'Closed',
    words: money(day.value, currency),
    soft: 'on an average day',
    strong: day.value === top,
  }));
};

export function hourColumns(hours, many = 1) {
  const top = [...hours].sort((a, b) => b.value - a.value).slice(0, many);
  return hours.map((h) => ({
    name: String(h.hour),
    long: `${h.hour}:00 to ${h.hour + 1}:00`,
    value: h.value,
    words: h.value.toFixed(1),
    soft: 'receipts on average',
    strong: top.includes(h),
  }));
}

/** One line over the months, with the first, the highest and the last point named. */
export function monthLine(list, currency, width) {
  const [height, base] = [152, 124];
  const top = Math.max(...list.map((m) => m.revenue), 1);
  const [left, right] = [6, width - 8];
  const x = (i) => left + ((right - left) * i) / Math.max(1, list.length - 1);
  const y = (value) => base - ((base - 24) * Math.max(0, value)) / top;
  const last = list.length - 1;
  const high = list.findIndex((m) => m.revenue === top);
  const end = list[last].partial && last > 0 ? last - 1 : last;
  const path = (points) =>
    points.map(([i, m], n) => `${n ? 'L' : 'M'}${x(i).toFixed(1)} ${y(m.revenue).toFixed(1)}`).join('');
  const all = list.map((m, i) => [i, m]);
  const anchor = (i) => (i < 2 ? 'start' : i > last - 2 ? 'end' : 'middle');
  return svg(
    width,
    height,
    'Net sales by month',
    line(0, base, width, base, { class: 'base' }),
    draw('path', { d: path(all.slice(0, end + 1)), class: 'line', stroke: COLOURS.green }),
    end < last &&
      draw('path', {
        d: path(all.slice(end)),
        class: 'line',
        stroke: COLOURS.green,
        'stroke-dasharray': '3 4',
      }),
    draw('circle', { cx: x(last), cy: y(list[last].revenue), r: 4, fill: COLOURS.green, class: 'dot' }),
    text(x(high), y(top) - 9, shortMoney(top, currency), { 'text-anchor': anchor(high), class: 'strong' }),
    high !== last &&
      text(
        x(last),
        y(list[last].revenue) + (list[last - 1]?.revenue > list[last].revenue ? 18 : -9),
        shortMoney(list[last].revenue, currency),
        {
          'text-anchor': 'end',
          class: 'strong',
        },
      ),
    [0, Math.round(last / 2), last].map((i) =>
      text(x(i), base + 18, `${monthOnly(list[i].from)} ${String(parts(list[i].from).year).slice(2)}`, {
        'text-anchor': anchor(i),
      }),
    ),
    all.map(([i, m]) => {
      const wide = (right - left) / Math.max(1, last);
      const spot = draw('rect', { x: x(i) - wide / 2, y: 0, width: wide, height: base, fill: 'transparent' });
      addTip(spot, `${periodName(m, 'month')}${m.partial ? ', so far' : ''}`, [
        [money(m.revenue, currency), 'net sales', COLOURS.green],
      ]);
      return spot;
    }),
  );
}

/** How many days the goods last, with a mark where a delivery ordered today would arrive. */
export function runway(item, days, width) {
  const [height, top, tall] = [26, 7, 12];
  const x = (value) => (Math.min(value, days) / days) * width;
  const late = item.daysLeft < item.lead;
  const usable = x(item.daysLeft);
  const all = x(item.daysLeft + item.spoils);
  return svg(
    width,
    height,
    '',
    draw('rect', { x: 0, y: top, width, height: tall, rx: 3, class: 'track' }),
    [7, 14, 21].filter((d) => d < days).map((d) => line(x(d), 0, x(d), height, { class: 'grid' })),
    bar(0, top, usable, tall, late ? COLOURS.red : COLOURS.dark, item.spoils > 0 ? 'none' : 'right'),
    item.spoils > 0 && bar(usable + 1, top, Math.max(2, all - usable - 1), tall, COLOURS.amber, 'right'),
    line(x(item.lead), 2, x(item.lead), height - 2, { class: 'tick' }),
  );
}

/** Net sales with the gross profit inside it, as one bar. */
export function earned(product, top, width) {
  const [height, tall] = [20, 12];
  const x = (value) => (Math.max(0, value) / top) * width;
  return svg(
    width,
    height,
    '',
    bar(0, 4, x(product.revenue), tall, COLOURS.grey, 'right'),
    product.profit > 0 && bar(0, 4, x(product.profit), tall, COLOURS.green, 'none'),
  );
}

/** A change to the left or right of a middle line. */
export function changeBar(value, top, width) {
  const [height, tall, middle] = [20, 12, width / 2];
  const long = (Math.abs(value) / top) * (middle - 1);
  return svg(
    width,
    height,
    '',
    line(middle, 0, middle, height, { class: 'base' }),
    value > 0
      ? bar(middle, 4, long, tall, COLOURS.green, 'right')
      : bar(middle - long, 4, long, tall, COLOURS.dark, 'left'),
  );
}
