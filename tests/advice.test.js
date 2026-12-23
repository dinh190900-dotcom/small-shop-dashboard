// What the page tells an owner to do next: what it says, and when it must stay silent.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { beforeEach, test } from 'node:test';
import {
  cardWords,
  nothingWords,
  orderMessage,
  outcomeWords,
  payWords,
  questionWords,
} from '../src/advice-words.js';
import { advice, outcomes } from '../src/advice.js';
import { answer, allAnswers, forget } from '../src/answers.js';
import { makeDay, plainDate } from '../src/days.js';
import { toOrder } from '../src/findings.js';
import { analyse } from '../src/numbers.js';
import { seasonEnds } from '../src/season.js';
import { readShop } from '../src/read-shop.js';
import { readWorkbook } from '../src/xlsx.js';

const kept = new Map();
globalThis.localStorage = { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v) };
beforeEach(() => kept.clear());

const read = async (key) => {
  const bytes = await readFile(`samples/${key}-after.xlsx`);
  return readShop(await readWorkbook(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length)));
};
/** The sample as it was on an earlier day. */
async function onDay(key, today) {
  const file = await read(key);
  const until = (rows) => rows.filter((row) => row.date <= today);
  for (const sheet of ['sales', 'purchases', 'waste', 'counts']) file[sheet] = until(file[sheet]);
  file.settings.today = today;
  return analyse(file);
}
const say = (shop) => advice(shop).cards.map((card) => cardWords(card, shop));

test('clothes: sizes that were left off the deliveries, with the sums', async () => {
  const [words] = say(analyse(await read('clothes')));
  assert.equal(words.title, 'Order 9 × Wool jumper, Grey, M and 12 × Cotton T-shirt, Black, M');
  assert.equal(words.when, 'Order on Mon 21 Dec, here Sat 2 Jan');
  // By hand: 9 × 31.90 + 12 × 7.74 = 380; 9 × 79 + 12 × 24 = 999; 4 × 79 + 6 × 24 = 460
  assert.deepEqual(
    words.figures.map(([, value]) => value),
    ['€380', '€619', 'The order is paid'],
  );
  assert.match(words.sums[1][2], /^12 sold .* it sold 18, last year 23: 12 × 18 ÷ 23 makes 9\.$/);
  assert.match(words.sums[2][2], /14 × 109 ÷ 126 makes 12\.$/);
});

test('flowers: a big day that needs more than there is', async () => {
  const [words, second] = say(analyse(await read('flowers')));
  assert.equal(words.title, 'Order 175 × Mixed seasonal stems for Christmas');
  assert.deepEqual(
    words.figures.map(([, value]) => value),
    ['£131', '£383', '£131'],
  );
  assert.equal(second, undefined, 'a talk about prices waits until Christmas is over');
});

test('café: nothing to decide, and a question about quiet evenings', async () => {
  const shop = analyse(await read('cafe'));
  const found = advice(shop);
  assert.deepEqual(found.cards, []);
  assert.equal(nothingWords(shop, found, { usual: false }).title, 'Nothing needs doing this week');
  assert.match(questionWords(found.question, shop).step, /^On 10 of the last 48 such evenings/);
  // Eight hours a week that leave 4.78 each, for someone who costs 12: (12 - 4.78) × 8 = 58
  assert.match(payWords(found.question, 12, shop), /8 hours cost you about \$58 a week/);
  assert.match(payWords(found.question, 4, shop), /pay for themselves/);
});

test('the grey jumper was missed on 3 November, while five were left', async () => {
  const [words] = say(await onDay('clothes', makeDay(2026, 11, 3)));
  assert.match(words.title, /Wool jumper, Grey, M/);
  assert.match(words.step, /you have 5 pieces/);
});

