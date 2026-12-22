import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { promisify } from 'node:util';
import { makeDay, parts, plainDate, weekday, yearBefore } from '../src/days.js';
import { analyse } from '../src/numbers.js';
import { readShop } from '../src/read-shop.js';
import { todoList } from '../src/todo.js';
import { amount, money, ticks } from '../src/words.js';
import { readWorkbook } from '../src/xlsx.js';

const run = promisify(execFile);
const near = (found, wanted, what) =>
  assert.ok(Math.abs(found - wanted) < 0.01, `${what}: ${found}, not ${wanted}`);
const bufferOf = (bytes) => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length);
const openSample = async (key) =>
  analyse(readShop(await readWorkbook(bufferOf(await readFile(`samples/${key}-after.xlsx`)))));

for (const key of ['cafe', 'flowers', 'clothes']) {
  test(`${key}: every total agrees with a second calculation in Python`, async () => {
    const [shop, { stdout }] = await Promise.all([
      openSample(key),
      run('python3', ['tests/independent.py', key]),
    ]);
    const wanted = JSON.parse(stdout)[key];
    const months = shop.periods('month');
    assert.equal(months.length, Object.keys(wanted.months).length);
    for (const month of months) {
      const { year, month: number } = parts(month.from);
      const name = `${year}-${String(number).padStart(2, '0')}`;
      for (const field of ['revenue', 'spent', 'cost', 'wasted'])
        near(month[field], wanted.months[name][field], `${name} ${field}`);
    }
    for (const field of ['revenue', 'spent']) {
      const add = (list) => list.reduce((total, period) => total + period[field], 0);
      near(add(shop.periods('quarter')), add(months), `quarters ${field}`);
    }
    near(
      months.reduce((all, month) => all + month.receipts, 0),
      wanted.receipts,
      'receipts',
    );
    for (const item of shop.stock) {
      near(item.onHand, wanted.stock[item.name], `stock of ${item.name}`);
      for (const lot of item.lots.filter((l) => l.bestBefore)) {
        const { year, month, date } = parts(lot.bestBefore);
        const name = `${item.name} ${year}-${String(month).padStart(2, '0')}-${String(date).padStart(2, '0')}`;
        near(lot.amount, wanted.lots[name], name);
      }
    }
    for (const goods of shop.event.goods)
      near(goods.lastYear, wanted.christmas[goods.name], `Christmas ${goods.name}`);
    assert.deepEqual(shop.odd, []);
  });
}

// A tiny shop that can be worked out by hand.
const day = (n) => makeDay(2026, 3, n);
function tiny(changes = {}, settings = [['Today', day(20)]]) {
  const sheets = {
    Settings: settings,
    Sales: [
      ['Date', 'Receipt', 'Product', 'Quantity', 'Price'],
      ...Array.from({ length: 10 }, (_, i) => [day(11 + i), `R${i}`, 'Pie', 1, 5]),
    ],
    Purchases: [
      ['Date', 'Item', 'Amount', 'Cost', 'Best before'],
      [day(10), 'Pie', 20, 40, day(23)],
    ],
    ...changes,
  };
  return analyse(readShop({ sheets: new Map(Object.entries(sheets).filter(([, rows]) => rows)) }));
}
const pie = (shop) => shop.stock.find((item) => item.name === 'Pie');

test('stock, days left and what will be left over', () => {
  const item = pie(tiny());
  assert.equal(item.onHand, 10);
  assert.equal(item.use, 1);
  assert.equal(item.daysLeft, 10);
  assert.equal(item.soon[0].tooMuch, 6); // 20, 21, 22 and 23 March sell four
});

test('a stock count replaces what was worked out before it', () => {
  const item = pie(
    tiny({
      'Stock counts': [
        ['Date', 'Item', 'Counted'],
        [day(15), 'Pie', 6],
      ],
    }),
  );
  assert.equal(item.onHand, 1);
  assert.equal(item.order.late, false);
});

test('goods past their date are named first', () => {
  const shop = tiny({
    Purchases: [
      ['Date', 'Item', 'Amount', 'Cost', 'Best before'],
      [day(10), 'Pie', 20, 40, day(19)],
    ],
  });
  assert.match(todoList(shop)[0].title, /^Check Pie/);
});

