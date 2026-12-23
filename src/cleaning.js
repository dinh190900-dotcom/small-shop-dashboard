// The page “Before and after”. Its rows and sums come from clean/compare.py.
import shops from '../samples/compare.json';
import { byId, make, shortTable } from './dom.js';

const count = (number) => number.toLocaleString('en-US');

/** What the old file would have made the owner believe. */
const HEADLINES = {
  cafe: ({ before, after }) => `The old file adds up to ${before}. The café took ${after}.`,
  flowers: ({ before, after }) => `The old file says ${before} was spent on goods. It was ${after}.`,
  clothes: ({ before, after }) => `The two tills add up to ${before}. The shop took ${after}.`,
};
const PROOF = {
  cafe: 'The totals that the café wrote under each day add up to the same amount.',
  flowers: 'The takings in the old file were right. Only the bills were counted twice.',
  clothes: 'One sale waits for the owner’s answer, below.',
};
const LABELS = {
  cafe: ['The column “Amount” in 15 sheets', 'What the café took'],
  flowers: ['All bills in the old file', 'What the goods cost'],
  clothes: ['Both tills added together', 'What the shop took'],
};

function sums(key, { money, currency }) {
  const amount = (value, digits = 2) =>
    `${value < 0 ? '−' : ''}${currency}${Math.abs(value).toLocaleString('en-US', {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    })}`;
  const line = (name, value, kind) =>
    make('div', { class: kind }, make('dt', null, name), make('dd', null, value));
  return make(
    'section',
    { class: 'card seven' },
    make(
      'h2',
      { class: 'headline' },
      HEADLINES[key]({ before: amount(money.before, 0), after: amount(money.after, 0) }),
    ),
    make(
      'dl',
      { class: 'sums' },
      line(LABELS[key][0], amount(money.before)),
      money.steps.map(([why, value]) => line(why, amount(value))),
      line(LABELS[key][1], amount(money.after), 'result'),
    ),
    make('p', { class: 'soft' }, PROOF[key]),
  );
}

function lines(key, { lines: { all, kept, out } }) {
  return make(
    'section',
    { class: 'card five' },
    make('h2', null, 'Every line of sales is accounted for'),
    make(
      'dl',
      { class: 'sums' },
      make('div', null, make('dt', null, 'Lines in the old file'), make('dd', null, count(all))),
      out.map(([why, number]) =>
        make('div', null, make('dt', null, why), make('dd', null, `−${count(number)}`)),
      ),
      make(
        'div',
        { class: 'result' },
        make('dt', null, 'Lines in the clean file'),
        make('dd', null, count(kept)),
      ),
    ),
    make(
      'p',
      { class: 'files' },
      make('a', { class: 'button', href: `samples/${key}-before.xlsx`, download: true }, 'Old file'),
      make('a', { class: 'button', href: `samples/${key}-after.xlsx`, download: true }, 'Clean file'),
      make('a', { class: 'button main', href: `index.html#${key}/today` }, 'Its dashboard'),
    ),
  );
}

const cell = (side, [text, repaired], more) =>
  make('td', { class: side, ...more }, repaired ? make('mark', null, text) : text);

/** One old row, and beside it the clean row, or rows, that it became. */
function pair({ row, old, why, new: clean }, columns) {
  const rowspan = clean.length > 1 ? clean.length : null;
  const [first, ...others] = clean;
  return [
    make(
      'tr',
      { class: why ? 'out' : null },
      make('th', { scope: 'row', rowspan }, row),
      old.map((value) => cell('old', value, { rowspan })),
      first
        ? first.map((value) => cell('new', value))
        : make('td', { class: 'new why', colspan: columns }, why),
    ),
    others.map((values) =>
      make(
        'tr',
        { class: 'more-rows' },
        values.map((value) => cell('new', value)),
      ),
    ),
  ];
}

function sideBySide(part, index) {
  const { title, sheet, first, last, old, new: clean, rows } = part;
  const box = make(
    'div',
    { class: 'table pairs', tabindex: 0, role: 'region', 'aria-label': title },
    make(
      'table',
      null,
      make('caption', { class: 'unseen' }, `${title}. Rows ${first} to ${last} of the sheet ${sheet}`),
      make(
        'thead',
        null,
        make(
          'tr',
          { class: 'sides' },
          make('td', null),
          make('th', { class: 'old', scope: 'colgroup', colspan: old.length }, 'Before'),
          make('th', { class: 'new', scope: 'colgroup', colspan: clean.length }, 'After'),
        ),
        make(
          'tr',
          null,
          make('th', { scope: 'col' }, 'Row'),
          old.map((name) => make('th', { class: 'old', scope: 'col' }, name)),
          clean.map((name) => make('th', { class: 'new', scope: 'col' }, name)),
        ),
      ),
      // A group for each old row, so that its height ends with the clean rows it became.
      rows.map((row) => make('tbody', null, pair(row, clean.length))),
    ),
  );
  const choose = (side) => (box.dataset.side = side);
  choose('old');
  const option = (side, name) =>
    make(
      'label',
      null,
      make('input', {
        type: 'radio',
        name: `side-${index}`,
        checked: side === 'old',
        onchange: () => choose(side),
      }),
      make('span', null, name),
    );
  return make(
    'section',
    { class: 'card twelve' },
    make(
      'div',
      { class: 'pair-head' },
      make(
        'div',
        null,
        make('h2', null, title),
        make('p', { class: 'soft' }, `Sheet “${sheet}”, rows ${first} to ${last}`),
      ),
      make(
        'fieldset',
        { class: 'switch' },
        make('legend', { class: 'unseen' }, 'Which file to show'),
        option('old', 'Before'),
        option('new', 'After'),
      ),
    ),
    box,
    rows.some((row) => row.old.some(([text]) => /^\d+ ?(g|ml)$/.test(text))) &&
      make('p', { class: 'soft' }, 'The unit of each amount, such as kg, is on the sheet “Items”.'),
  );
}

function repairs({ repairs: list }) {
  return make(
    'section',
    { class: 'card twelve' },
    make('h2', null, 'Everything that was repaired'),
    shortTable(
      'Everything that was repaired',
      [
        ['What', ''],
        ['Sheet', ''],
        ['Times', 'number'],
        ['For example', ''],
        ['Became', ''],
      ],
      list.map(([where, what, times, before, after]) => [what, where, count(times), before, after]),
      6,
    ),
  );
}

function questions({ questions: list }) {
  return make(
    'section',
    { class: 'card twelve' },
    make('h2', null, 'What only the owner can answer'),
    list.length
      ? make(
          'ul',
          { class: 'questions' },
          list.map(([problem, used]) =>
            make('li', null, `${problem}. `, make('span', { class: 'soft' }, `Until answered: ${used}.`)),
          ),
        )
      : make('p', null, 'Nothing in this file. Every gap could be filled from the lines around it.'),
  );
}

function show() {
  const key = location.hash.slice(1) in shops ? location.hash.slice(1) : 'cafe';
  const shop = shops[key];
  document.title = `Before and after cleaning: ${shop.name}`;
  for (const link of byId('shops').children)
    if (link.hash === `#${key}`) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  byId('cleaning').replaceChildren(
    sums(key, shop),
    lines(key, shop),
    ...shop.tables.map(sideBySide),
    repairs(shop),
    questions(shop),
  );
}

addEventListener('hashchange', () => {
  show();
  scrollTo({ top: 0 });
});
show();
