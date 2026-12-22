import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { promisify } from 'node:util';
import { makeDay, parts, plainDate, weekday, yearBefore } from '../src/days.js';
import { analyse } from '../src/numbers.js';
import { readShop } from '../src/read-shop.js';
import { reasons, todoList } from '../src/findings.js';
import { usedBetween } from '../src/stock.js';
import { amount, money, shortMoney, ticks } from '../src/words.js';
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
    const { days, lastDate } = shop.event;
    for (const item of shop.items.values())
      near(
        usedBetween(item, lastDate - days + 1, lastDate),
        wanted.christmas[item.name],
        `Christmas ${item.name}`,
      );
    const now = shop.periods('month').at(-1);
    const before = shop.compare(now);
    for (const field of ['revenue', 'profit', 'receipts']) {
      near(now[field], wanted.month.now[field], `this month ${field}`);
      near(before[field], wanted.month.before[field], `last year ${field}`);
    }
    assert.deepEqual(shop.odd, []);
  });

  test(`${key}: the money of an order belongs to the pieces on the page`, async () => {
    const shop = await openSample(key);
    for (const { name, order, cost, unit } of shop.stock.filter((item) => item.order)) {
      near(order.cost, order.amount * cost, name);
      if (!['kg', 'l'].includes(unit)) assert.equal(order.amount % 1, 0, `${name}: whole pieces`);
    }
  });

  test(`${key}: the parts add up to the whole, for every week, month and quarter`, async () => {
    const shop = await openSample(key);
    const add = (list, field) => list.reduce((all, entry) => all + entry[field], 0);
    for (const kind of ['week', 'month', 'quarter']) {
      for (const now of shop.periods(kind)) {
        const before = shop.compare(now);
        const goods = shop.products(now, before);
        near(add(goods, 'profit'), now.profit, `${kind} products`);
        if (!before) continue;
        near(add(goods, 'change'), now.profit - before.profit, `${kind} changes`);
        const steps = reasons(now, before);
        if (steps) near(add(steps, 'value'), now.profit - before.profit, `${kind} reasons`);
      }
    }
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
  assert.equal(item.soon[0].tooMuch, 7); // 20 March is in the file; 21, 22 and 23 March sell three
  assert.equal(item.daysLeft, 3, 'no longer than the goods keep');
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
  assert.equal(item.order.amount, 12); // they keep 13 days, and one is here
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

test('goods past their date are not counted as stock to sell', () => {
  const bought = [
    ['Date', 'Item', 'Amount', 'Cost', 'Best before'],
    [day(10), 'Pie', 20, 40, day(19)],
  ];
  const item = pie(tiny({ Purchases: bought }));
  assert.equal(item.daysLeft, 0);
  assert.ok(item.order.amount > 0);
});

test('one big order does not become the usual use', () => {
  const sales = [
    ['Date', 'Receipt', 'Product', 'Quantity', 'Price'],
    ...Array.from({ length: 10 }, (_, i) => [day(11 + i), `R${i}`, 'Pie', i === 4 ? 60 : 1, 5]),
  ];
  assert.ok(pie(tiny({ Sales: sales })).use < 1.3);
});

test('small amounts, such as 20 g of matcha a day, are ordered too', () => {
  const shop = tiny({
    Recipes: [
      ['Product', 'Item', 'Amount for one'],
      ['Pie', 'Matcha', 0.02],
    ],
    Purchases: [
      ['Date', 'Item', 'Amount', 'Cost'],
      [day(10), 'Matcha', 0.22, 40],
    ],
  });
  assert.ok(shop.stock.find((i) => i.name === 'Matcha').order.amount > 0.2);
});

test('a big day and the usual use give one order, and the larger one counts', () => {
  const lastYear = (n) => makeDay(2025, 3, n);
  const shop = tiny({
    Sales: [
      ['Date', 'Receipt', 'Product', 'Quantity', 'Price'],
      [lastYear(1), 'A', 'Pie', 1, 5],
      ...Array.from({ length: 15 }, (_, i) => [lastYear(22), `B${i}`, 'Pie', 2, 5]),
      ...Array.from({ length: 20 }, (_, i) => [lastYear(23), `C${i}`, 'Pie', 2, 5]),
      ...Array.from({ length: 10 }, (_, i) => [day(11 + i), `R${i}`, 'Pie', 1, 5]),
    ],
    Purchases: [
      ['Date', 'Item', 'Amount', 'Cost'],
      [lastYear(1), 'Pie', 71, 140],
      [day(10), 'Pie', 20, 40],
    ],
    Events: [
      ['Date', 'Event'],
      [lastYear(23), 'Pie day'],
      [day(23), 'Pie day'],
    ],
  });
  const { order } = pie(shop);
  assert.equal(order.amount, 60); // 70 went last year, 10 are here
  assert.equal(order.event.lastYear, 70);
});

test('days that were not typed in yet do not look like bad days', () => {
  assert.equal(tiny({}, [['Today', day(25)]]).known, day(20));
});

test('an unknown cost is left out of the gross profit, not counted as nothing', () => {
  const shop = tiny({
    Sales: [
      ['Date', 'Receipt', 'Product', 'Quantity', 'Price'],
      [day(11), 'R1', 'Pie', 1, 5],
      [day(11), 'R2', 'Tea', 1, 15],
    ],
  });
  const [month] = shop.periods('month');
  assert.deepEqual([month.revenue, month.profit, month.costKnown], [20, 3, 0.25]);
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
    [money(-1234.5, '$'), money(0.5, '€'), money(1200, 'kr'), shortMoney(12500, '$')],
    ['−$1,235', '€0.50', 'kr 1,200', '$12.5K'],
  );
  assert.deepEqual(
    [amount(1, 'piece'), amount(2, 'piece'), amount(0.62, 'kg'), amount(0.2, 'piece')],
    ['1 piece', '2 pieces', '0.6 kg', 'less than 1 piece'],
  );
  assert.deepEqual(ticks(8069), [0, 2500, 5000, 7500, 10000]);
});

test('rent and wages: the day that paid them, and what is still missing', () => {
  const Sales = [
    ['Date', 'Receipt', 'Product', 'Quantity', 'Price'],
    ...Array.from({ length: 20 }, (_, i) => [day(1 + i), `R${i}`, 'Pie', 1, 5]),
  ];
  const Purchases = [
    ['Date', 'Item', 'Amount', 'Cost'],
    [day(1), 'Pie', 30, 60],
  ];
  const costs = (month) =>
    tiny({
      Sales,
      Purchases,
      Costs: [
        ['Cost', 'A month'],
        ['Rent', month],
      ],
    });
  const march = costs(30).periods('month').at(-1); // 20 pies that leave 3 each
  const paid = costs(30).afterCosts(march);
  assert.deepEqual([paid.left, paid.paidOn], [30, day(10)]);
  const short = costs(100).afterCosts(march);
  assert.deepEqual([short.left, short.paidOn], [-40, null]);
  assert.equal(costs(30).afterCosts({ ...march, kind: 'week' }), null);
  assert.equal(tiny({ Sales, Purchases }).afterCosts(march), null);
});

test('sales tax is taken out of the prices', () => {
  const plain = tiny().periods('month').at(-1);
  const taxed = tiny({}, [['Sales tax in prices (%)', 25]])
    .periods('month')
    .at(-1);
  assert.ok(Math.abs(taxed.revenue - plain.revenue / 1.25) < 1e-9);
  assert.equal(taxed.cost, plain.cost);
});
