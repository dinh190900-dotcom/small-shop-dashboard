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
  await page.waitForSelector('#stock');
  return page;
}
const name = (page) => page.locator('#shop-name').textContent();

test('the page opens from a folder and changes between the shops', async (t) => {
  const page = await open(t);
  assert.equal(await name(page), 'Catnap Coffee');
  await page.getByLabel('Flower shop').check();
  await page.waitForFunction(() => document.getElementById('shop-name').textContent === 'Stem & Ribbon');
  assert.ok(await page.getByText('Buy for Christmas').isVisible());
  await page.getByLabel('Clothes shop').check();
  await page.waitForFunction(() => document.getElementById('shop-name').textContent === 'Plain Thread');
  assert.ok(await page.getByText('Sizes on the rail').isVisible());
  assert.equal(await page.locator('#losses').count(), 0, 'nothing is thrown away here, so the part is gone');
  assert.equal(await page.getByRole('columnheader', { name: 'Best before' }).count(), 0);
});

test('a column of the chart chooses the time, by mouse and by keyboard', async (t) => {
  const page = await open(t);
  await page.locator('.period').first().click();
  assert.equal(await page.locator('#money h3').textContent(), 'Oct 2025');
  await page.locator('.period').nth(2).focus();
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('#money h3').textContent(), 'Dec 2025');
  assert.equal(await page.evaluate(() => document.activeElement.getAttribute('aria-pressed')), 'true');
  await page.getByLabel('Quarters').check();
  assert.match(await page.locator('#money h3').textContent(), /^Q4 2026, up to 20 Dec/);
  assert.equal(await page.locator('.period').count(), 5);
});

test('bars are as long as the numbers say', async (t) => {
  const page = await open(t, '#clothes');
  const bars = await page
    .locator('#sells tbody tr')
    .evaluateAll((rows) =>
      rows.map((row) => [
        row.querySelector('i').getBoundingClientRect().width,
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
  assert.equal(await page.locator('#samples input:checked').count(), 0);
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
    const page = await open(t, `#${key}`);
    for (const width of [320, 360, 390, 430, 600, 768, 880, 1024, 1280, 1920]) {
      for (const size of width < 500 ? ['', '24px'] : ['']) {
        await page.setViewportSize({ width, height: 800 });
        await page.evaluate((s) => (document.documentElement.style.fontSize = s), size);
        await page.waitForTimeout(60);
        const wide = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        assert.ok(wide <= 0, `${width}px ${size}: ${wide}px too wide`);
      }
    }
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
