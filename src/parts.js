// The building blocks that all four pages share.

import { periodName } from './days.js';
import { make } from './dom.js';
import { judge, LEVEL, share, span } from './findings.js';
import { money, percent } from './words.js';

/** A white card. The title says what the numbers show, the line under it says what they are. */
export const card = (size, title, line, ...children) =>
  make(
    'section',
    { class: `card ${size}` },
    title && make('h2', null, title),
    line && make('p', { class: 'soft' }, line),
    children,
  );

/** A place for a chart that is drawn again when its width changes. */
export function live(drawChart, className = 'chart') {
  const holder = make('div', { class: className });
  let width = 0;
  holder.redraw = () => holder.replaceChildren(drawChart(width || 320));
  new ResizeObserver(([{ contentRect }]) => {
    const now = Math.floor(contentRect.width);
    if (!now || now === width) return;
    width = now;
    holder.redraw();
  }).observe(holder);
  return holder;
}

/** tone: 'good', 'bad' or nothing for grey. */
export const tile = (name, value, note, tone) =>
  make(
    'div',
    { class: 'tile' },
    make('dt', null, name),
    make('dd', null, make('b', null, value), note && make('span', { class: tone || null }, note)),
  );
export const tiles = (...list) => make('dl', { class: 'tiles' }, list.filter(Boolean));

/** “▼ 18% from £20,886”. Coloured only when the change is more than the usual ups and downs. */
export function against(field, period, before, currency) {
  if (!before) return ['No earlier time to compare with'];
  if (before.basis === 'before') {
    const each = (p) => p[field] / Math.max(1, p.openDays);
    const moved = share(each(period), each(before));
    return [
      moved === null
        ? null
        : `${percent(Math.abs(moved))} ${moved < 0 ? 'less' : 'more'} a day than in ${periodName(before, period.kind)}`,
    ];
  }
  const moved = share(period[field], before[field]);
  if (moved === null) return [null];
  const verdict = judge(period, before);
  const was = `last year ${money(before[field], currency)}`;
  if (Math.abs(moved) < LEVEL) return [`About the same, ${was}`];
  const words = `${moved > 0 ? '▲' : '▼'} ${percent(Math.abs(moved))}, ${was}`;
  return [words, verdict === 'same' ? null : moved > 0 ? 'good' : 'bad'];
}

/** Says exactly which days stand beside which. */
export function basis(period, before) {
  if (!before) return null;
  const days = span(period);
  if (before.basis === 'before') return `${days}. No numbers from a year earlier in this file.`;
  const open =
    before.openDays === period.openDays ? '' : ` Open ${period.openDays} days, last year ${before.openDays}.`;
  const [plain, even] = [share(period.revenue, before.revenue), share(period.revenue, before.weekdays)];
  const weekdays =
    period.kind !== 'week' && before.weekdays > 0 && Math.abs(plain - even) >= 0.02
      ? ` On the same weekdays: ${even > 0 ? '+' : '−'}${percent(Math.abs(even))}.`
      : '';
  const chance = judge(period, before) === 'same' && Math.abs(plain) >= LEVEL;
  return `${days}, beside ${span(before)}.${open}${weekdays}${chance ? ' A difference like this can be chance.' : ''}`;
}

/** Week, month or quarter, and which one. The choice is kept when the page changes. */
export function periodPicker(shop, chosen, onChange) {
  const kinds = [
    ['week', 'Week'],
    ['month', 'Month'],
    ['quarter', 'Quarter'],
  ].map(([kind, words]) => {
    const input = make('input', { type: 'radio', name: 'kind', value: kind, checked: kind === chosen.kind });
    input.addEventListener('change', () => onChange(kind, 0, '[name=kind]:checked'));
    return make('label', null, input, make('span', null, words));
  });
  const list = shop.periods(chosen.kind).reverse();
  const select = make(
    'select',
    { 'aria-label': 'Which one' },
    list.map((p, i) =>
      make(
        'option',
        { value: i, selected: i === chosen.back },
        `${periodName(p, chosen.kind)}${p.partial ? ' so far' : ''}`,
      ),
    ),
  );
  select.addEventListener('change', () => onChange(chosen.kind, Number(select.value), '.picker select'));
  return make(
    'div',
    { class: 'picker' },
    make('fieldset', { class: 'switch' }, make('legend', { class: 'unseen' }, 'Show by'), kinds),
    select,
  );
}

export const link = (page, words) => make('a', { class: 'go', href: `#${page}`, 'data-page': page }, words);

export const legend = (...entries) =>
  make(
    'p',
    { class: 'legend' },
    entries.map(([kind, colour, words]) =>
      make('span', null, make('i', { class: kind, style: `--colour:${colour}` }), words),
    ),
  );
