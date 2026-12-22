// Numbers as people write them.

export function money(value, currency, exact = false) {
  const size = Math.abs(value);
  const digits = exact || (size < 100 && size % 1 > 0.004) ? 2 : 0;
  const text = size.toLocaleString('en-GB', { minimumFractionDigits: digits, maximumFractionDigits: digits });
  const sign = Number(size.toFixed(digits)) && value < 0 ? '−' : '';
  return `${sign}${currency}${currency.length > 1 ? ' ' : ''}${text}`;
}

const ENDS = {
  piece: 'pieces',
  stem: 'stems',
  bag: 'bags',
  slice: 'slices',
  tin: 'tins',
  set: 'sets',
  pot: 'pots',
  box: 'boxes',
  bottle: 'bottles',
  pack: 'packs',
};

export function amount(value, unit) {
  const rounded = ENDS[unit] ? Math.round(value) : Number(value.toFixed(Math.abs(value) < 10 ? 1 : 0));
  const number = rounded === 0 && value > 0.004 ? 'less than 1' : rounded.toLocaleString('en-GB');
  return `${number} ${rounded === 1 || number === 'less than 1' ? unit : (ENDS[unit] ?? unit)}`.trim();
}

export const percent = (share) => `${Math.round(share * 100)}%`;

/** Round numbers for an axis: 0, 2,000, 4,000. */
export function ticks(top) {
  const rough = Math.max(top, 1) / 4;
  const size = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((n) => n * size).find((n) => n >= rough);
  const list = [0];
  while (list.at(-1) < top) list.push(list.at(-1) + step);
  return list;
}
