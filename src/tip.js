// One small note that follows the pointer or the keyboard. It only repeats what the tables also say.

import { make } from './dom.js';

const box = make('div', { class: 'tip', hidden: true, 'aria-hidden': 'true' });
document.body.append(box);
const hide = () => (box.hidden = true);
addEventListener('scroll', hide, { passive: true });
addEventListener('keydown', (event) => event.key === 'Escape' && hide());

/** lines: [strong text, soft text, colour or nothing] */
export function addTip(element, title, lines) {
  const show = () => {
    box.replaceChildren(
      make('p', { class: 'tip-title' }, title),
      ...lines
        .filter(Boolean)
        .map(([strong, soft, colour]) =>
          make(
            'p',
            null,
            colour && make('i', { style: `background:${colour}` }),
            make('b', null, strong),
            ` ${soft}`,
          ),
        ),
    );
    box.hidden = false;
    const mark = element.getBoundingClientRect();
    const left = mark.left + mark.width / 2 - box.offsetWidth / 2;
    box.style.left = `${Math.max(8, Math.min(left, document.documentElement.clientWidth - box.offsetWidth - 8))}px`;
    const above = mark.top - box.offsetHeight - 8;
    box.style.top = `${above > 8 ? above : mark.bottom + 8}px`;
  };
  element.addEventListener('pointerenter', show);
  element.addEventListener('focus', show);
  element.addEventListener('pointerleave', hide);
  element.addEventListener('blur', hide);
}