test('days without stock do not lower the usual use', () => {
  const shop = tiny(
    {
      Purchases: [
        ['Date', 'Item', 'Amount', 'Cost'],
        [day(10), 'Pie', 10, 20],
      ],
    },
    [['Today', day(26)]],
  );
  assert.equal(pie(shop).onHand, 0);
  assert.equal(pie(shop).use, 1);
  assert.equal(pie(shop).order.late, true);
});

test('a supplier’s higher price is noticed after two months of the old one', () => {
  const bought = [
    ['Date', 'Item', 'Amount', 'Cost'],
    [day(1) - 80, 'Pie', 10, 20],
    [day(10), 'Pie', 10, 25],
  ];
  near(pie(tiny({ Purchases: bought })).rise.share, 0.25, 'rise');
});

test('refunds lower the revenue and go back on the shelf', () => {
  const shop = tiny({
    Sales: [
      ['Date', 'Receipt', 'Product', 'Quantity', 'Price'],
      [day(11), 'R1', 'Pie', 3, 5],
      [day(12), 'R2', 'Pie', -1, 5],
    ],
  });
  const [month] = shop.periods('month');
  assert.deepEqual([month.revenue, month.refunded, month.receipts, pie(shop).onHand], [10, 5, 1, 18]);
});

test('strange rows are pointed out, with their row number', () => {
  const shop = tiny({
    Products: [
      ['Product', 'Price'],
      ['Pie', 5],
    ],
    Sales: [
      ['Date', 'Receipt', 'Product', 'Quantity', 'Price'],
      [day(11), 'R1', 'Pie', 1, 5],
      [day(11), 'R1', 'Pie', 1, 5],
      [day(12), 'R2', 'Pie', 1, 50],
      [day(12), 'R3', 'Cake', 1, 5],
      [day(30), 'R4', 'Pie', 1, 5],
      ['soon', 'R5', 'Pie', 1, 5],
      [],
    ],
  });
  const found = shop.odd.map((o) => `${o.row} ${o.why}`).join('\n');
  for (const wanted of [
    /^3 .*twice/m,
    /^4 .*usual/m,
    /^5 .*not in/m,
    /^6 .*future/m,
    /^7 something is empty/m,
  ])
    assert.match(found, wanted);
});

test('a missing sheet or column is explained, not a crash', () => {
  assert.throws(() => tiny({ Purchases: null }), /needs a sheet named “Purchases”/);
  assert.throws(
    () =>
      tiny({
        Sales: [
          ['Date', 'Product'],
          [day(1), 'Pie'],
        ],
      }),
    /“Quantity” and “Price”/,
  );
  assert.throws(() => tiny({ Sales: [['Date', 'Product', 'Quantity', 'Price']] }), /no rows/);
});

test('a shop with only sales and purchases still works', () => {
  const shop = tiny({}, []);
  assert.equal(shop.settings.name, 'Your shop');
  assert.ok(shop.periods('month').length >= 1);
  assert.equal(shop.event, null);
});

test('the template opens', async () => {
  const shop = analyse(readShop(await readWorkbook(bufferOf(await readFile('samples/template.xlsx')))));
  assert.equal(shop.settings.name, 'Your shop');
  near(shop.stock.find((i) => i.name === 'Apples').onHand, 4.8 - 0.4 - 0.3, 'apples');
  assert.equal(shop.stock.find((i) => i.name === 'Candle, Small').onHand, 9);
  assert.deepEqual(shop.odd, []);
});

test('files that are not Excel are refused in plain words', async () => {
  await assert.rejects(
    readWorkbook(new TextEncoder().encode('Date,Item\n'.repeat(20)).buffer),
    /not an Excel/,
  );
  await assert.rejects(readWorkbook(new ArrayBuffer(3)), /not an Excel/);
});

test('days and words', () => {
  assert.equal(plainDate(46376), '20 Dec 2026');
  assert.equal(weekday(46376), 6);
  assert.equal(yearBefore(makeDay(2028, 2, 29)), makeDay(2027, 2, 28));
  assert.deepEqual(
    [money(-1234.5, '$'), money(0.5, '€'), money(1200, 'kr')],
    ['−$1,235', '€0.50', 'kr 1,200'],
  );
  assert.deepEqual(
    [amount(1, 'piece'), amount(2, 'piece'), amount(0.62, 'kg'), amount(0.2, 'piece')],
    ['1 piece', '2 pieces', '0.6 kg', 'less than 1 piece'],
  );
  assert.deepEqual(ticks(8069), [0, 2500, 5000, 7500, 10000]);
});
