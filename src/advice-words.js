// The cards of advice.js in words. The sentences are fixed; they were tried on listeners in five rounds.
// Rules for the words: what is counted is said as a fact, why it happened is asked, and nothing is promised.

import { dayMonth, plainDate, shortDate, WEEKDAYS } from './days.js';
import { amount, count, many, money, number, percent, weighed } from './words.js';

const and = (list) =>
  list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')} and ${list.at(-1)}`;
const clock = (hour) => `${hour % 12 || 12} ${hour < 12 ? 'am' : 'pm'}`;

/** “12 × Wool jumper, Grey, M” or “1.5 kg of Coffee beans”. */
const goods = (value, item) =>
  weighed(item.unit) ? `${number(value)} ${item.unit} of ${item.name}` : `${number(value)} × ${item.name}`;

/** Money writers of one shop. price: £34, or £3.50 when there are pence. */
function writers({ settings: { currency } }) {
  const cash = (value) => money(value, currency);
  const exact = (value) => money(value, currency, true);
  const sign = exact(0).replace('0.00', '');
  const tiny = (value) => (value < 0.095 ? `${sign}${Number(value.toPrecision(2))}` : exact(value));
  return {
    cash,
    exact: tiny,
    price: (value) => (Number.isInteger(value) ? cash(value) : tiny(value)),
    /** One piece out of a sum, with a third decimal when the sum would not work out without it. */
    each(cost, pieces) {
      const value = cost / pieces;
      const works = Math.round((Math.round(value * 100) / 100) * pieces) === Math.round(cost);
      return works ? tiny(value) : `${sign}${value.toFixed(3)}`;
    },
  };
}

/** The first day the shop is usually open, to phone the supplier. */
function orderDay(shop) {
  let day = shop.start;
  while (day < shop.start + 7 && ![1, 2, 3, 4].some((weeks) => shop.open.days.has(day - 7 * weeks))) day++;
  return day;
}
const LIMIT = 'We only have last year to compare.';

/** How this year sells beside last year: the size itself or the other sizes, whichever is lower. */
function pace({ lastYear, single, beside: { now, then }, slower, expected }) {
  const start = `${number(lastYear)} sold in the same weeks last year${single ? `, without one sale of ${number(single)}` : ''}.`;
  const who = slower
    ? 'In the weeks before it ran out it sold'
    : 'In the last six weeks the other sizes and colours sold';
  return expected >= lastYear
    ? `${start} ${who} about as many as last year or more (${count(now)}, was ${count(then)}).`
    : `${start} ${who} ${count(now)}, last year ${count(then)}: ${number(lastYear)} × ${count(now)} ÷ ${count(then)} makes ${expected}.`;
}

function leftOff(card, shop, arrives) {
  const { cash, price, each } = writers(shop);
  const { goods: list, cost, till, half, kept } = card;
  const it = list.length === 1 ? 'it' : 'them';
  const weeks = Math.round(list[0].gap / 7);
  const single = list.find((g) => g.single);
  const here = list.every((g) => g.item.onHand <= 0)
    ? 'none are left'
    : `you have ${and(list.map((g) => `${amount(Math.max(0, g.item.onHand), g.item.unit)}${it === 'it' ? '' : ` of ${g.item.name}`}`))}`;
  const missed = list.map(
    (g) => `${it === 'it' ? '' : `${g.item.name} `}on ${and(g.missed.slice(-2).map(dayMonth))}`,
  );
  const why = (g) => {
    const pack = g.amount !== g.expected && g.pack > 1 ? ` You buy in ${number(g.pack)}s.` : '';
    return `${g.lastYear === null ? `At the pace it sold before it ran out, ${g.expected} in ${weeks} weeks.` : pace(g)}${pack}`;
  };
  return {
    title: `Order ${and(list.map((g) => goods(g.amount, g.item)))}`,
    step: `First look on your shelf. By your records ${here}. The latest deliveries came without ${it}: ${missed.join('; ')}.`,
    figures: [
      ['Costs', cash(cost)],
      ['If all sell, you keep', cash(kept), 'before rent and wages'],
      half >= cost
        ? ['If half sell', 'The order is paid', `${cash(half)} in the till`]
        : ['If half sell', cash(cost - half), 'still to come back'],
    ],
    question: `Did you stop ${it}, or is an order on its way?${
      single ? ` And will the customer who took ${number(single.single)} last year come again?` : ''
    }`,
    limit: list.some((g) => g.lastYear === null) ? 'We can’t compare these weeks with last year.' : LIMIT,
    answers: [
      ['ordered', 'I’ll order'],
      ['enough', 'Already here or coming'],
      ['never', `I stopped ${it}`],
    ],
    sums: [
      [
        'Arrives',
        dayMonth(arrives),
        `Meant to last ${weeks} weeks${list[0].lastYear === null ? '' : ', until the next delivery'}`,
      ],
      ...list.map((g) => [g.item.name, number(g.amount), why(g)]),
      ['Cost', cash(cost), and(list.map((g) => `${number(g.amount)} × ${each(g.cost, g.amount)}`))],
      [
        'If all sell',
        cash(till),
        `${and(list.map((g) => `${number(g.amount)} × ${price(g.price)}`))}. Minus the cost: ${cash(kept)}`,
      ],
      [
        'If half sell',
        cash(half),
        and(list.map((g) => `${number(Math.floor(g.amount / 2))} × ${price(g.price)}`)),
      ],
    ],
    check: `Look again on ${dayMonth(card.check)}.`,
  };
}

