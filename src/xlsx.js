// Reads the sheets of an .xlsx file with nothing but the browser. The file never leaves the computer.

const text = (bytes) => new TextDecoder().decode(bytes);

async function inflate(bytes) {
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

/** An .xlsx file is a zip: the list of its files is at the end. */
function unzip(buffer) {
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);
  let end = bytes.length - 22;
  while (end >= 0 && view.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) throw new Error('This is not an Excel .xlsx file.');
  const files = new Map();
  let at = view.getUint32(end + 16, true);
  for (let left = view.getUint16(end + 10, true); left > 0; left--) {
    const method = view.getUint16(at + 10, true);
    const size = view.getUint32(at + 20, true);
    const nameLength = view.getUint16(at + 28, true);
    const start = view.getUint32(at + 42, true);
    const name = text(bytes.subarray(at + 46, at + 46 + nameLength));
    files.set(name, async () => {
      const from = start + 30 + view.getUint16(start + 26, true) + view.getUint16(start + 28, true);
      const packed = bytes.subarray(from, from + size);
      return text(method === 0 ? packed : await inflate(packed));
    });
    at += 46 + nameLength + view.getUint16(at + 30, true) + view.getUint16(at + 32, true);
  }
  return files;
}

const SIGNS = { lt: '<', gt: '>', amp: '&', quot: '"', apos: "'" };
const plain = (xml) =>
  xml.replace(/&(?:#x([0-9a-f]+)|#(\d+)|(\w+));/gi, (all, hex, number, name) =>
    hex || number ? String.fromCodePoint(parseInt(hex || number, hex ? 16 : 10)) : (SIGNS[name] ?? all),
  );
const attribute = (tag, name) => {
  const found = tag.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`));
  return found && plain(found[1]);
};
const allText = (xml) =>
  [...xml.replace(/<rPh[\s\S]*?<\/rPh>/g, '').matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)]
    .map((m) => plain(m[1]))
    .join('');

/** "AB12" is column 27, counted from 0. */
function columnOf(place) {
  let column = 0;
  for (const letter of place) {
    if (letter < 'A') break;
    column = column * 26 + letter.charCodeAt(0) - 64;
  }
  return column - 1;
}

function readRows(xml, shared) {
  const rows = [];
  for (const [, inside] of xml.matchAll(/<row[\s>]([\s\S]*?)<\/row>/g)) {
    const row = [];
    for (const [, tag, body] of inside.matchAll(/<c\s([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      if (!body) continue;
      const kind = attribute(tag, 't');
      const value = body.match(/<v[^>]*>([\s\S]*?)<\/v>/)?.[1];
      const place = columnOf(attribute(tag, 'r') ?? '');
      const column = place < 0 ? row.length : place;
      if (kind === 'inlineStr') row[column] = allText(body);
      else if (value === undefined) continue;
      else if (kind === 's') row[column] = shared[Number(value)];
      else if (kind === 'str' || kind === 'd') row[column] = plain(value);
      else if (kind !== 'e') row[column] = Number(value);
    }
    rows.push(row);
  }
  return rows;
}

/** Gives a Map: sheet name -> rows of plain values. Dates stay as Excel's day numbers. */
export async function readWorkbook(buffer) {
  const files = unzip(buffer);
  const open = async (name) => (files.has(name) ? files.get(name)() : '');
  const [book, links, strings] = await Promise.all(
    ['xl/workbook.xml', 'xl/_rels/workbook.xml.rels', 'xl/sharedStrings.xml'].map(open),
  );
  if (!book) throw new Error('This is not an Excel .xlsx file.');
  const shared = [...strings.matchAll(/<si>([\s\S]*?)<\/si>|<si\/>/g)].map((m) => allText(m[1] ?? ''));
  const targets = new Map(
    [...links.matchAll(/<Relationship\s([^>]*)>/g)].map((m) => [
      attribute(m[1], 'Id'),
      attribute(m[1], 'Target'),
    ]),
  );
  const old1904 = /date1904="(1|true)"/.test(book);
  const sheets = new Map();
  await Promise.all(
    [...book.matchAll(/<sheet\s([^>]*)>/g)].map(async ([, tag]) => {
      const target = targets.get(attribute(tag, 'r:id')) ?? '';
      const path = target.startsWith('/') ? target.slice(1) : `xl/${target}`;
      sheets.set(attribute(tag, 'name'), readRows(await open(path), shared));
    }),
  );
  return { sheets, dayShift: old1904 ? 1462 : 0 };
}
