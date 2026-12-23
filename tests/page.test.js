import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { after, before, test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const PAGE = pathToFileURL('dist/index.html').href;
let browser;
before(async () => (browser = await chromium.launch()));
after(() => browser.close());

async function open(t, hash = '', width = 1280) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  t.after(async () => {
    await page.close();
    assert.deepEqual(errors, []);
  });
  await page.goto(PAGE + hash);
  await page.waitForSelector('#dashboard .card');
  return page;
}

test('old and clean rows stand side by side, and on a phone one takes the place of the other', async (t) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  t.after(() => page.close());
  await page.goto(pathToFileURL('dist/cleaning.html').href + '#cafe');
  await page.getByRole('heading', { name: 'The café took $103,430' }).waitFor();
  const sales = page.locator('.pairs').first();
  const late = sales.locator('tbody').filter({ has: page.getByRole('rowheader', { name: '69' }) });
  assert.deepEqual(await late.locator('mark').allTextContents(), [
    '01/11/2025',
    'Late',
    'x1',
    '1 Nov 2025',
    'Latte',
    '1',
  ]);
  assert.ok(await sales.getByText('A total, not a sale').isVisible());

  await page.setViewportSize({ width: 390, height: 844 });
  assert.equal(await sales.getByText('Crossiant').isVisible(), true);
  assert.equal(await sales.getByText('Croissant').isVisible(), false);
  await page.getByRole('radio', { name: 'After' }).first().check();
  assert.equal(await sales.getByText('Crossiant').isVisible(), false);
  assert.equal(await sales.getByText('Croissant').isVisible(), true);

  for (const shop of ['Flower shop', 'Clothes shop']) {
    await page.getByRole('link', { name: shop }).click();
    await page.locator('#shops [aria-current]', { hasText: shop }).waitFor();
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert.equal(wide, 0, `${shop} scrolls sideways`);
    const low = await page
      .locator('nav a, .button, .switch input, .more')
      .evaluateAll((all) => all.filter((e) => e.getBoundingClientRect().height < 44).length);
    assert.equal(low, 0, `${shop} has buttons too low for a finger`);
  }
});

const name = (page) => page.locator('#shop-name').textContent();
const PAGES = ['today', 'sales', 'products', 'stock'];

test('the page opens from a folder, changes shop, and keeps the chosen dashboard', async (t) => {
  const page = await open(t);
  assert.equal(await name(page), 'Catnap Coffee');
  await page.getByRole('link', { name: 'Stock', exact: true }).click();
  await page.getByLabel('Sample shop').selectOption('clothes');
  await page.waitForFunction(() => document.getElementById('shop-name').textContent === 'Plain Thread');
  assert.equal(await page.locator('#tabs [aria-current]').textContent(), 'Stock');
  assert.ok(await page.getByText('2 sizes sold out').isVisible());
  assert.equal(
    await page.getByText('Thrown away').count(),
    0,
    'nothing is thrown away here, so the part is gone',
  );
  await page.goBack();
  await page.waitForFunction(() => document.getElementById('shop-name').textContent === 'Catnap Coffee');
});

test('a fall in sales leads from today to the product behind it', async (t) => {
  const page = await open(t, '#clothes');
  await page.getByRole('link', { name: 'Sales are 18% below last year' }).click();
  await page.getByRole('heading', { name: 'Fewer customers made the difference' }).waitFor();
  await page.getByRole('link', { name: 'See which products' }).click();
  await page.getByRole('heading', { name: 'Wool jumper lost the most gross profit' }).waitFor();
  assert.ok(await page.getByText('sold out for 37 days').isVisible());
});

test('every item has the same order amount on both pages', async (t) => {
  for (const key of ['cafe', 'flowers', 'clothes']) {
    const page = await open(t, `#${key}`);
    const orders = () =>
      page
        .locator('.runway li')
        .evaluateAll((rows) =>
          rows
            .map((row) => [
              row.querySelector('.name b').textContent,
              row.querySelector('.advice b').textContent,
            ])
            .filter(([, what]) => what.startsWith('Order')),
        );
    const short = await orders();
    await page.getByRole('link', { name: 'Stock', exact: true }).click();
    const all = await orders();
    assert.ok(all.length >= 2);
    assert.deepEqual(short, all.slice(0, short.length));
    assert.equal(new Set(all.map(([item]) => item)).size, all.length);
  }
});

