// Products: what earns the money, and what changed?

import { changeBar, COLOURS, earned, monthLine } from '../charts.js';
import { dayMonth } from '../days.js';
import { make } from '../dom.js';
import { dearer, share } from '../findings.js';
import { basis, card, legend, live, periodPicker } from '../parts.js';
import { family } from '../stock.js';
import { count, many, money, percent, signed } from '../words.js';

const SHOWN = 10;

/** What stands out, and in which product. */
function finding(goods, before) {
  const known = goods.filter((g) => g.profit !== null);
  if (!known.length) return { title: 'What sells', product: goods[0] };
  const changes = goods.filter((g) => g.change !== null);
  const total = changes.reduce((all, g) => all + g.change, 0);
  const all = known.reduce((sum, g) => sum + g.profit, 0);
  if (before?.basis === 'last year' && Math.abs(total) > all * 0.05) {
    const first = [...changes].sort((a, b) => (total < 0 ? a.change - b.change : b.change - a.change))[0];
    if (first.change / total >= 0.3)
      return {
        title: `${first.name} ${total < 0 ? 'lost' : 'gained'} the most gross profit`,
        product: first,
      };
  }
  return { title: `${known[0].name} earns the most`, product: known[0] };
}

/** Things worth knowing about one product. */
function facts(shop, product, period, before) {
  const { currency } = shop.settings;
  const year = shop.between(shop.known - 89, shop.known);
  const lately = shop.products(year).find((p) => p.name === product.name);
  const gone = shop.stock.filter((item) => item.emptyDays > 0 && family(item.name) === product.name);
  const rise = dearer(shop).find((r) => r.name === product.name);
  const list = [];
  if (product.sold)
    list.push([money(product.revenue / Math.max(1, product.kept), currency, true), 'average price']);
  if (product.profit !== null && product.sold)
    list.push([money(product.profit / Math.max(1, product.kept), currency, true), 'gross profit on each']);
  if (before?.basis === 'last year')
    list.push([count(product.kept), `sold, less returns. Last year ${count(product.keptBefore)}`]);
  else list.push([count(product.kept), 'sold, less returns']);
  if (lately?.returned && lately.sold >= 20)
    list.push([percent(lately.returned / lately.sold), 'came back in the last 90 days']);
  for (const item of gone.slice(0, 2))
    list.push([
      item.name.slice(product.name.length + 2) || 'Sold out',
      `sold out for ${many(item.emptyDays, 'day')}`,
      'bad',
    ]);
  if (rise) list.push([`+${percent(rise.share)}`, `cost since ${dayMonth(rise.since)}`, 'bad']);
  return make(
    'dl',
    { class: 'facts' },
    list.map(([value, words, tone]) =>
      make('div', null, make('dt', null, words), make('dd', { class: tone || null }, value)),
    ),
  );
}

export function productsPage(shop, state, refresh) {
  const { currency } = shop.settings;
  const period = shop.periods(state.kind).at(-1 - state.back);
  const before = shop.compare(period);
  const goods = shop.products(period, before);
  const first = goods.length ? finding(goods, before) : null;
  const head = make(
    'div',
    { class: 'head' },
    make(
      'div',
      null,
      make('h2', null, first?.title ?? 'Nothing was sold in this time'),
      make('p', { class: 'soft' }, basis(period, before)),
    ),
    periodPicker(shop, state, (kind, back, focus) => refresh({ kind, back }, focus)),
  );
  if (!goods.length) return [head];
  const top = Math.max(...goods.map((g) => g.revenue), 1);
  const topChange = Math.max(...goods.map((g) => Math.abs(g.change ?? 0)), 1);
  const compared = goods.some((g) => g.change !== null);
  const than = before?.basis === 'last year' ? 'Change on last year' : 'Change on the time before';
  const chosen = goods.find((g) => g.name === state.product) ?? first.product;
  const shown = state.all ? goods : goods.slice(0, SHOWN);
  if (!shown.includes(chosen)) shown.push(chosen);
  const everything = goods.reduce((all, g) => all + (g.profit ?? 0), 0);

  const rows = shown.map((g) =>
    make(
      'li',
      { class: g === chosen ? 'chosen' : null },
      make(
        'button',
        {
          type: 'button',
          'aria-pressed': String(g === chosen),
          onclick: () => refresh({ product: g.name }, 'li.chosen button'),
        },
        g.name,
      ),
      live((width) => earned(g, top, width), 'bar'),
      make('b', null, g.profit === null ? 'Cost unknown' : money(g.profit, currency)),
      make('span', { class: 'margin' }, g.margin === null ? '–' : percent(g.margin)),
      compared && live((width) => changeBar(g.change ?? 0, topChange, width), 'change'),
      compared &&
        make(
          'span',
          { class: 'moved' },
          g.isNew ? 'New' : g.change === null ? '–' : signed(g.change, currency),
          !g.isNew && make('i', null, before.basis === 'last year' ? ' on last year' : ' on the time before'),
        ),
    ),
  );
  return [
    head,
    card(
      'eight tall',
      'Products by gross profit',
      `${money(everything, currency)} in all. Choose a product to see more of it.`,
      legend(['block', COLOURS.green, 'Gross profit'], ['block', COLOURS.grey, 'Cost of the goods']),
      make(
        'div',
        { class: `goods${compared ? '' : ' plain'}` },
        make(
          'div',
          { class: 'goods-head', 'aria-hidden': 'true' },
          make('span', null, 'Product'),
          make('span', null, 'Net sales'),
          make('span', null, 'Gross profit'),
          make('span', null, 'Margin'),
          compared && make('span', null, than),
        ),
        make('ol', null, rows),
      ),
      goods.length > SHOWN &&
        make(
          'button',
          { type: 'button', class: 'more', onclick: () => refresh({ all: !state.all }, '.more') },
          state.all ? 'Show fewer' : `Show all ${goods.length}`,
        ),
    ),
    make(
      'div',
      { class: 'four stack' },
      card(
        'side',
        chosen.name,
        before && chosen.change !== null && Math.abs(chosen.change) >= 1
          ? `Gross profit ${chosen.change < 0 ? 'down' : 'up'} ${money(Math.abs(chosen.change), currency)}${share(chosen.kept, chosen.keptBefore) === null ? '' : `, ${many(Math.abs(chosen.kept - chosen.keptBefore), 'piece')} ${chosen.kept < chosen.keptBefore ? 'fewer' : 'more'} sold`}`
          : null,
        chosen.profit !== null && make('h3', null, 'Gross profit by month'),
        chosen.profit !== null && live((width) => monthLine(shop.trend(chosen.name), currency, width)),
        facts(shop, chosen, period, before),
      ),
    ),
  ];
}
