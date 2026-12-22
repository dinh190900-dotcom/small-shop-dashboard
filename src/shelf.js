// The shelf: goods drawn as they are kept, filled to how long they will last. Full is two weeks or more.

import { dayMonth } from './days.js';
import { draw, make } from './dom.js';

const FULL = 14;
const LINE = {
  fill: 'none',
  stroke: '#3b332b',
  'stroke-width': 1.3,
  'stroke-linejoin': 'round',
  'stroke-linecap': 'round',
};

const SHAPES = {
  bottle: {
    body: 'M36 14h18v16c0 8 12 12 12 26v46a6 6 0 0 1-6 6H30a6 6 0 0 1-6-6V56c0-14 12-18 12-26z',
    top: 40,
    extra: ['M34 6h22v8H34z', 'M31 66v28'],
  },
  jar: {
    body: 'M22 30h46c6 4 8 9 8 15v55a8 8 0 0 1-8 8H22a8 8 0 0 1-8-8V45c0-6 2-11 8-15z',
    top: 40,
    extra: ['M20 18h50v12H20z', 'M23 52v36', 'M27 18v12M36 18v12M45 18v12M54 18v12M63 18v12'],
  },
  vase: {
    body: 'M30 48h30l6 50a9 9 0 0 1-9 10H33a9 9 0 0 1-9-10z',
    top: 52,
    extra: ['M45 48V22', 'M38 48 30 28', 'M52 48l8-20', 'M34 66l-2 26'],
  },
  box: {
    body: 'M13 40h64v68H13z',
    top: 40,
    extra: ['M13 40 21 30h48l8 10', 'M13 58h64M13 76h64M13 92h64', 'M37 45h16'],
  },
};
const FLOWERS = [
  [45, 17],
  [28, 23],
  [62, 23],
];

const shapeOf = (unit) => {
  if (['l', 'ml', 'bottle'].includes(unit)) return 'bottle';
  if (['kg', 'g', 'tin', 'jar'].includes(unit)) return 'jar';
  return ['stem', 'pot'].includes(unit) ? 'vase' : 'box';
};

function state(item, today) {
  const wasted = item.soon.find((lot) => lot.tooMuch * lot.cost > 0.5 || lot.past);
  if (item.onHand <= 0) return ['out', 'Sold out'];
  const days =
    item.daysLeft < 1
      ? 'Less than a day'
      : item.daysLeft < 2
        ? '1 day'
        : item.daysLeft > 90
          ? 'Hardly sells'
          : `${Math.floor(item.daysLeft)} days`;
  if (item.order?.late) return ['out', days];
  if (wasted)
    return ['soon', wasted.bestBefore <= today ? 'Check today' : `Sell by ${dayMonth(wasted.bestBefore)}`];
  return [item.order ? 'soon' : 'fine', days];
}

let count = 0;
function vessel(item, today) {
  const kind = shapeOf(item.unit);
  const { body, top, extra } = SHAPES[kind];
  const [mood, words] = state(item, today);
  const share = item.onHand > 0 ? Math.max(0.06, Math.min(1, item.daysLeft / FULL)) : 0;
  const height = (108 - top) * share;
  const clip = `vessel-${count++}`;
  return make(
    'li',
    { class: `vessel ${mood}` },
    draw(
      'svg',
      { viewBox: '0 0 90 112', 'aria-hidden': 'true' },
      draw('clipPath', { id: clip }, draw('path', { d: body })),
      draw('path', { d: body, fill: '#fff' }),
      draw(
        'g',
        { 'clip-path': `url(#${clip})` },
        draw('rect', { class: 'level', x: 0, y: 108 - height, width: 90, height }),
      ),
      draw('path', { d: body, ...LINE }),
      extra.map((d) => draw('path', { d, ...LINE })),
      kind === 'vase' &&
        FLOWERS.map(([x, y]) => [
          ...[0, 72, 144, 216, 288].map((turn) =>
            draw('ellipse', {
              cx: x,
              cy: y - 5,
              rx: 3.4,
              ry: 5,
              class: 'petal',
              transform: `rotate(${turn} ${x} ${y})`,
            }),
          ),
          draw('circle', { cx: x, cy: y, r: 2.4, fill: '#e9c46a', stroke: '#3b332b', 'stroke-width': 1 }),
        ]).flat(),
    ),
    make('strong', null, item.name),
    make('span', null, words),
  );
}

const worry = (item) => {
  if (item.soon.some((lot) => lot.past)) return -3;
  if (item.order?.late) return -2 + Math.min(item.daysLeft, 90) / 100;
  if (item.soon.some((lot) => lot.tooMuch * lot.cost > 0.5)) return -1;
  if (item.order) return 0;
  return item.onHand > 0 ? Math.min(item.daysLeft, 9999) : 99999;
};
export const byWorry = (a, b) => worry(a) - worry(b);

export function shelf(stock, today) {
  const goods = stock
    .filter((item) => item.onHand > 0 || item.order)
    .sort(byWorry)
    .slice(0, 8);
  return make(
    'ul',
    { class: 'shelf', 'aria-label': 'Goods to watch, and how long they last' },
    goods.map((item) => vessel(item, today)),
  );
}