test('a column of the chart chooses the time, by mouse and by keyboard', async (t) => {
  const page = await open(t, '#cafe/sales');
  const title = page.locator('.head h2');
  await page.locator('.period').nth(5).click();
  assert.equal(await title.textContent(), 'Net sales in May 2026');
  await page.locator('.period').nth(10).focus();
  await page.keyboard.press('Enter');
  assert.match(await title.textContent(), /^Oct 2026/);
  await page.waitForFunction(() => document.activeElement.getAttribute('aria-pressed') === 'true');
  await page.getByRole('link', { name: 'Products', exact: true }).click();
  assert.equal(
    await page.getByLabel('Which one').evaluate((s) => s.selectedOptions[0].textContent),
    'Oct 2026',
  );
  await page.getByLabel('Quarter', { exact: true }).check();
  assert.match(await page.locator('.head .soft').textContent(), /^1 Oct to 20 Dec 2026/);
});

test('every week, month and quarter can be chosen and shows its own numbers', async (t) => {
  await Promise.all(
    ['cafe', 'flowers', 'clothes'].flatMap((key) =>
      ['sales', 'products'].map(async (tab) => {
        const page = await open(t, `#${key}/${tab}`);
        for (const kind of ['Week', 'Month', 'Quarter']) {
          await page.getByLabel(kind, { exact: true }).check();
          const wrong = await page.evaluate(async (inTitle) => {
            const list = [];
            const select = () => document.querySelector('.picker select');
            for (let i = 0; i < select().options.length; i++) {
              select().value = i;
              select().dispatchEvent(new Event('change'));
              await new Promise((next) => requestAnimationFrame(() => requestAnimationFrame(next)));
              const chosen = select().selectedOptions[0];
              const title = document.querySelector('.head h2').textContent;
              const strong = document.querySelectorAll('.period[aria-pressed=true]').length;
              const right =
                chosen.index === i && (!inTitle || (title.includes(chosen.textContent) && strong === 1));
              if (!right) list.push(`${chosen.textContent}: ${title}, ${strong} columns`);
            }
            return list;
          }, tab === 'sales');
          assert.deepEqual(wrong, [], `${key} ${tab} ${kind}`);
        }
      }),
    ),
  );
});

test('bars are as long as the numbers say', async (t) => {
  const page = await open(t, '#clothes/products');
  const bars = await page
    .locator('.goods li')
    .evaluateAll((rows) =>
      rows
        .slice(0, 6)
        .map((row) => [
          row.querySelectorAll('.bar path')[1].getBBox().width,
          Number(row.querySelector('b').textContent.replace(/[^\d]/g, '')),
        ]),
    );
  const [[width, money]] = bars;
  for (const [w, m] of bars) assert.ok(Math.abs(w / width - m / money) < 0.02, `${w} for ${m}`);
});

test('an owner’s own file opens, and a wrong one is explained', async (t) => {
  const page = await open(t);
  await page.setInputFiles('#file', 'samples/template.xlsx');
  await page.waitForFunction(() => document.getElementById('shop-name').textContent === 'Your shop');
  assert.equal(await page.locator('#sample').inputValue(), '');
  for (const tab of ['Sales', 'Products', 'Stock', 'Today'])
    await page.getByRole('link', { name: tab, exact: true }).click();
  assert.equal(await name(page), 'Your shop');
  await page.setInputFiles('#file', 'samples/cafe-before.xlsx');
  await page.waitForSelector('#message:not([hidden])');
  assert.match(await page.locator('#message').textContent(), /needs a sheet named “Sales”/);
  assert.equal(await name(page), 'Your shop', 'the shop that was open stays');
  await page.setInputFiles('#file', { name: 'sales.csv', mimeType: 'text/csv', buffer: Buffer.from('a,b') });
  assert.match(await page.locator('#message').textContent(), /save it as .xlsx/);
  await page.setInputFiles('#file', 'samples/flowers-after.xlsx');
  await page.waitForFunction(() => document.getElementById('message').hidden);
  assert.equal(await name(page), 'Stem & Ribbon');
});

