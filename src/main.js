import { isPage, showPage, showShop } from './dashboard.js';
import { byId, make } from './dom.js';
import { analyse } from './numbers.js';
import { readShop } from './read-shop.js';
import { readWorkbook } from './xlsx.js';

const SAMPLES = [
  { key: 'cafe', name: 'Café' },
  { key: 'flowers', name: 'Flower shop' },
  { key: 'clothes', name: 'Clothes shop' },
];
let latest = 0;
let openKey = null; // the sample that is open, or 'mine' for a file of the owner

function say(message, problems = []) {
  const box = byId('message');
  box.hidden = !message;
  box.replaceChildren(
    make('p', null, message ?? ''),
    problems.length
      ? make(
          'ul',
          null,
          problems.map((p) => make('li', null, p)),
        )
      : '',
  );
}

const rowsOf = (sheets, name) =>
  (sheets.get(name) ?? [])
    .slice(1)
    .filter((row) => row.length)
    .map((row) => Array.from({ length: 5 }, (_, i) => row[i] ?? ''));

/** The address says which shop and which page: #flowers/stock. */
function address() {
  const [key, page] = location.hash.slice(1).split('/');
  return { key: SAMPLES.some((s) => s.key === key) ? key : null, page: isPage(page) ? page : 'today' };
}

async function show(buffer) {
  const book = await readWorkbook(buffer);
  const shop = analyse(readShop(book));
  return () =>
    showShop(
      shop,
      {
        changes: rowsOf(book.sheets, 'Changes'),
        questions: rowsOf(book.sheets, 'Questions').map(([sheet, , question, used]) => [
          sheet,
          question,
          used,
        ]),
      },
      address().page,
    );
}

/** Runs one opening at a time: if another file is chosen meanwhile, the older one is dropped. */
async function open(getBuffer, failed) {
  const turn = ++latest;
  document.body.classList.add('loading');
  try {
    const draw = await show(await getBuffer());
    if (turn !== latest) return false;
    draw();
    say(null);
    return true;
  } catch (error) {
    if (turn === latest) say(failed, error.problems ?? [error.message]);
    return false;
  } finally {
    if (turn === latest) document.body.classList.remove('loading');
  }
}

/** Samples are real .xlsx files, wrapped in a script so that the page also works when it is opened from a folder. */
function loadSample(key) {
  window.shopSamples ??= {};
  if (window.shopSamples[key]) return window.shopSamples[key];
  return new Promise((resolve, reject) => {
    const script = make('script', { src: `samples/${key}.js` });
    script.onload = () => resolve(window.shopSamples[key]);
    script.onerror = () => {
      script.remove();
      reject(new Error('The sample did not load. Please try again.'));
    };
    document.head.append(script);
  });
}

async function openSample(key) {
  byId('files').hidden = false;
  byId('sample').value = key;
  openKey = key;
  byId('before').href = `samples/${key}-before.xlsx`;
  byId('after').href = `samples/${key}-after.xlsx`;
  byId('compare').href = `cleaning.html#${key}`;
  await open(async () => {
    const letters = atob(await loadSample(key));
    return Uint8Array.from(letters, (letter) => letter.charCodeAt(0)).buffer;
  }, 'This sample could not be opened.');
}

async function openFile(file) {
  if (!file) return;
  if (/\.(xls|csv|ods|numbers)$/i.test(file.name)) {
    say(
      `“${file.name}” is not an .xlsx file. In Excel or Google Sheets, save it as .xlsx and open it again.`,
    );
    return;
  }
  const opened = await open(() => file.arrayBuffer(), `“${file.name}” could not be shown.`);
  if (!opened) return;
  openKey = 'mine';
  byId('sample').value = '';
  byId('files').hidden = true;
  history.replaceState(null, '', `#mine/${address().page}`);
  scrollTo({ top: 0 });
}

byId('sample').append(...SAMPLES.map(({ key, name }) => make('option', { value: key }, name)));
byId('sample').addEventListener('change', (event) => {
  if (event.target.value) location.hash = `${event.target.value}/${address().page}`;
});

// Links name only the page. The shop that is open is added here.
document.addEventListener('click', (event) => {
  const { page, part } = event.target.closest?.('a[data-page]')?.dataset ?? {};
  if (!page || event.ctrlKey || event.metaKey) return;
  event.preventDefault();
  location.hash = `${openKey}/${page}`;
  scrollTo({ top: 0 });
  // The charts above it get their size first.
  if (part) setTimeout(() => document.querySelector(`.at-${part}`)?.scrollIntoView({ block: 'nearest' }), 60);
});
addEventListener('hashchange', () => {
  const { key, page } = address();
  if (key && key !== openKey) openSample(key);
  else showPage(page);
});

byId('file').addEventListener('change', (event) => {
  openFile(event.target.files[0]);
  event.target.value = ''; // the same file can be opened again after a change
});
addEventListener('dragover', (event) => event.preventDefault());
addEventListener('drop', (event) => {
  event.preventDefault();
  openFile(event.dataTransfer.files[0]);
});

if (typeof DecompressionStream === 'undefined')
  say('This browser is too old to read Excel files. Please use a newer one.');
else openSample(address().key ?? SAMPLES[0].key);
