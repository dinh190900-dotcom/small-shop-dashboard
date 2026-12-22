// The frame around the four pages: name, tabs, and what was found in the file.

import { longDate, plainDate } from './days.js';
import { byId, make, shortTable, table } from './dom.js';
import { productsPage } from './pages/products.js';
import { salesPage } from './pages/sales.js';
import { stockPage } from './pages/stock.js';
import { todayPage } from './pages/today.js';
import { count, many, percent } from './words.js';

const PAGES = {
  today: { name: 'Today', build: todayPage },
  sales: { name: 'Sales', build: salesPage },
  products: { name: 'Products', build: productsPage },
  stock: { name: 'Stock', build: stockPage },
};
export const isPage = (name) => Object.hasOwn(PAGES, name);

let shop;
let notes = {};
let state = {};

/** Draws the page again. The focus goes back to the thing that was used. */
function refresh(change = {}, focus = null) {
  Object.assign(state, change);
  const box = byId('dashboard');
  box.className = `page ${state.page}`;
  box.replaceChildren(...PAGES[state.page].build(shop, state, refresh).filter(Boolean));
  if (!focus) return;
  // Charts are drawn once their width is known, which is one frame later.
  const back = () => box.querySelector(focus)?.focus({ preventScroll: true });
  requestAnimationFrame(() => requestAnimationFrame(back));
}

export function showPage(page) {
  if (!shop) return;
  refresh({ page, said: null });
  document.title = `${PAGES[page].name}: ${shop.settings.name}`;
  for (const tab of document.querySelectorAll('#tabs a')) {
    if (tab.dataset.page === page) tab.setAttribute('aria-current', 'page');
    else tab.removeAttribute('aria-current');
  }
}

function fileNotes() {
  const { changes = [], questions = [] } = notes;
  const { odd, rowsRead } = shop;
  const parts = [];
  if (odd.length) {
    parts.push(
      make('h3', null, `${many(odd.length, 'row')} to check`),
      shortTable(
        'Rows to check',
        [
          ['Sheet', ''],
          ['Row', 'number'],
          ['What looks odd', ''],
        ],
        odd.map((o) => [o.sheet, o.row === null ? '–' : String(o.row), o.why]),
        10,
      ),
    );
  }
  if (questions.length) {
    parts.push(
      make('h3', null, `${many(questions.length, 'question')} for the owner`),
      table(
        'Questions for the owner',
        [
          ['Sheet', ''],
          ['Question', ''],
          ['Used until answered', ''],
        ],
        questions,
      ),
    );
  }
  if (changes.length) {
    parts.push(
      make('h3', null, 'Tidied before this file was made'),
      table(
        'Tidied before this file was made',
        [
          ['Sheet', ''],
          ['What', ''],
          ['Times', 'number'],
          ['Before', ''],
          ['After', ''],
        ],
        changes.map((row) => [row[0], row[1], count(Number(row[2])), row[3], row[4]].map(String)),
      ),
    );
  }
  const open = odd.length
    ? `, ${many(odd.length, 'row')} to check`
    : questions.length
      ? `, ${many(questions.length, 'question')} for the owner`
      : '';
  return make(
    'details',
    null,
    make('summary', null, `About this file: ${count(rowsRead)} rows${open}`),
    make(
      'p',
      { class: 'soft' },
      shop.settings.tax
        ? `${percent(shop.settings.tax)} sales tax was taken out of the prices.`
        : 'Prices are used as they are. If sales tax (VAT) is in them, write its rate on the sheet Settings.',
    ),
    parts.length ? parts : make('p', null, 'Every row could be read.'),
  );
}

export function showShop(newShop, newNotes, page) {
  shop = newShop;
  notes = newNotes ?? {};
  state = { kind: 'month', back: 0 };
  const { name, today } = shop.settings;
  byId('shop-name').textContent = name;
  byId('shop-date').textContent =
    shop.old > 45
      ? `Numbers up to ${plainDate(today)}`
      : `${longDate(today)}${shop.known < today ? `. Sales up to ${plainDate(shop.known)}` : ''}`;
  byId('about').replaceChildren(fileNotes());
  showPage(page);
}
