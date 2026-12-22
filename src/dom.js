// Small helpers for making elements. Words from a file are always added as text, never as HTML.

const SVG = 'http://www.w3.org/2000/svg';
export const byId = (id) => document.getElementById(id);

function fill(element, props, children) {
  for (const [name, value] of Object.entries(props ?? {})) {
    if (value === null || value === undefined || value === false) continue;
    if (name.startsWith('on')) element.addEventListener(name.slice(2), value);
    else element.setAttribute(name, value === true ? '' : value);
  }
  element.append(
    ...children.flat(3).filter((child) => child !== null && child !== undefined && child !== false),
  );
  return element;
}

/** make('button', { type: 'button', onclick: save }, 'Save') */
export const make = (tag, props, ...children) => fill(document.createElement(tag), props, children);
export const draw = (tag, props, ...children) => fill(document.createElementNS(SVG, tag), props, children);

/** A table with a heading row. Columns: [title, 'number' or '']. */
export function table(caption, columns, rows) {
  return make(
    'div',
    { class: 'table', tabindex: 0, role: 'region', 'aria-label': caption },
    make(
      'table',
      null,
      make('caption', { class: 'unseen' }, caption),
      make(
        'thead',
        null,
        make(
          'tr',
          null,
          columns.map(([title, kind]) => make('th', { scope: 'col', class: kind || null }, title)),
        ),
      ),
      make(
        'tbody',
        null,
        rows.map((cells) =>
          make(
            'tr',
            null,
            cells.map((cell, i) =>
              make(i ? 'td' : 'th', { class: columns[i][1] || null, scope: i ? null : 'row' }, cell),
            ),
          ),
        ),
      ),
    ),
  );
}

/** The first rows, and a button for the others. */
export function shortTable(caption, columns, rows, limit) {
  const holder = make('div', null, table(caption, columns, rows.slice(0, limit)));
  if (rows.length > limit) {
    const button = make(
      'button',
      { type: 'button', class: 'more', 'aria-expanded': 'false' },
      `Show all ${rows.length}`,
    );
    button.addEventListener('click', () => {
      const open = button.getAttribute('aria-expanded') === 'false';
      holder.firstChild.replaceWith(table(caption, columns, open ? rows : rows.slice(0, limit)));
      button.setAttribute('aria-expanded', open);
      button.textContent = open ? 'Show fewer' : `Show all ${rows.length}`;
    });
    holder.append(button);
  }
  return holder;
}