test('through the whole autumn, an order never costs more than it can bring in', async () => {
  const days = Array.from({ length: 16 }, (_, i) => makeDay(2026, 9, 6) + i * 7 - (i % 7));
  for (const key of ['cafe', 'flowers', 'clothes'])
    for (const day of days) {
      const shop = await onDay(key, day);
      for (const card of advice(shop).cards.filter((c) => c.topic === 'order')) {
        assert.ok(card.kept >= card.cost / 10, `${key} ${plainDate(day)}: ${card.about}`);
        assert.doesNotMatch(JSON.stringify(cardWords(card, shop)), /NaN|undefined|null,"|Infinity/);
      }
    }
});

test('an answer counts for each item, and the lists follow it', async () => {
  const shop = analyse(await read('clothes'));
  const names = () => toOrder(shop).map((item) => item.name);
  const [card] = advice(shop).cards;
  assert.match(orderMessage(card.goods), /^North Knit: please send\n9 × Wool jumper, Grey, M\n\nLoom & Co/);
  answer(shop, card, 'never', 'I stopped them');
  assert.equal(advice(shop).cards.length, 0);
  assert.ok(!names().includes('Wool jumper, Grey, M'));
  forget(
    shop,
    allAnswers(shop).find((a) => a.name.startsWith('Wool')),
  );
  assert.deepEqual(advice(shop).cards[0].about, ['Wool jumper, Grey, M']);
  assert.ok(names().includes('Wool jumper, Grey, M'));
});

test('on its day, the page says what came of an order', async () => {
  const before = await onDay('clothes', makeDay(2026, 9, 13));
  const item = before.stock.find((s) => s.name === 'Wool jumper, Grey, L');
  const card = { topic: 'order', about: [item.name], check: makeDay(2026, 10, 25) };
  answer(before, card, 'ordered', 'I’ll order');
  assert.deepEqual(outcomes(before), []);
  const after = await onDay('clothes', makeDay(2026, 10, 25));
  const [result] = outcomes(after);
  assert.ok(result.bought > 0);
  assert.match(outcomeWords(result, after), /^On 13 Sept? you wanted to order .* You bought \d+ for €/);
});

// A shop that can be worked out by hand: jackets in three sizes, five a week of each, a delivery every five weeks.
const END = makeDay(2026, 12, 20);
function jackets({ change = (rows) => rows, today = END, lastYear = true } = {}) {
  const sales = [];
  const first = lastYear ? END - 470 : END - 200;
  const isOut = END - 30; // since then there are no M
  for (let day = first; day <= END; day++)
    for (const [i, size] of ['S', 'M', 'L'].entries())
      if ((day + i) % 7 < 5 && !(size === 'M' && day > isOut))
        sales.push([day, `${day}${size}`, 'Jacket', size, 1, 40]);
  const bought = [];
  for (let day = first - 1; day <= END; day += 35)
    for (const size of ['S', 'M', 'L'])
      if (!(size === 'M' && day > isOut - 40)) bought.push([day, `Jacket, ${size}`, 25, 400]);
  const rows = change(sales);
  const used = rows.filter((row) => row[3] === 'M').reduce((all, row) => all + row[4], 0);
  const have = bought.filter((row) => row[1] === 'Jacket, M').length * 25;
  bought.push([first - 1, 'Jacket, M', used - have, (used - have) * 16]);
  const sheets = {
    Settings: [['Today', today]],
    Sales: [['Date', 'Receipt', 'Product', 'Option', 'Quantity', 'Price'], ...rows],
    Purchases: [['Date', 'Item', 'Amount', 'Cost'], ...bought.filter((row) => row[2] > 0)],
    Items: [
      ['Item', 'Unit', 'Supplier', 'Days to deliver'],
      ...['S', 'M', 'L'].map((size) => [`Jacket, ${size}`, 'piece', 'Knit & Co', 12]),
    ],
  };
  return analyse(readShop({ sheets: new Map(Object.entries(sheets)) }));
}
const jacket = (options) => {
  const shop = jackets(options);
  const [card] = advice(shop).cards;
  return card ? { ...card.goods[0], words: cardWords(card, shop) } : null;
};

test('a left-off size: five weeks at five a week', () => {
  const plain = jacket();
  assert.equal(plain.item.name, 'Jacket, M');
  assert.equal(plain.lastYear, 25);
  assert.equal(plain.expected, 25);
});

test('closed weeks are not read as slow sales', () => {
  const closed = (from) => (rows) => rows.filter(([day]) => day < from || day > from + 20);
  assert.equal(jacket({ change: closed(END - 40) }).expected, 25);
  assert.equal(jacket({ change: closed(END - 364 - 30) }).expected, 25);
});

test('one customer who took fifty is left out, and asked about', () => {
  const day = END - 364 + 20;
  const found = jacket({ change: (rows) => [...rows, [day, 'big', 'Jacket', 'M', 50, 40]] });
  assert.equal(found.expected, 25);
  assert.match(found.words.question, /the customer who took 50 last year/);
});

test('without last year the order is short, and says why', () => {
  const found = jacket({ lastYear: false });
  assert.equal(found.expected, 10); // two weeks
  assert.match(found.words.limit, /can’t compare/);
});

test('an old file gets no advice, only the date it stops', () => {
  const shop = jackets({ today: END + 21 });
  const found = advice(shop);
  assert.deepEqual(found.cards, []);
  assert.equal(nothingWords(shop, found, {}).title, 'Your sales stop on 20 Dec');
});

test('the end of a season: silent about goods that sell all year', async () => {
  assert.deepEqual(seasonEnds(jackets()), []);
  const names = async (key) => seasonEnds(analyse(await read(key))).map((g) => [g.name, g.left > 0]);
  assert.deepEqual(
    (await names('flowers')).map(([name]) => name),
    ['Wreaths'],
  );
  assert.deepEqual((await names('clothes')).map(([name]) => name).sort(), ['Wool jumper', 'Wool scarf']);
});

test('the end of a season: what is here, less what sold in the same weeks last year', () => {
  // Nothing sold from the 41st day after today last year; five a week of each size until then.
  const over = END - 364 + 40;
  const shop = jackets({ change: (rows) => rows.filter(([day]) => day <= over || day > over + 200) });
  const [jackets5] = seasonEnds(shop);
  const small = shop.stock.find((item) => item.name === 'Jacket, S');
  const { left } = jackets5.parts.find((part) => part.name === 'S');
  // 28 sold last year. M lies here unsold for 30 of the 42 days, so the kind sells at 68 of 90: 28 × 0.76 = 21.
  assert.ok(Math.abs(left - (small.onHand - 21)) <= 2, `${left} of ${small.onHand}`);
});
