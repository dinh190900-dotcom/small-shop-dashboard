// What the owner answered to the advice. Only this browser remembers it; the Excel file stays as it is.
// Every size or item has its own answer, so one can be taken back without the others.

const FOREVER = 1e6;
const DAYS = { asked: 28, enough: 35, never: FOREVER, nobody: 365, paid: 28 };
const place = (shop) => `small-shop-dashboard/${shop.settings.name}`;
const id = (topic, name) => `${topic}: ${name}`;

function read(shop) {
  try {
    return JSON.parse(localStorage.getItem(place(shop))) ?? {};
  } catch {
    return {}; // storage is switched off, or something else was written there
  }
}
function write(shop, answers) {
  try {
    localStorage.setItem(place(shop), JSON.stringify(answers));
    return true;
  } catch {
    return false;
  }
}

/** All answers, the newest first. */
export const allAnswers = (shop) => Object.values(read(shop)).sort((a, b) => b.day - a.day);

/** The answer about one thing, while it still counts on the last day of the file. */
export function answered(shop, topic, name) {
  const found = read(shop)[id(topic, name)];
  return found && found.until >= shop.known ? found : null;
}

/** given: 'ordered', 'enough' and so on; words: the button that was pressed. Gives false if nothing can be kept. */
export function answer(shop, card, given, words) {
  // A big day is soon over, so “already coming” counts only until then.
  const dated = given === 'ordered' || (given === 'enough' && card.kind === 'big day');
  const until = dated ? card.check - 1 : shop.known + DAYS[given];
  const entry = (name) => ({ topic: card.topic, name, given, words, until, day: shop.known });
  const added = card.about.map((name) => [id(card.topic, name), entry(name)]);
  return write(shop, { ...read(shop), ...Object.fromEntries(added) });
}

export function forget(shop, { topic, name }) {
  const answers = read(shop);
  delete answers[id(topic, name)];
  write(shop, answers);
}
