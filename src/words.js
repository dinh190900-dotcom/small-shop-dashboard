// Numbers as people write them.

export function money(value, currency, exact = false) {
  const size = Math.abs(value);
  const digits = exact || (size > 0.004 && size < 1) ? 2 : 0;
  const text = size.toLocaleString('en-GB', { minimumFractionDigits: digits, maximumFractionDigits: digits });
  const sign = Number(size.toFixed(digits)) && value < 0 ? '−' : '';
  return `${sign}${currency}${currency.length > 1 ? ' ' : ''}${text}`;
}

/** For an axis: 12K, 1.5M. */
export function shortMoney(value, currency) {
  const [size, letter] = Math.abs(value) >= 1e6 ? [1e6, 'M'] : Math.abs(value) >= 1e4 ? [1e3, 'K'] : [1, ''];
  if (!letter) return money(value, currency);
  const text = (Math.abs(value) / size).toLocaleString('en-GB', { maximumFractionDigits: 1 });
  return `${value < 0 ? '−' : ''}${currency}${currency.length > 1 ? ' ' : ''}${text}${letter}`;
}

/** +£1,204 or −£96. */
export const signed = (value, currency) => `${Math.round(value) > 0 ? '+' : ''}${money(value, currency)}`;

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

/** Everything is counted in whole pieces, except what is weighed or measured. */
export const weighed = (unit) => /^(kg|g|mg|lb|oz|l|dl|cl|ml|m|cm)$/i.test(unit ?? '');
export const roundUp = (value, unit) =>
  weighed(unit) ? Math.ceil(value * 10 - 0.01) / 10 : Math.ceil(value - 0.05);

export function amount(value, unit) {
  const rounded = weighed(unit) ? Number(value.toFixed(Math.abs(value) < 10 ? 1 : 0)) : Math.round(value);
  const number = rounded === 0 && value > 0.004 ? 'less than 1' : rounded.toLocaleString('en-GB');
  return `${number} ${rounded === 1 || number === 'less than 1' ? unit : (ENDS[unit] ?? unit)}`.trim();
}

export const percent = (share) => `${Math.round(share * 100)}%`;
export const count = (value) => value.toLocaleString('en-GB');
export const many = (number, one, several = `${one}s`) => `${count(number)} ${number === 1 ? one : several}`;

/** Round numbers for an axis: 0, 2,000, 4,000. */
export function ticks(top, parts = 4) {
  const rough = Math.max(top, 1) / parts;
  const size = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((n) => n * size).find((n) => n >= rough);
  const list = [0];
  while (list.at(-1) < top) list.push(list.at(-1) + step);
  return list;
}

/** 1,200 or 1.5, without a unit. */
export const number = (value) => value.toLocaleString('en-GB', { maximumFractionDigits: 1 });