test('words from a file are shown as text, never run', async (t) => {
  const page = await open(t);
  await page.evaluate(() => (window.ran = false));
  const python = `
import openpyxl, sys
b = openpyxl.load_workbook('samples/template.xlsx')
b['Settings']['B2'] = '<img src=x onerror="ran=true">'
for s in ('Sales', 'Products', 'Recipes'): 
    for r in b[s].iter_rows(min_row=2):
        for c in r:
            if c.value == 'Apple pie': c.value = '<img src=x onerror="ran=true">'
b.save(sys.stdout.buffer)`;
  const { execFileSync } = await import('node:child_process');
  await page.setInputFiles('#file', {
    name: 'odd.xlsx',
    mimeType: 'application/octet-stream',
    buffer: execFileSync('python3', ['-c', python]),
  });
  await page.waitForFunction(() => document.getElementById('shop-name').textContent.startsWith('<img'));
  assert.equal(await page.locator('main img').count(), 0);
  assert.equal(await page.evaluate(() => window.ran), false);
});

test('the page sends nothing anywhere', async (t) => {
  const page = await open(t);
  const asked = [];
  page.on('request', (request) => asked.push(request.url()));
  await page.setInputFiles('#file', 'samples/flowers-after.xlsx');
  await page.waitForFunction(() => document.getElementById('shop-name').textContent === 'Stem & Ribbon');
  assert.deepEqual(
    asked.filter((url) => !url.startsWith('file:') && !url.startsWith('blob:')),
    [],
  );
});

for (const key of ['cafe', 'flowers', 'clothes']) {
  test(`${key}: fits every width, also with larger text`, async (t) => {
    await Promise.all(
      PAGES.map(async (tab) => {
        const page = await open(t, `#${key}/${tab}`);
        for (const width of [320, 390, 600, 768, 961, 1280, 1920]) {
          for (const size of width < 500 ? ['', '24px'] : ['']) {
            await page.setViewportSize({ width, height: 800 });
            await page.evaluate((s) => (document.documentElement.style.fontSize = s), size);
            await page.waitForTimeout(60);
            const wide = await page.evaluate(
              () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
            );
            assert.ok(wide <= 0, `${tab} ${width}px ${size}: ${wide}px too wide`);
          }
        }
      }),
    );
  });
}

test('the embedded samples are the same files that can be downloaded', async () => {
  for (const key of ['cafe', 'flowers', 'clothes']) {
    const [script, book] = await Promise.all([
      readFile(`dist/samples/${key}.js`, 'utf8'),
      readFile(`samples/${key}-after.xlsx`),
    ]);
    assert.ok(script.includes(book.toString('base64')));
  }
});

test('an answer changes the lists, stays after a reload, and can be taken back', async (t) => {
  const page = await open(t, '#clothes', 390);
  const title = page.locator('.next h2');
  const jumper = page.locator('.runway li', { hasText: 'Wool jumper, Grey, M' }).locator('.advice');
  const first = await title.textContent();
  await page.getByRole('button', { name: 'I’ll order' }).click();
  assert.match(await page.locator('.said pre').textContent(), /9 × Wool jumper, Grey, M/);
  assert.match(await title.textContent(), /^Nothing else/);
  await page.getByRole('link', { name: 'All goods' }).click();
  assert.match(await jumper.first().textContent(), /You said: I’ll order/);
  await page.reload();
  await page.getByRole('link', { name: 'Today', exact: true }).click();
  assert.notEqual(await title.textContent(), first);
  await page.getByText('Your answers (2)').click();
  await page.getByRole('button', { name: 'Undo' }).first().click();
  await page.getByText('Your answers (1)').click();
  await page.getByRole('button', { name: 'Undo' }).first().click();
  assert.equal(await title.textContent(), first);
  await page.getByRole('button', { name: 'I stopped them' }).click();
  await page.locator('.said').getByRole('button', { name: 'Undo' }).click();
  assert.equal(await title.textContent(), first);
});

test('quiet hours: with an hour’s pay typed in, the page finishes the sum', async (t) => {
  const page = await open(t, '#cafe', 390);
  await page.getByRole('button', { name: 'Someone is paid' }).click();
  await page.getByLabel(/One hour’s pay/).fill('12,00');
  await page.getByText('cost you about $58 a week').waitFor();
});