function bigDay(card, shop) {
  const { cash, exact, price, each } = writers(shop);
  const { item, event, product, need, cost, kept, missed, single } = card;
  const unit = (value) => amount(value, item.unit);
  const days = `${dayMonth(event.lastDate - event.days + 1)} to ${dayMonth(event.lastDate)}`;
  const pack = item.pack > 1 ? item.pack : 0;
  const without = single
    ? ` That leaves out one sale of ${number(single)}: will that customer come again?`
    : '';
  const goes = item.keeps === null || item.keeps < 30; // unknown counts as bad
  return {
    title: `Order ${goods(card.amount, item)} for ${event.name}`,
    step: `First count what you have. By your records it is ${unit(item.onHand)}. Last year, ${days}, ${
      card.only && !single
        ? `you sold ${number(product.pieces)} × ${product.name}. That takes ${unit(need)}.`
        : `you used ${unit(need)}.`
    }${without}`,
    figures: [
      ['Costs', cash(cost)],
      card.only && [`If ${number(missed)} more sell, you keep`, cash(kept), 'before rent and wages'],
      goes
        ? ['If none sell, you lose', cash(cost)]
        : ['If none sell', 'They keep', `${cash(cost)} on your shelf`],
    ].filter(Boolean),
    question:
      card.gap && card.gap <= event.days + 3
        ? `A delivery comes about every ${many(card.gap, 'day')}. Is the next one ordered, and is it this big?`
        : 'Is a delivery already coming?',
    limit: LIMIT,
    answers: [
      ['ordered', 'I’ll order'],
      ['enough', 'Already here or coming'],
    ],
    sums: [
      [
        'Needed',
        unit(need),
        card.only && !single
          ? `${number(product.pieces)} × ${product.name}, ${unit(product.each)} each`
          : `Used ${days}`,
      ],
      ['Missing', unit(card.short), `${unit(need)} minus ${unit(item.onHand)}`],
      [
        'Order',
        unit(card.amount),
        `${pack ? `You buy in ${number(pack)}s. ` : ''}Counted another number? Take your count from ${number(need)} and round up${pack ? ` to whole ${number(pack)}s` : ''}.`,
      ],
      ['Cost', cash(cost), `${number(card.amount)} × ${each(cost, card.amount)}`],
      card.only && [
        'You keep',
        cash(kept),
        `${number(missed)} × ${price(product.price)} = ${cash(card.till)}, minus the order${
          card.others > 0.005 ? ` and ${number(missed)} × ${exact(card.others)} of other goods` : ''
        }`,
      ],
    ].filter(Boolean),
    check: `Count what is left when you close on ${dayMonth(event.date)}. None left: you may have run out early, so order more next year. Much left: order less next year.`,
  };
}

function dearer(card, shop) {
  const { cash, exact, price } = writers(shop);
  const { product } = card;
  const left = product && product.price - product.goods;
  return {
    title: `Ask ${card.supplier}: is ${exact(card.now)} the price from now on?`,
    step: `${card.name} cost ${exact(card.was)} a ${card.unit || 'piece'}. Since ${dayMonth(card.since)}, ${many(card.bills, 'delivery', 'deliveries')} came at ${exact(card.now)}.${
      left > 0
        ? ` One ${product.name} at ${price(product.price)} still leaves ${cash(left)} after paying for the goods.`
        : ''
    }${left <= 0 ? ` At ${price(product.price)}, one ${product.name} no longer pays for its goods.` : ''}`,
    figures: [
      ['Each', `+${exact(card.now - card.was)}`, `${percent(card.share)} more`],
      ['At today’s sales', cash(card.inFourWeeks), 'more every four weeks'],
    ],
    question: 'Did they say why, and until when?',
    answers: [
      ['asked', 'I’ve asked'],
      ['never', 'I know, it’s fine'],
    ],
    sums: [],
  };
}

