// Turns the sheets of the workbook into one shop. Sheets and columns are found by name, in any order.

import { makeDay, realToday } from './days.js';

const COLUMNS = {
  Sales: {
    date: 'day!',
    time: 'time',
    receipt: 'text',
    product: 'text!',
    option: 'text',
    quantity: 'number!',
    price: 'number!',
  },
  Purchases: {
    date: 'day!',
    item: 'text!',
    amount: 'number!',
    cost: 'number!',
    supplier: 'text',
    'best before': 'day',
  },
  Products: { product: 'text!', option: 'text', group: 'text', price: 'number' },
  Items: { item: 'text!', unit: 'text', supplier: 'text', 'days to deliver': 'number' },
  Recipes: { product: 'text!', option: 'text', item: 'text!', 'amount for one': 'number!' },
  Waste: { date: 'day!', item: 'text!', amount: 'number!', reason: 'text' },
  'Stock counts': { date: 'day!', item: 'text!', counted: 'number!' },
  Costs: { cost: 'text!', 'a month': 'number!' },
  Events: { date: 'day!', event: 'text!' },
};
const NEEDED = ['Sales', 'Purchases'];

const tidy = (value) =>
  String(value ?? '')
    .trim()
    .replace(/\s+/g, ' ');
const same = (value) => tidy(value).toLowerCase();

function readDay(value) {
  if (typeof value === 'number') return value > 1 ? Math.floor(value) : null;
  const iso = tidy(value).match(/^(\d{4})-(\d\d)-(\d\d)/);
  return iso ? makeDay(+iso[1], +iso[2], +iso[3]) : null;
}

/** 8:13 may be the text "08:13" or, in Excel, a part of a day. Gives the hour. */
function readHour(value) {
  if (typeof value === 'number') return Math.floor((((value % 1) * 1440 + 0.5) / 60) % 24);
  const found = tidy(value).match(/^(\d{1,2})[:.]\d\d/);
  return found && +found[1] < 24 ? +found[1] : null;
}

const readers = {
  day: readDay,
  time: readHour,
  text: tidy,
  number: (value) => (tidy(value) !== '' && Number.isFinite(Number(value)) ? Number(value) : null),
};

function readSheet(name, rows, problems, skipped) {
  const columns = COLUMNS[name];
  const headAt = rows.findIndex((row) => row.some((cell) => tidy(cell) !== ''));
  const head = (rows[headAt] ?? []).map(same);
  const places = Object.keys(columns).map((column) => [column, columns[column], head.indexOf(column)]);
  const missing = places
    .filter(([, kind, place]) => kind.endsWith('!') && place < 0)
    .map(([column]) => column);
  if (missing.length) {
    problems.push(
      `The sheet “${name}” needs a column named ${missing.map((m) => `“${m[0].toUpperCase()}${m.slice(1)}”`).join(' and ')}.`,
    );
    return [];
  }
  const result = [];
  rows.slice(headAt + 1).forEach((cells, index) => {
    if (!cells.some((cell) => tidy(cell) !== '')) return;
    const row = { row: headAt + index + 2 };
    let complete = true;
    for (const [column, kind, place] of places) {
      const value = place < 0 ? null : readers[kind.replace('!', '')](cells[place]);
      if (kind.endsWith('!') && (value === null || value === '')) complete = false;
      row[column] = value;
    }
    if (complete) result.push(row);
    else skipped.push({ sheet: name, row: row.row, why: 'something is empty or not a date or number' });
  });
  return result;
}

function readSettings(rows) {
  const found = new Map(rows.map((row) => [same(row[0]), row[1]]));
  const number = (name, usual) => {
    const value = found.get(name);
    return typeof value === 'number' && value >= 0 ? value : usual;
  };
  return {
    name: tidy(found.get('shop')) || 'Your shop',
    currency: tidy(found.get('currency')) || '$',
    today: readDay(found.get('today') ?? '') ?? realToday(),
    warnDays: number('warn before best-before date (days)', 5),
    slowDays: number('slow stock after (days)', 60),
    tax: number('sales tax in prices (%)', 0) / 100,
    priceRise: number('price rise to mention (%)', 8) / 100,
  };
}

export function readShop({ sheets, dayShift = 0 }) {
  const byName = new Map([...sheets].map(([name, rows]) => [same(name), rows]));
  const problems = NEEDED.filter((name) => !byName.has(same(name))).map(
    (name) => `The file needs a sheet named “${name}”.`,
  );
  const skipped = [];
  const read = (name) => {
    const rows = byName.has(same(name)) ? readSheet(name, byName.get(same(name)), problems, skipped) : [];
    if (dayShift)
      for (const row of rows) for (const key of ['date', 'best before']) if (row[key]) row[key] += dayShift;
    return rows;
  };
  const shop = {
    settings: readSettings(byName.get('settings') ?? []),
    sales: read('Sales'),
    purchases: read('Purchases'),
    products: read('Products'),
    items: read('Items'),
    recipes: read('Recipes'),
    waste: read('Waste'),
    counts: read('Stock counts'),
    events: read('Events'),
    costs: read('Costs').map((row) => ({ name: row.cost, month: row['a month'] })),
    skipped,
  };
  // All money is shown without sales tax: it was never the shop's own.
  const { tax } = shop.settings;
  if (tax) for (const row of [...shop.sales, ...shop.products]) if (row.price) row.price /= 1 + tax;
  if (!problems.length && !shop.sales.length)
    problems.push('The sheet “Sales” has no rows that can be read.');
  if (problems.length) throw Object.assign(new Error(problems.join(' ')), { problems });
  return shop;
}
