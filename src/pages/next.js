// The first thing on the page Today: the one job that is worth doing next.

import {
  answerWords,
  cardWords,
  nothingWords,
  orderMessage,
  outcomeWords,
  payWords,
  questionWords,
} from '../advice-words.js';
import { advice, outcomes } from '../advice.js';
import { allAnswers, answer, forget } from '../answers.js';
import { dayMonth } from '../days.js';
import { make } from '../dom.js';
import { todoList } from '../findings.js';

/** Names with a number and a few words: [name, number, words]. */
const facts = (rows) =>
  rows.map(([name, value, note]) =>
    make(
      'div',
      null,
      make('dt', null, name),
      make('dd', null, make('b', null, value), note && make('span', null, note)),
    ),
  );

const sums = (rows, check) =>
  rows.length > 0 &&
  make(
    'details',
    { class: 'sums' },
    make('summary', null, 'Show the sums'),
    make('dl', null, facts(rows)),
    make('p', { class: 'soft' }, check),
  );

const buttons = (list, onAnswer) =>
  make(
    'div',
    { class: 'answers' },
    list.map(([given, words]) =>
      make('button', { type: 'button', class: 'more', onclick: () => onAnswer(given, words) }, words),
    ),
  );
const textButton = (words, onclick) => make('button', { type: 'button', class: 'undo', onclick }, words);

const BLOCKED = 'This browser does not let the page remember that, so the card stays.';

/** What came of earlier orders. */
const results = (shop, refresh) =>
  outcomes(shop).map((outcome) => {
    const done = () => {
      forget(shop, outcome.given);
      refresh({ said: null });
    };
    return make('p', { class: 'answered' }, outcomeWords(outcome, shop), ' ', textButton('OK', done));
  });

/** Everything that was answered. Each answer can be taken back. */
function yourAnswers(shop, refresh) {
  const list = allAnswers(shop).filter((a) => a.until >= shop.known);
  if (!list.length) return null;
  const line = (given) => {
    const undo = () => {
      forget(shop, given);
      refresh({ said: null }, '.answers button');
    };
    const what = given.topic === 'hours' ? 'Quiet hours' : given.name;
    return make('li', null, `${what}: ${given.words}, ${dayMonth(given.day)} `, textButton('Undo', undo));
  };
  return make(
    'details',
    { class: 'sums given' },
    make('summary', null, `Your answers (${list.length})`),
    make('ul', null, list.map(line)),
    make('p', { class: 'soft' }, 'Only this browser remembers them.'),
  );
}

/** The order as text, ready to send. */
export function message(list) {
  const text = orderMessage(list);
  const copy = async ({ currentTarget: button }) => {
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = 'Copied';
    } catch {
      button.textContent = 'Please select and copy the text';
    }
  };
  return [make('pre', null, text), textButton('Copy', copy)];
}

/** What an hour of work costs is not in the file. Once it is typed in, the page can finish the sum. */
function payBox(quiet, shop) {
  const result = make('p', { role: 'status' });
  const work = ({ target }) => {
    const pay = Number(target.value.replace(',', '.'));
    result.textContent = pay > 0 ? payWords(quiet, pay, shop) : '';
  };
  const box = make('input', { type: 'text', inputmode: 'decimal', size: 6, oninput: work });
  return [make('label', null, `One hour’s pay, all costs in (${shop.settings.currency}) `, box), result];
}

/** What the page says after a button was pressed. */
function response({ card, given }, shop, refresh) {
  const undo = () => {
    for (const name of card.about) forget(shop, { topic: card.topic, name });
    refresh({ said: null }, '.answers button');
  };
  return make(
    'div',
    { class: 'answered said', tabindex: -1 },
    make('p', { role: 'status' }, answerWords(card, given, shop), ' ', textButton('Undo', undo)),
    given === 'ordered' && message(card.goods ?? [card]),
    given === 'paid' && payBox(card, shop),
  );
}

export function nextCard(shop, state, refresh) {
  const found = advice(shop);
  const [card] = found.cards;
  const respond = (about) => (given, words) => {
    if (answer(shop, about, given, words)) refresh({ said: { card: about, given } }, '.said');
    else refresh({ said: 'blocked' }, '.said');
  };
  const parts = [
    state.said === 'blocked'
      ? make('p', { class: 'answered said', role: 'status', tabindex: -1 }, BLOCKED)
      : state.said && response(state.said, shop, refresh),
  ];
  const head = (words) => [
    make('p', { class: 'eyebrow' }, 'What to do next', words.when && make('span', null, words.when)),
    make('h2', null, words.title),
    make('p', null, words.step),
  ];
  if (card) {
    const words = cardWords(card, shop);
    parts.push(
      head(words),
      make('dl', { class: 'bet' }, facts(words.figures)),
      make('p', { class: 'ask' }, words.question, words.limit && make('span', null, ` ${words.limit}`)),
      buttons(words.answers, respond(card)),
      sums(words.sums, words.check),
    );
  } else {
    const ordered = state.said?.given === 'ordered';
    const words = nothingWords(shop, found, { usual: todoList(shop).length > 0, ordered });
    parts.push(head(words), words.unchecked && make('p', { class: 'soft' }, words.unchecked));
    if (found.question) {
      const asked = questionWords(found.question, shop);
      parts.push(
        make('h3', { class: 'later' }, 'One question, no hurry'),
        make('p', null, make('b', null, asked.title)),
        make('p', null, asked.step),
        buttons(asked.answers, respond(found.question)),
        sums(asked.sums, asked.check),
      );
    }
  }
  const element = make(
    'section',
    { class: 'card seven next' },
    results(shop, refresh),
    parts,
    yourAnswers(shop, refresh),
  );
  return { card, element };
}