const WORDS = { 'left off': leftOff, 'big day': bigDay, dearer };
export function cardWords(card, shop) {
  const day = orderDay(shop);
  const words = WORDS[card.kind](card, shop, day + card.lead);
  return {
    ...words,
    when: card.lead ? `Order on ${shortDate(day)}, here ${shortDate(day + card.lead)}` : null,
  };
}

/** Nothing to do is an answer too. It says what it rests on, and what could not be checked. */
export function nothingWords(shop, { stale, unchecked }, { usual, ordered }) {
  const { cash } = writers(shop);
  if (stale)
    return {
      title: `Your sales stop on ${dayMonth(shop.known)}`,
      step: 'Add the newest sales and deliveries first. Until then there is no advice here.',
    };
  const month = shop.periods('month').at(-1);
  const before = shop.compare(month);
  const yearAgo = before?.basis === 'last year' && before.revenue > 0 ? before : null;
  const change = yearAgo ? month.revenue / yearAgo.revenue - 1 : 0;
  const shut = yearAgo && Math.abs(month.openDays - yearAgo.openDays) > 2;
  const title = ordered
    ? 'That was the main job'
    : unchecked.length
      ? 'Nothing found in what I could check'
      : change < -0.1 && !shut
        ? 'No single job stands out'
        : usual
          ? 'Nothing new to decide, just the usual list'
          : 'Nothing needs doing this week';
  const level =
    Math.abs(change) < 0.05 ? 'About level' : `${percent(Math.abs(change))} ${change > 0 ? 'more' : 'less'}`;
  const beside = yearAgo
    ? `, ${cash(yearAgo.revenue)} on the same days last year. ${
        shut ? `Open on ${month.openDays} days, last year on ${yearAgo.openDays}` : level
      }.`
    : '. We can’t compare with last year yet.';
  return {
    title,
    step: `${cash(month.revenue)} in the till this month${beside}`,
    unchecked: unchecked.length ? `I couldn’t check ${and(unchecked)}.` : null,
  };
}

export function questionWords(quiet, shop) {
  const { cash, exact } = writers(shop);
  const { days, empty, each, from, to } = quiet;
  const part = from < 12 ? 'morning' : from >= 17 ? 'evening' : 'afternoon';
  const when = `${WEEKDAYS[quiet.first]} to ${WEEKDAYS[quiet.last]}`;
  const hours = days * (to - from);
  return {
    title: `Is anyone paid only to keep the shop open from ${clock(from)} to ${clock(to)}, ${when}?`,
    step: `On ${empty} of the last ${days} such ${part}s nobody bought anything. After paying for the goods, you keep about ${exact(each)} an hour then. Would the customers of those hours come at another time? Your file can’t tell, so ask them first.`,
    answers: [
      ['nobody', 'Nobody extra'],
      ['paid', 'Someone is paid'],
    ],
    sums: [
      [
        `${days} ${part}s`,
        `${count(hours)} hours`,
        `${when}, ${plainDate(quiet.since)} to ${plainDate(shop.known)}`,
      ],
      ['Kept', exact(each), `an hour: ${cash(quiet.kept)} after paying for the goods ÷ ${count(hours)}`],
      ['Whole shop', exact(quiet.usual), `an hour: ${cash(quiet.total)} ÷ ${count(quiet.open)} open hours`],
    ],
    check: `Compare ${exact(each)} with one hour’s pay. That time may also be used for other work.`,
  };
}

/** What a pressed button means, and for how long the page is quiet about it. */
export function answerWords(card, given, shop) {
  const { exact } = writers(shop);
  return {
    ordered: `Good. This page orders nothing, so please tell the supplier. From ${dayMonth(card.check ?? 0)} it says what came of it.`,
    enough: 'Then a delivery or a count is missing in your file. This is quiet for five weeks.',
    never: 'This will not be suggested again.',
    asked: 'This is quiet for four weeks.',
    nobody: 'Then there is nothing to change. The question comes back in a year.',
    paid: `Compare one hour’s pay with ${exact(card.each ?? 0)}. Ask them and the customers of those hours first.`,
  }[given];
}

export function outcomeWords({ given, item, bought, cost, sold, till }, shop) {
  const { cash } = writers(shop);
  const said = `On ${dayMonth(given.day)} you wanted to order ${item.name}.`;
  if (!bought) return `${said} Your file shows no delivery since then. Did it come?`;
  const start = `${said} You bought ${number(bought)} for ${cash(cost)}`;
  if (sold === null) return `${start}. Now you have ${amount(Math.max(0, item.onHand), item.unit)}.`;
  const result =
    till >= cost ? `${cash(till - cost)} more than they cost` : `${cash(cost - till)} still to come back`;
  return `${start} and sold ${number(sold)} since they came: ${cash(till)} in the till, ${result}.`;
}
