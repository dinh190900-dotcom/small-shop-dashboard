(() => {
  // src/days.js
  var EPOCH = Date.UTC(1899, 11, 30);
  var toDate = (day) => new Date(EPOCH + day * 864e5);
  var makeDay = (year, month, date) => Math.round((Date.UTC(year, month - 1, date) - EPOCH) / 864e5);
  function parts(day) {
    const date = toDate(day);
    return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, date: date.getUTCDate() };
  }
  var weekday = (day) => (toDate(day).getUTCDay() + 6) % 7;
  function realToday() {
    const now = /* @__PURE__ */ new Date();
    return makeDay(now.getFullYear(), now.getMonth() + 1, now.getDate());
  }
  function yearBefore(day) {
    const { year, month, date } = parts(day);
    return month === 2 && date === 29 ? makeDay(year - 1, 2, 28) : makeDay(year - 1, month, date);
  }
  function periodOf(day, kind) {
    const { year, month } = parts(day);
    const first2 = kind === "quarter" ? month - (month - 1) % 3 : month;
    const length = kind === "quarter" ? 3 : 1;
    return { from: makeDay(year, first2, 1), to: makeDay(year, first2 + length, 1) - 1 };
  }
  var format = (options) => {
    const formatter = new Intl.DateTimeFormat("en-GB", { ...options, timeZone: "UTC" });
    return (day) => formatter.format(toDate(day));
  };
  var longDate = format({ weekday: "long", day: "numeric", month: "long", year: "numeric" });
  var shortDate = format({ weekday: "short", day: "numeric", month: "short" });
  var plainDate = format({ day: "numeric", month: "short", year: "numeric" });
  var dayMonth = format({ day: "numeric", month: "short" });
  var monthName = format({ month: "short", year: "numeric" });
  var monthOnly = format({ month: "short" });
  function periodName({ from }, kind) {
    if (kind === "month") return monthName(from);
    const { year, month } = parts(from);
    return `Q${(month + 2) / 3} ${year}`;
  }

  // src/dom.js
  var SVG = "http://www.w3.org/2000/svg";
  var byId = (id) => document.getElementById(id);
  function fill(element, props, children) {
    for (const [name, value] of Object.entries(props ?? {})) {
      if (value === null || value === void 0 || value === false) continue;
      if (name.startsWith("on")) element.addEventListener(name.slice(2), value);
      else element.setAttribute(name, value === true ? "" : value);
    }
    element.append(
      ...children.flat(3).filter((child) => child !== null && child !== void 0 && child !== false)
    );
    return element;
  }
  var make = (tag, props, ...children) => fill(document.createElement(tag), props, children);
  var draw = (tag, props, ...children) => fill(document.createElementNS(SVG, tag), props, children);
  function table(caption, columns, rows) {
    return make(
      "div",
      { class: "table", tabindex: 0, role: "region", "aria-label": caption },
      make(
        "table",
        null,
        make("caption", { class: "unseen" }, caption),
        make(
          "thead",
          null,
          make(
            "tr",
            null,
            columns.map(([title, kind]) => make("th", { scope: "col", class: kind || null }, title))
          )
        ),
        make(
          "tbody",
          null,
          rows.map(
            (cells) => make(
              "tr",
              null,
              cells.map(
                (cell, i) => make(i ? "td" : "th", { class: columns[i][1] || null, scope: i ? null : "row" }, cell)
              )
            )
          )
        )
      )
    );
  }
  function shortTable(caption, columns, rows, limit) {
    const holder = make("div", null, table(caption, columns, rows.slice(0, limit)));
    if (rows.length > limit) {
      const button = make(
        "button",
        { type: "button", class: "more", "aria-expanded": "false" },
        `Show all ${rows.length}`
      );
      button.addEventListener("click", () => {
        const open2 = button.getAttribute("aria-expanded") === "false";
        holder.firstChild.replaceWith(table(caption, columns, open2 ? rows : rows.slice(0, limit)));
        button.setAttribute("aria-expanded", open2);
        button.textContent = open2 ? "Show fewer" : `Show all ${rows.length}`;
      });
      holder.append(button);
    }
    return holder;
  }

  // src/tip.js
  var box = make("div", { class: "tip", hidden: true, "aria-hidden": "true" });
  document.body.append(box);
  var hide = () => box.hidden = true;
  addEventListener("scroll", hide, { passive: true });
  addEventListener("keydown", (event) => event.key === "Escape" && hide());
  function addTip(element, title, lines) {
    const show2 = () => {
      box.replaceChildren(
        make("p", { class: "tip-title" }, title),
        ...lines.map(
          ([strong, soft, colour]) => make(
            "p",
            null,
            colour && make("i", { style: `background:${colour}` }),
            make("b", null, strong),
            ` ${soft}`
          )
        )
      );
      box.hidden = false;
      const mark = element.getBoundingClientRect();
      const left = mark.left + mark.width / 2 - box.offsetWidth / 2;
      box.style.left = `${Math.max(8, Math.min(left, document.documentElement.clientWidth - box.offsetWidth - 8))}px`;
      const above = mark.top - box.offsetHeight - 8;
      box.style.top = `${above > 8 ? above : mark.bottom + 8}px`;
    };
    element.addEventListener("pointerenter", show2);
    element.addEventListener("focus", show2);
    element.addEventListener("pointerleave", hide);
    element.addEventListener("blur", hide);
  }

  // src/words.js
  function money(value, currency, exact = false) {
    const size = Math.abs(value);
    const digits = exact || size < 100 && size % 1 > 4e-3 ? 2 : 0;
    const text2 = size.toLocaleString("en-GB", { minimumFractionDigits: digits, maximumFractionDigits: digits });
    const sign = Number(size.toFixed(digits)) && value < 0 ? "−" : "";
    return `${sign}${currency}${currency.length > 1 ? " " : ""}${text2}`;
  }
  var ENDS = {
    piece: "pieces",
    stem: "stems",
    bag: "bags",
    slice: "slices",
    tin: "tins",
    set: "sets",
    pot: "pots",
    box: "boxes",
    bottle: "bottles",
    pack: "packs"
  };
  function amount(value, unit) {
    const rounded = ENDS[unit] ? Math.round(value) : Number(value.toFixed(Math.abs(value) < 10 ? 1 : 0));
    const number = rounded === 0 && value > 4e-3 ? "less than 1" : rounded.toLocaleString("en-GB");
    return `${number} ${rounded === 1 || number === "less than 1" ? unit : ENDS[unit] ?? unit}`.trim();
  }
  var percent = (share) => `${Math.round(share * 100)}%`;
  function ticks(top) {
    const rough = Math.max(top, 1) / 4;
    const size = 10 ** Math.floor(Math.log10(rough));
    const step = [1, 2, 2.5, 5, 10].map((n) => n * size).find((n) => n >= rough);
    const list = [0];
    while (list.at(-1) < top) list.push(list.at(-1) + step);
    return list;
  }

  // src/charts.js
  var REVENUE = "#2f7d4f";
  var SPENT = "#cc8a2c";
  var DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  function column(x, y, width, height, colour) {
    const r = Math.min(4, width / 2, height);
    return draw("path", {
      fill: colour,
      d: `M${x} ${y + height}v${r - height}q0 ${-r} ${r} ${-r}h${width - 2 * r}q${r} 0 ${r} ${r}v${height - r}z`
    });
  }
  var shortMoney = (value, currency) => value >= 1e4 ? `${currency}${currency.length > 1 ? " " : ""}${(value / 1e3).toLocaleString("en-GB", { maximumFractionDigits: 1 })}K` : money(value, currency);
  function moneyChart(periods, kind, chosen, currency, width, choose) {
    const [left, bottom, height] = [60, 44, 280];
    const steps = ticks(Math.max(...periods.map((p) => Math.max(p.revenue, p.spent))));
    const y = (value) => 14 + (height - bottom - 14) * (1 - value / steps.at(-1));
    const slot = (width - left) / periods.length;
    const bar = Math.max(4, Math.min(24, slot * 0.34));
    const every = slot < 30 ? 2 : 1;
    const axis = steps.map((step) => [
      draw("line", { x1: left, x2: width, y1: y(step), y2: y(step), class: step ? "grid" : "base" }),
      draw("text", { x: left - 8, y: y(step) + 4, "text-anchor": "end" }, shortMoney(step, currency))
    ]);
    const marks = periods.map((period, i) => {
      const middle2 = left + slot * (i + 0.5);
      const { year, month } = parts(period.from);
      const name = `${periodName(period, kind)}${period.partial ? ", so far" : ""}`;
      const group = draw(
        "g",
        {
          class: `period${i === chosen ? " chosen" : ""}`,
          tabindex: 0,
          role: "button",
          "aria-pressed": String(i === chosen),
          "aria-label": `${name}: revenue ${money(period.revenue, currency)}, spent on goods ${money(period.spent, currency)}`
        },
        draw("rect", {
          x: left + slot * i + 1,
          y: 4,
          width: slot - 2,
          height: height - 8,
          rx: 8,
          class: "slot"
        }),
        column(middle2 - bar - 1, y(period.revenue), bar, y(0) - y(period.revenue), REVENUE),
        period.spent > 0 && column(middle2 + 1, y(period.spent), bar, y(0) - y(period.spent), SPENT),
        (periods.length - 1 - i) % every === 0 && draw(
          "text",
          { x: Math.min(middle2, width - 14), y: height - 24, "text-anchor": "middle" },
          kind === "month" ? monthOnly(period.from) : `Q${(month + 2) / 3}`
        ),
        (i === 0 || month === 1) && draw(
          "text",
          { x: Math.min(middle2, width - 14), y: height - 9, "text-anchor": "middle", class: "year" },
          String(year)
        )
      );
      group.addEventListener("click", () => choose(i));
      group.addEventListener("keydown", (event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        choose(i, true);
      });
      addTip(group, name, [
        [money(period.revenue, currency), "revenue", REVENUE],
        [money(period.spent, currency), "spent on goods", SPENT]
      ]);
      return group;
    });
    return draw(
      "svg",
      {
        class: "money-chart",
        viewBox: `0 0 ${width} ${height}`,
        width,
        height,
        role: "group",
        "aria-label": "Revenue and money spent on goods"
      },
      axis.flat(),
      marks
    );
  }
  function moneyTable(periods, kind, currency) {
    return table(
      "Revenue and money spent on goods",
      [
        [kind === "month" ? "Month" : "Quarter", ""],
        ["Revenue", "number"],
        ["Spent on goods", "number"],
        ["Difference", "number"]
      ],
      [...periods].reverse().map((p) => [
        periodName(p, kind) + (p.partial ? `, to ${plainDate(p.to)}` : ""),
        money(p.revenue, currency),
        money(p.spent, currency),
        money(p.revenue - p.spent, currency)
      ])
    );
  }
  var hourName = (hour) => `${hour}:00`;
  function busyHours({ hours, rows }) {
    const top = Math.max(...rows.flat());
    const grid = make(
      "table",
      { class: "heat" },
      make("caption", { class: "unseen" }, "Receipts in an average hour"),
      make(
        "thead",
        null,
        make(
          "tr",
          null,
          make("td"),
          hours.map((hour) => make("th", { scope: "col" }, make("span", null, String(hour))))
        )
      ),
      make(
        "tbody",
        null,
        rows.map(
          (row, day2) => make(
            "tr",
            null,
            make("th", { scope: "row" }, DAYS[day2].slice(0, 3)),
            row.map((value, i) => {
              const cell = make(
                "td",
                { style: `--share:${(value / top).toFixed(3)}` },
                make("span", { class: "unseen" }, value.toFixed(1))
              );
              addTip(cell, `${DAYS[day2]}, ${hourName(hours[i])} to ${hourName(hours[i] + 1)}`, [
                [value.toFixed(1), "receipts on average"]
              ]);
              return cell;
            })
          )
        )
      )
    );
    const [day, at] = rows.flatMap((row, d) => row.map((value, i) => [d, i, value])).sort((a, b) => b[2] - a[2])[0];
    const quiet = rows.map((row, d) => [d, row.reduce((a, b) => a + b, 0)]).filter(([, total]) => total > 0).sort((a, b) => a[1] - b[1])[0][0];
    return { grid, words: `Busiest on ${DAYS[day]} at ${hourName(hours[at])}, quietest on ${DAYS[quiet]}.` };
  }

  // src/shelf.js
  var FULL = 14;
  var LINE = {
    fill: "none",
    stroke: "#3b332b",
    "stroke-width": 1.3,
    "stroke-linejoin": "round",
    "stroke-linecap": "round"
  };
  var SHAPES = {
    bottle: {
      body: "M36 14h18v16c0 8 12 12 12 26v46a6 6 0 0 1-6 6H30a6 6 0 0 1-6-6V56c0-14 12-18 12-26z",
      top: 40,
      extra: ["M34 6h22v8H34z", "M31 66v28"]
    },
    jar: {
      body: "M22 30h46c6 4 8 9 8 15v55a8 8 0 0 1-8 8H22a8 8 0 0 1-8-8V45c0-6 2-11 8-15z",
      top: 40,
      extra: ["M20 18h50v12H20z", "M23 52v36", "M27 18v12M36 18v12M45 18v12M54 18v12M63 18v12"]
    },
    vase: {
      body: "M30 48h30l6 50a9 9 0 0 1-9 10H33a9 9 0 0 1-9-10z",
      top: 52,
      extra: ["M45 48V22", "M38 48 30 28", "M52 48l8-20", "M34 66l-2 26"]
    },
    box: {
      body: "M13 40h64v68H13z",
      top: 40,
      extra: ["M13 40 21 30h48l8 10", "M13 58h64M13 76h64M13 92h64", "M37 45h16"]
    }
  };
  var FLOWERS = [
    [45, 17],
    [28, 23],
    [62, 23]
  ];
  var shapeOf = (unit) => {
    if (["l", "ml", "bottle"].includes(unit)) return "bottle";
    if (["kg", "g", "tin", "jar"].includes(unit)) return "jar";
    return ["stem", "pot"].includes(unit) ? "vase" : "box";
  };
  function state(item, today2) {
    const wasted = item.soon.find((lot) => lot.tooMuch * lot.cost > 0.5 || lot.past);
    if (item.onHand <= 0) return ["out", "Sold out"];
    const days = item.daysLeft < 1 ? "Less than a day" : item.daysLeft < 2 ? "1 day" : item.daysLeft > 90 ? "Hardly sells" : `${Math.floor(item.daysLeft)} days`;
    if (item.order?.late) return ["out", days];
    if (wasted)
      return ["soon", wasted.bestBefore <= today2 ? "Check today" : `Sell by ${dayMonth(wasted.bestBefore)}`];
    return [item.order ? "soon" : "fine", days];
  }
  var count = 0;
  function vessel(item, today2) {
    const kind = shapeOf(item.unit);
    const { body, top, extra } = SHAPES[kind];
    const [mood, words] = state(item, today2);
    const share = item.onHand > 0 ? Math.max(0.06, Math.min(1, item.daysLeft / FULL)) : 0;
    const height = (108 - top) * share;
    const clip = `vessel-${count++}`;
    return make(
      "li",
      { class: `vessel ${mood}` },
      draw(
        "svg",
        { viewBox: "0 0 90 112", "aria-hidden": "true" },
        draw("clipPath", { id: clip }, draw("path", { d: body })),
        draw("path", { d: body, fill: "#fff" }),
        draw(
          "g",
          { "clip-path": `url(#${clip})` },
          draw("rect", { class: "level", x: 0, y: 108 - height, width: 90, height })
        ),
        draw("path", { d: body, ...LINE }),
        extra.map((d) => draw("path", { d, ...LINE })),
        kind === "vase" && FLOWERS.map(([x, y]) => [
          ...[0, 72, 144, 216, 288].map(
            (turn) => draw("ellipse", {
              cx: x,
              cy: y - 5,
              rx: 3.4,
              ry: 5,
              class: "petal",
              transform: `rotate(${turn} ${x} ${y})`
            })
          ),
          draw("circle", { cx: x, cy: y, r: 2.4, fill: "#e9c46a", stroke: "#3b332b", "stroke-width": 1 })
        ]).flat()
      ),
      make("strong", null, item.name),
      make("span", null, words)
    );
  }
  var worry = (item) => {
    if (item.soon.some((lot) => lot.past)) return -3;
    if (item.order?.late) return -2 + Math.min(item.daysLeft, 90) / 100;
    if (item.soon.some((lot) => lot.tooMuch * lot.cost > 0.5)) return -1;
    if (item.order) return 0;
    return item.onHand > 0 ? Math.min(item.daysLeft, 9999) : 99999;
  };
  var byWorry = (a, b) => worry(a) - worry(b);
  function shelf(stock, today2) {
    const goods = stock.filter((item) => item.onHand > 0 || item.order).sort(byWorry).slice(0, 8);
    return make(
      "ul",
      { class: "shelf", "aria-label": "Goods to watch, and how long they last" },
      goods.map((item) => vessel(item, today2))
    );
  }

  // src/todo.js
  var andMore = (list) => list.length > 1 ? ` and ${list.length - 1} more` : "";
  var here = (goods) => {
    if (goods.good > 0) return `${amount(goods.good, goods.unit)} here now`;
    return goods.onHand > 0 ? "none here keeps until then" : "none here now";
  };
  function todoList({ stock, event, settings }) {
    const { today: today2, currency } = settings;
    const list = [];
    const past = stock.flatMap((item) => item.soon.filter((lot) => lot.past).map((lot) => ({ item, lot })));
    if (past.length) {
      const { item, lot } = past[0];
      list.push({
        level: "now",
        place: "stock",
        title: `Check ${item.name}${andMore(past)}`,
        note: `${amount(lot.amount, item.unit)} went past its date on ${dayMonth(lot.bestBefore)}`
      });
    }
    const late = stock.filter((item) => item.order?.late).sort((a, b) => a.daysLeft - a.lead - (b.daysLeft - b.lead));
    if (late.length) {
      const [item] = late;
      const left = item.onHand <= 0 ? "Sold out" : item.daysLeft < 1 ? "Less than a day left" : `Left for ${Math.floor(item.daysLeft)} day${item.daysLeft < 2 ? "" : "s"}`;
      list.push({
        level: "now",
        place: "stock",
        title: `Order ${item.name}${andMore(late)}`,
        note: `${left}, and a delivery takes ${item.lead} day${item.lead === 1 ? "" : "s"}`
      });
    }
    const soon = stock.flatMap(
      (item) => item.soon.filter((lot) => !lot.past && lot.tooMuch * lot.cost > 0.5).map((lot) => ({ item, lot }))
    ).sort((a, b) => b.lot.tooMuch * b.lot.cost - a.lot.tooMuch * a.lot.cost);
    if (soon.length) {
      const { item, lot } = soon[0];
      const when = lot.bestBefore === today2 ? "today" : `by ${shortDate(lot.bestBefore)}`;
      list.push({
        level: "soon",
        place: "stock",
        title: `Sell ${item.name} ${when}${andMore(soon)}`,
        note: `About ${amount(lot.tooMuch, item.unit)} would be left over, worth ${money(lot.tooMuch * lot.cost, currency)}`
      });
    }
    if (event?.short.length) {
      const worst = [...event.short].sort((a, b) => b.short * b.cost - a.short * a.cost)[0];
      const away = event.date - today2;
      list.push({
        level: "soon",
        place: "event",
        title: `Buy for ${event.name}, ${away ? `${away} day${away === 1 ? "" : "s"} away` : "today"}`,
        note: `${worst.name}: ${amount(worst.lastYear, worst.unit)} used last year, ${here(worst)}`
      });
    }
    const rises = stock.filter((item) => item.rise).sort((a, b) => b.rise.share - a.rise.share);
    if (rises.length) {
      const [item] = rises;
      list.push({
        level: "look",
        place: "rises",
        title: `Look at the price of ${item.name}${andMore(rises)}`,
        note: `${item.supplier || "The supplier"} asks ${percent(item.rise.share)} more than two months ago`
      });
    }
    const slow = stock.filter((item) => item.slow).sort((a, b) => b.value - a.value);
    if (slow.length) {
      const total = slow.reduce((all, item) => all + item.value, 0);
      list.push({
        level: "look",
        place: "slow",
        title: `Decide on ${slow[0].name}${andMore(slow)}`,
        note: `${money(total, currency)} of goods that hardly sell`
      });
    }
    return list.slice(0, 5);
  }

  // src/dashboard.js
  var LEVELS = { now: "Now", soon: "Soon", look: "Check" };
  var stopWatching = () => {
  };
  var panel = (id, title, line, ...children) => make(
    "section",
    { id, class: "part", "aria-labelledby": `${id}-title` },
    make("header", null, make("h2", { id: `${id}-title` }, title), line && make("p", null, line)),
    make("div", { class: "panel" }, children)
  );
  var card = (id, title, line, ...children) => make(
    "article",
    { id, class: "card" },
    make("h3", null, title),
    line && make("p", { class: "soft" }, line),
    children
  );
  function today(shop) {
    const list = todoList(shop);
    const items = list.map(
      ({ level, place, title, note }) => make(
        "li",
        { class: level },
        make("span", { class: "level" }, LEVELS[level]),
        make("a", { href: `#${place}` }, title),
        make("span", { class: "note" }, note)
      )
    );
    return make(
      "section",
      { class: "part today", "aria-labelledby": "today-title" },
      make(
        "div",
        { class: "panel" },
        make(
          "div",
          { class: "todo" },
          make("h2", { id: "today-title" }, "To do today"),
          list.length ? make("ol", null, items) : make("p", null, "Nothing urgent. Enjoy the day.")
        ),
        make("div", { class: "watch" }, shelf(shop.stock, shop.settings.today))
      )
    );
  }
  var change = (now, before) => before > 0 ? now / before - 1 : null;
  function tile(title, value, detail, moved, goodUp = true) {
    const arrow = moved === null || moved === void 0 || Math.abs(moved) < 5e-3 ? null : make(
      "span",
      { class: moved > 0 === goodUp ? "good" : "bad" },
      `${moved > 0 ? "▲" : "▼"} ${percent(Math.abs(moved))}`
    );
    return make(
      "div",
      { class: "tile" },
      make("dt", null, title),
      make("dd", null, make("b", null, value), make("span", null, arrow, arrow && detail ? " " : null, detail))
    );
  }
  function tiles(shop, period) {
    const { currency } = shop.settings;
    const before = shop.compare(period);
    const than = before && `vs ${before.kind === "last year" ? "a year ago" : `${dayMonth(before.from)} to ${dayMonth(before.to)}`}`;
    const margin = (p) => p.revenue > 0 ? 1 - p.cost / p.revenue : 0;
    const moved = (field) => before && change(period[field], before[field]);
    const each = (p) => p.receipts ? (p.revenue + p.refunded) / p.receipts : 0;
    return make(
      "dl",
      { class: "tiles" },
      tile("Revenue", money(period.revenue, currency), than, moved("revenue")),
      tile(
        "Spent on goods",
        money(period.spent, currency),
        period.revenue > 0 && `${percent(period.spent / period.revenue)} of revenue`
      ),
      tile(
        "Kept after goods",
        percent(margin(period)),
        before?.revenue > 0 && `was ${percent(margin(before))}`
      ),
      tile(
        "Average receipt",
        money(each(period), currency, true),
        `${period.receipts.toLocaleString("en-GB")} receipts`
      ),
      period.wasted > 0 && tile("Thrown away", money(period.wasted, currency), than, moved("wasted"), false),
      period.refunded > 0 && tile(
        "Refunded",
        money(period.refunded, currency),
        `${percent(period.refunded / (period.revenue + period.refunded))} of sales`
      )
    );
  }
  function sells(shop, period) {
    const { currency } = shop.settings;
    const goods = shop.products(period);
    const top = Math.max(...goods.map((g) => g.revenue), 1);
    const returns = goods.some((g) => g.returned);
    const columns = [
      ["Product", ""],
      ["Revenue", "bar"],
      ["Sold", "number"],
      ["Kept", "number"],
      ...returns ? [["Returned", "number"]] : []
    ];
    return card(
      "sells",
      "What sells",
      null,
      shortTable(
        "What sells",
        columns,
        goods.map((g) => [
          g.name,
          make(
            "span",
            { class: "bar" },
            make(
              "span",
              null,
              make("i", { style: `width:${Math.max(0, g.revenue / top * 100).toFixed(1)}%` })
            ),
            make("b", null, money(g.revenue, currency))
          ),
          g.sold.toLocaleString("en-GB"),
          g.margin === null ? "–" : percent(g.margin),
          ...returns ? [g.sold && g.returned ? percent(g.returned / g.sold) : "–"] : []
        ]),
        8
      )
    );
  }
  function busy(shop, period) {
    const found = shop.hours(period);
    if (!found) return null;
    const { grid, words } = busyHours(found);
    return card("busy", "When people come", words, grid);
  }
  function losses(shop, period) {
    const list = shop.losses(period);
    if (!list.length) return null;
    const { currency } = shop.settings;
    return card(
      "losses",
      "Thrown away",
      null,
      shortTable(
        "Thrown away",
        [
          ["Item", ""],
          ["Mostly", ""],
          ["Amount", "number"],
          ["Cost", "number"]
        ],
        list.map((l) => [l.name, l.reasons[0][0], amount(l.amount, l.unit), money(l.cost, currency)]),
        5
      )
    );
  }
  function moneyPart(shop) {
    const { currency } = shop.settings;
    let kind = "month";
    let list = shop.periods(kind);
    let chosen = list.length - 1;
    const title = make("h3", { "aria-live": "polite" });
    const [numbers, chart, details, follow] = ["", "chart", "", "cards"].map(
      (name) => make("div", { class: name || null })
    );
    const drawChart = (focus) => {
      const width = Math.max(260, Math.floor(chart.clientWidth) || 900);
      chart.replaceChildren(moneyChart(list, kind, chosen, currency, width, choose));
      if (focus) chart.querySelector(".chosen").focus();
    };
    const show2 = () => {
      const period = list[chosen];
      title.textContent = periodName(period, kind) + (period.partial ? `, up to ${dayMonth(period.to)}` : "");
      numbers.replaceChildren(tiles(shop, period));
      follow.replaceChildren(
        ...[sells(shop, period), busy(shop, period), losses(shop, period)].filter(Boolean)
      );
    };
    function choose(index, focus) {
      chosen = index;
      show2();
      drawChart(focus);
    }
    const switches = [
      ["month", "Months"],
      ["quarter", "Quarters"]
    ].map(([value, words]) => {
      const input = make("input", { type: "radio", name: "period", value, checked: value === kind });
      input.addEventListener("change", () => {
        kind = value;
        list = shop.periods(kind);
        details.replaceChildren(moneyTable(list, kind, currency));
        choose(list.length - 1);
      });
      return make("label", null, input, make("span", null, words));
    });
    details.append(moneyTable(list, kind, currency));
    show2();
    const part = panel(
      "money",
      "Money",
      null,
      make(
        "div",
        { class: "row" },
        title,
        make("fieldset", { class: "switch" }, make("legend", { class: "unseen" }, "Show by"), switches)
      ),
      numbers,
      make(
        "p",
        { class: "legend" },
        make("span", null, make("i", { style: `background:${REVENUE}` }), "Revenue"),
        make("span", null, make("i", { style: `background:${SPENT}` }), "Spent on goods"),
        make("em", null, "Choose a column to see that time.")
      ),
      chart,
      make("details", null, make("summary", null, "Show the numbers"), details)
    );
    const watcher = new ResizeObserver(() => drawChart());
    watcher.observe(chart);
    stopWatching = () => watcher.disconnect();
    return [part, make("div", { class: "part follow" }, follow)];
  }
  var lasts = (item) => {
    if (item.onHand < 0) return "Count it";
    if (item.onHand === 0) return item.order ? "Sold out" : "Not needed now";
    if (item.daysLeft > 180) return "Hardly sells";
    return item.daysLeft < 1 ? "Less than a day" : `${Math.floor(item.daysLeft)} day${item.daysLeft < 2 ? "" : "s"}`;
  };
  function stockPart(shop) {
    const { currency, today: now } = shop.settings;
    const total = shop.stock.reduce((all, item) => all + item.value, 0);
    const dated = shop.stock.some((item) => item.lots.some((lot) => lot.bestBefore));
    const list = [...shop.stock].sort(byWorry);
    const rows = list.map((item) => {
      const first2 = item.lots.filter((lot) => lot.bestBefore).sort((a, b) => a.bestBefore - b.bestBefore)[0];
      const near = first2 && item.soon.length > 0;
      const date = first2 && make(
        "span",
        { class: near ? "mark soon" : null },
        first2.bestBefore === now ? "Today" : shortDate(first2.bestBefore),
        near ? ` (${amount(first2.amount, item.unit)})` : ""
      );
      return [
        item.name,
        make("span", { class: item.order?.late ? "mark now" : null }, lasts(item)),
        item.order ? make(
          "span",
          { class: `mark ${item.order.late ? "now" : "soon"}` },
          amount(Math.max(item.order.amount, 1), item.unit)
        ) : "–",
        amount(Math.max(0, item.onHand), item.unit),
        ...dated ? [date ?? "–"] : [],
        money(item.value, currency)
      ];
    });
    return panel(
      "stock",
      "Stock on hand",
      `${money(total, currency)} of goods on ${dayMonth(now)}`,
      shortTable(
        "Stock on hand",
        [
          ["Item", ""],
          ["Lasts", ""],
          ["Order about", ""],
          ["In stock", "number"],
          ...dated ? [["Best before", ""]] : [],
          ["Value", "number"]
        ],
        rows,
        12
      ),
      sizes(shop)
    );
  }
  function sizes(shop) {
    const groups = /* @__PURE__ */ new Map();
    for (const item of shop.stock) {
      const found = item.name.match(/^(.+), ([^,]+)$/);
      if (!found) continue;
      if (!groups.has(found[1])) groups.set(found[1], []);
      groups.get(found[1]).push([found[2], item]);
    }
    const several = [...groups].filter(([, list]) => list.length > 2);
    if (several.length < 2) return null;
    return make(
      "div",
      { class: "sizes" },
      make("h3", null, "Sizes on the rail"),
      make(
        "ul",
        null,
        several.map(
          ([name, list]) => make(
            "li",
            null,
            make("span", null, name),
            make(
              "ul",
              null,
              list.map(
                ([size, item]) => make(
                  "li",
                  { class: item.onHand <= 0 ? "none" : item.order ? "few" : null },
                  size,
                  make("b", null, item.onHand <= 0 ? "none" : String(item.onHand))
                )
              )
            )
          )
        )
      )
    );
  }
  function eventPart({ event }) {
    if (!event) return null;
    const rows = event.goods.sort((a, b) => b.short - a.short || b.lastYear - a.lastYear).map((g) => [
      g.name,
      g.short <= 0.5 ? "Enough" : g.lead <= event.date - event.today ? make("span", { class: "mark soon" }, `Buy ${amount(g.short, g.unit)}`) : "Too late to order",
      amount(g.lastYear, g.unit),
      amount(g.good, g.unit)
    ]);
    return card(
      "event",
      `${event.name}, ${shortDate(event.date)}`,
      `What went in the last ${event.days} days a year ago, and what is here that keeps until then.`,
      shortTable(
        event.name,
        [
          ["Item", ""],
          ["To do", ""],
          ["Last year", "number"],
          ["Here now", "number"]
        ],
        rows,
        6
      )
    );
  }
  function risesPart({ stock, settings }) {
    const list = stock.filter((item) => item.rise).sort((a, b) => b.rise.share - a.rise.share);
    if (!list.length) return null;
    return card(
      "rises",
      "Prices going up",
      "Compared with two months ago.",
      shortTable(
        "Prices going up",
        [
          ["Item", ""],
          ["Was", "number"],
          ["Now", "number"],
          ["", "number"]
        ],
        list.map((i) => [
          i.name,
          money(i.rise.was, settings.currency, true),
          money(i.rise.now, settings.currency, true),
          `+${percent(i.rise.share)}`
        ]),
        5
      )
    );
  }
  function slowPart({ stock, settings }) {
    const list = stock.filter((item) => item.slow).sort((a, b) => b.value - a.value);
    if (!list.length) return null;
    return card(
      "slow",
      "Slow stock",
      "Money that sits on the shelf.",
      shortTable(
        "Slow stock",
        [
          ["Item", ""],
          ["In stock", "number"],
          ["Last sold", "number"],
          ["Value", "number"]
        ],
        list.map((i) => [
          i.name,
          amount(i.onHand, i.unit),
          i.quiet < 2 ? "Just now" : `${i.quiet} days ago`,
          money(i.value, settings.currency)
        ]),
        5
      )
    );
  }
  function checks(shop, changes, questions) {
    const { odd, rowsRead } = shop;
    const parts2 = [];
    if (odd.length) {
      parts2.push(
        make(
          "details",
          { open: odd.length < 6 },
          make("summary", null, `${odd.length} rows to check`),
          shortTable(
            "Rows to check",
            [
              ["Sheet", ""],
              ["Row", "number"],
              ["What looks odd", ""]
            ],
            odd.map((o) => [o.sheet, o.row ?? "–", o.why]),
            10
          )
        )
      );
    }
    if (questions.length) {
      parts2.push(
        make(
          "details",
          null,
          make("summary", null, `${questions.length} question${questions.length > 1 ? "s" : ""} for the owner`),
          table(
            "Questions for the owner",
            [
              ["Sheet", ""],
              ["Question", ""],
              ["Used until answered", ""]
            ],
            questions
          )
        )
      );
    }
    if (changes.length) {
      const total = changes.reduce((all, row) => all + Number(row[2] || 0), 0);
      parts2.push(
        make(
          "details",
          null,
          make("summary", null, `${total.toLocaleString("en-GB")} repairs made while cleaning this file`),
          table(
            "Repairs",
            [
              ["Sheet", ""],
              ["What was repaired", ""],
              ["Times", "number"],
              ["Before", ""],
              ["After", ""]
            ],
            changes.map(
              (row) => [row[0], row[1], Number(row[2]).toLocaleString("en-GB"), row[3], row[4]].map(String)
            )
          )
        )
      );
    }
    return panel(
      "file",
      "About this file",
      `${rowsRead.toLocaleString("en-GB")} rows read${odd.length ? "" : ", nothing looks odd"}.`,
      parts2
    );
  }
  function showShop(shop, { changes = [], questions = [] } = {}) {
    stopWatching();
    const { name, today: now } = shop.settings;
    byId("shop-name").textContent = name;
    byId("shop-date").textContent = longDate(now);
    document.title = `${name}: shop dashboard`;
    if (shop.event) shop.event.today = now;
    const cards = [eventPart(shop), risesPart(shop), slowPart(shop)].filter(Boolean);
    const [moneyBlock, follow] = moneyPart(shop);
    byId("dashboard").replaceChildren(
      ...[
        shop.old > 45 && make("p", { class: "aside" }, `These numbers stop on ${plainDate(now)}.`),
        today(shop),
        moneyBlock,
        follow,
        stockPart(shop),
        cards.length && make("div", { class: "part" }, make("div", { class: "cards" }, cards)),
        checks(shop, changes, questions)
      ].filter(Boolean)
    );
  }

  // src/numbers.js
  var RECENT = 28;
  var LOOK_BACK = 90;
  var ORDER_FOR = 14;
  var sum = (list, value) => list.reduce((total, entry) => total + value(entry), 0);
  var key = (text2) => text2.toLowerCase();
  var fullName = (product, option) => option ? `${product}, ${option}` : product;
  function middle(values) {
    const sorted = [...values].sort((a, b) => a - b);
    return sorted.length ? sorted[Math.floor(sorted.length / 2)] : null;
  }
  function makeRecipes(shop) {
    const recipes = /* @__PURE__ */ new Map();
    for (const line of shop.recipes) {
      const name = key(fullName(line.product, line.option));
      if (!recipes.has(name)) recipes.set(name, []);
      recipes.get(name).push({ item: key(line.item), amount: line["amount for one"] });
    }
    return (product, option) => {
      const name = key(fullName(product, option));
      return recipes.get(name) ?? recipes.get(key(product)) ?? [{ item: name, amount: 1 }];
    };
  }
  function collectItems(shop) {
    const items = /* @__PURE__ */ new Map();
    const add = (name) => {
      if (!items.has(key(name))) {
        items.set(key(name), {
          name,
          unit: "",
          supplier: "",
          lead: 1,
          bought: [],
          used: /* @__PURE__ */ new Map(),
          wasted: [],
          counts: []
        });
      }
      return items.get(key(name));
    };
    for (const row of shop.items) {
      Object.assign(add(row.item), {
        unit: row.unit,
        supplier: row.supplier,
        lead: row["days to deliver"] ?? 1
      });
    }
    for (const row of shop.purchases) add(row.item).bought.push(row);
    for (const item of items.values()) item.bought.sort((a, b) => a.date - b.date);
    for (const row of shop.waste) add(row.item).wasted.push(row);
    for (const row of shop.counts) add(row.item).counts.push(row);
    return items;
  }
  function costOn(item, day) {
    let cost = item.bought[0] ? item.bought[0].cost / item.bought[0].amount : 0;
    for (const row of item.bought) {
      if (row.date > day) break;
      if (row.amount) cost = row.cost / row.amount;
    }
    return cost;
  }
  function followStock(item, first2, today2) {
    const change2 = /* @__PURE__ */ new Map();
    const add = (day, amount2) => change2.set(day, (change2.get(day) ?? 0) + amount2);
    for (const row of item.bought) add(row.date, row.amount);
    for (const row of item.wasted) add(row.date, -row.amount);
    for (const [day, amount2] of item.used) add(day, -amount2);
    const counted = new Map(item.counts.map((row) => [row.date, row.counted]));
    const levels = /* @__PURE__ */ new Map();
    let level = 0;
    for (let day = first2; day <= today2; day++) {
      level = counted.get(day) ?? level + (change2.get(day) ?? 0);
      levels.set(day, level);
    }
    return levels;
  }
  function remainingLots(item, onHand, today2) {
    const lots = [];
    let left = onHand;
    for (const row of [...item.bought].reverse()) {
      if (left <= 1e-6) break;
      if (row.date > today2) continue;
      const amount2 = Math.min(left, row.amount);
      lots.unshift({ amount: amount2, bought: row.date, bestBefore: row["best before"], cost: row.cost / row.amount });
      left -= amount2;
    }
    return lots;
  }
  var usedBetween = (item, from, to) => {
    let total = 0;
    for (let day = from; day <= to; day++) total += item.used.get(day) ?? 0;
    return total;
  };
  function usualUse(item, levels, first2, today2) {
    let days = 0;
    let used = 0;
    const from = Math.max(first2, today2 - LOOK_BACK);
    for (let day = today2; day >= from && days < RECENT; day--) {
      const amount2 = item.used.get(day) ?? 0;
      if (amount2 <= 0 && (levels.get(day - 1) ?? 0) <= 1e-6) continue;
      days++;
      used += amount2;
    }
    return days ? Math.max(0, used / days) : 0;
  }
  function seasonLimit(item, first2, today2) {
    const start = yearBefore(today2);
    return first2 <= start ? usedBetween(item, start, start + RECENT - 1) / RECENT : Infinity;
  }
  var usedInWeeks = (use) => use * RECENT > 1.5;
  function describeItem(item, first2, settings) {
    const { today: today2, warnDays, slowDays } = settings;
    const levels = followStock(item, first2, today2);
    const exact = levels.get(today2) ?? 0;
    const onHand = Math.abs(exact) < 1e-6 ? 0 : exact;
    const lots = remainingLots(item, onHand, today2);
    const cost = costOn(item, today2);
    const usual = usualUse(item, levels, first2, today2);
    const use = onHand <= 0 ? Math.max(0, Math.min(usual, seasonLimit(item, first2, today2))) : usual;
    const daysLeft = onHand <= 0 ? 0 : use > 0 ? onHand / use : Infinity;
    const keeps = middle(
      item.bought.filter((row) => row["best before"]).map((row) => row["best before"] - row.date)
    );
    let spoken = 0;
    const dated = lots.filter((lot) => lot.bestBefore).sort((a, b) => a.bestBefore - b.bestBefore).map((lot) => {
      const past = lot.bestBefore < today2;
      const canUse = past ? 0 : Math.max(0, use * (lot.bestBefore - today2 + 1) - spoken);
      spoken += past ? 0 : Math.min(lot.amount, canUse);
      return { ...lot, past, tooMuch: Math.max(0, lot.amount - canUse) };
    });
    const orderDays = Math.min(ORDER_FOR + item.lead, keeps ?? Infinity);
    const needsOrder = usedInWeeks(use) && daysLeft < item.lead + 2;
    const lastUsed = Math.max(
      -Infinity,
      ...[...item.used].filter(([day, amount2]) => amount2 > 0 && day <= today2).map(([day]) => day)
    );
    const firstBought = item.bought[0]?.date ?? today2;
    const quiet = today2 - Math.max(lastUsed, firstBought);
    return {
      name: item.name,
      unit: item.unit,
      supplier: item.supplier,
      lead: item.lead,
      onHand,
      use,
      daysLeft,
      cost,
      value: Math.max(0, onHand) * cost,
      lots,
      soon: dated.filter((lot) => lot.bestBefore - today2 <= warnDays),
      order: needsOrder ? { amount: Math.max(0, use * orderDays - onHand), late: daysLeft < item.lead } : null,
      slow: onHand > 0 && today2 - firstBought > slowDays && (quiet > slowDays || onHand / Math.max(use, 1e-9) > 180),
      quiet,
      rise: priceRise(item, today2, settings.priceRise),
      minus: onHand < 0,
      levels
    };
  }
  function priceRise(item, today2, limit) {
    const latest2 = item.bought.filter((row) => row.date <= today2 && row.amount).at(-1);
    if (!latest2 || today2 - latest2.date > 60) return null;
    const before = item.bought.filter((row) => row.date <= today2 - 60 && row.amount).at(-1);
    if (!before) return null;
    const [now, was] = [latest2.cost / latest2.amount, before.cost / before.amount];
    return was > 0 && now / was - 1 >= limit ? { now, was, share: now / was - 1 } : null;
  }
  function nextEvent(shop, stock, items, first2, today2) {
    const coming = shop.events.filter((e) => e.date >= today2 && e.date - today2 <= 30).sort((a, b) => a.date - b.date)[0];
    if (!coming) return null;
    const last = shop.events.find(
      (e) => key(e.event) === key(coming.event) && coming.date - e.date > 300 && coming.date - e.date < 430
    );
    if (!last || last.date - 7 < first2) return null;
    const days = Math.min(coming.date - today2 + 1, 7);
    const goods = stock.map((entry) => {
      const lastYear = usedBetween(items.get(key(entry.name)), last.date - days + 1, last.date);
      const good = sum(
        entry.lots.filter((lot) => !lot.bestBefore || lot.bestBefore >= coming.date),
        (lot) => lot.amount
      );
      return {
        name: entry.name,
        unit: entry.unit,
        lastYear,
        good,
        onHand: entry.onHand,
        short: Math.max(0, lastYear - good),
        lead: entry.lead,
        cost: entry.cost
      };
    }).filter((entry) => entry.lastYear > 0);
    return {
      name: coming.event,
      date: coming.date,
      days,
      goods,
      short: goods.filter((entry) => entry.short > 0.5 && entry.lead <= coming.date - today2)
    };
  }
  function oddRows(shop, stock, items, today2) {
    const odd = [];
    const listed = new Map(shop.products.map((p) => [key(fullName(p.product, p.option)), p]));
    const costs = new Map(
      [...items].map(([name, item]) => [
        name,
        middle(item.bought.filter((r) => r.amount).map((r) => r.cost / r.amount))
      ])
    );
    const seen = /* @__PURE__ */ new Set();
    for (const row of shop.sales) {
      const name = fullName(row.product, row.option);
      const product = listed.get(key(name));
      const add = (why) => odd.push({ sheet: "Sales", row: row.row, why: `${name}: ${why}` });
      if (row.date > today2) add("the date is in the future");
      if (listed.size && !product) add("not in the sheet Products");
      else if (product?.price && Math.abs(row.price / product.price - 1) > 0.5)
        add("the price is far from the usual one");
      if (row.receipt) {
        const twice = [row.date, row.receipt, name, row.quantity].join("|");
        if (seen.has(twice)) add("may be entered twice");
        seen.add(twice);
      }
    }
    for (const row of shop.purchases) {
      const times = row.cost / row.amount / costs.get(key(row.item));
      if (row.date > today2)
        odd.push({ sheet: "Purchases", row: row.row, why: `${row.item}: the date is in the future` });
      if (times > 3 || times < 1 / 3)
        odd.push({ sheet: "Purchases", row: row.row, why: `${row.item}: the cost is far from the usual one` });
    }
    for (const entry of stock) {
      if (entry.minus)
        odd.push({
          sheet: "Purchases",
          row: null,
          why: `${entry.name}: more was used than bought. Please count it`
        });
    }
    return [...shop.skipped, ...odd];
  }
  function analyse(shop) {
    const { settings } = shop;
    const { today: today2 } = settings;
    const past = (rows) => rows.filter((row) => row.date <= today2);
    const sales = past(shop.sales);
    const purchases = past(shop.purchases);
    const waste = past(shop.waste);
    const recipeOf = makeRecipes(shop);
    const items = collectItems(shop);
    const first2 = Math.min(...sales.map((r) => r.date), ...purchases.map((r) => r.date));
    const firstSale = Math.min(...sales.map((r) => r.date), today2);
    const costs = /* @__PURE__ */ new Map();
    const costAt = (name, day) => {
      const place = `${name}|${day}`;
      if (!costs.has(place)) costs.set(place, items.has(name) ? costOn(items.get(name), day) : 0);
      return costs.get(place);
    };
    const lines = sales.map((row) => {
      let cost = 0;
      let known = true;
      for (const part of recipeOf(row.product, row.option)) {
        const item = items.get(part.item);
        const amount2 = part.amount * row.quantity;
        if (!item?.bought.length) known = false;
        if (!item) continue;
        item.used.set(row.date, (item.used.get(row.date) ?? 0) + amount2);
        cost += amount2 * costAt(part.item, row.date);
      }
      return { ...row, total: row.quantity * row.price, cost, known };
    });
    const stock = [...items.values()].map((item) => describeItem(item, first2, settings));
    const wasteLines = waste.map((row) => ({ ...row, cost: row.amount * costAt(key(row.item), row.date) }));
    const groups = new Map(shop.products.map((p) => [key(p.product), p.group]));
    function between(from, to) {
      const inside = (row) => row.date >= from && row.date <= to;
      const sold = lines.filter(inside);
      const revenue = sum(sold, (row) => row.total);
      const cost = sum(sold, (row) => row.cost);
      const receipts = new Set(
        sold.filter((row) => row.quantity > 0).map((row) => `${row.date}|${row.receipt || row.row}`)
      ).size;
      return {
        from,
        to,
        revenue,
        cost,
        receipts,
        spent: sum(purchases.filter(inside), (row) => row.cost),
        wasted: sum(wasteLines.filter(inside), (row) => row.cost),
        refunded: sum(
          sold.filter((row) => row.quantity < 0),
          (row) => -row.total
        )
      };
    }
    function periods(kind) {
      const list = [];
      for (let day = first2; day <= today2; ) {
        const { from, to } = periodOf(day, kind);
        list.push({ ...between(from, Math.min(to, today2)), ends: to, partial: to > today2 });
        day = to + 1;
      }
      return list;
    }
    function compare(period) {
      const from = yearBefore(period.from);
      if (from >= firstSale) return { kind: "last year", ...between(from, yearBefore(period.to)) };
      const length = period.to - period.from + 1;
      const start = periodOf(period.from - 1, period.ends - period.from > 40 ? "quarter" : "month").from;
      if (start < firstSale) return null;
      return { kind: "before", ...between(start, Math.min(start + length - 1, period.from - 1)) };
    }
    function products({ from, to }) {
      const found = /* @__PURE__ */ new Map();
      for (const row of lines) {
        if (row.date < from || row.date > to) continue;
        const name = key(row.product);
        if (!found.has(name)) {
          found.set(name, {
            name: row.product,
            group: groups.get(name) ?? "",
            sold: 0,
            returned: 0,
            revenue: 0,
            cost: 0,
            known: true
          });
        }
        const entry = found.get(name);
        if (row.quantity > 0) entry.sold += row.quantity;
        else entry.returned -= row.quantity;
        entry.revenue += row.total;
        entry.cost += row.cost;
        entry.known &&= row.known;
      }
      return [...found.values()].map((entry) => ({
        ...entry,
        margin: entry.known && entry.revenue > 0 ? 1 - entry.cost / entry.revenue : null
      })).sort((a, b) => b.revenue - a.revenue);
    }
    function hours({ from, to }) {
      const days = Array(7).fill(0);
      for (let day = Math.max(from, firstSale); day <= to; day++) days[weekday(day)]++;
      const seen = /* @__PURE__ */ new Set();
      const grid = Array.from({ length: 7 }, () => Array(24).fill(0));
      for (const row of lines) {
        const receipt = `${row.date}|${row.receipt || row.row}`;
        if (row.date < from || row.date > to || row.time === null || row.quantity <= 0 || seen.has(receipt))
          continue;
        seen.add(receipt);
        grid[weekday(row.date)][row.time]++;
      }
      if (!seen.size) return null;
      const open2 = [...Array(24).keys()].filter((hour) => grid.some((row) => row[hour]));
      const list = [];
      for (let hour = open2[0]; hour <= open2.at(-1); hour++) list.push(hour);
      return {
        hours: list,
        rows: grid.map((row, i) => list.map((hour) => days[i] ? row[hour] / days[i] : 0))
      };
    }
    function losses2({ from, to }) {
      const found = /* @__PURE__ */ new Map();
      for (const row of wasteLines) {
        if (row.date < from || row.date > to) continue;
        if (!found.has(key(row.item)))
          found.set(key(row.item), { name: row.item, cost: 0, amount: 0, reasons: /* @__PURE__ */ new Map() });
        const entry = found.get(key(row.item));
        entry.cost += row.cost;
        entry.amount += row.amount;
        const reason = row.reason || "No reason given";
        entry.reasons.set(reason, (entry.reasons.get(reason) ?? 0) + row.cost);
      }
      return [...found.values()].map((entry) => ({
        ...entry,
        unit: items.get(key(entry.name)).unit,
        reasons: [...entry.reasons].sort((a, b) => b[1] - a[1])
      })).sort((a, b) => b.cost - a.cost);
    }
    return {
      settings,
      stock,
      periods,
      compare,
      products,
      hours,
      losses: losses2,
      between,
      event: nextEvent(shop, stock, items, first2, today2),
      odd: oddRows(shop, stock, items, today2),
      rowsRead: shop.sales.length + shop.purchases.length + shop.waste.length,
      old: realToday() - today2
    };
  }

  // src/read-shop.js
  var COLUMNS = {
    Sales: {
      date: "day!",
      time: "time",
      receipt: "text",
      product: "text!",
      option: "text",
      quantity: "number!",
      price: "number!"
    },
    Purchases: {
      date: "day!",
      item: "text!",
      amount: "number!",
      cost: "number!",
      supplier: "text",
      "best before": "day"
    },
    Products: { product: "text!", option: "text", group: "text", price: "number" },
    Items: { item: "text!", unit: "text", supplier: "text", "days to deliver": "number" },
    Recipes: { product: "text!", option: "text", item: "text!", "amount for one": "number!" },
    Waste: { date: "day!", item: "text!", amount: "number!", reason: "text" },
    "Stock counts": { date: "day!", item: "text!", counted: "number!" },
    Events: { date: "day!", event: "text!" }
  };
  var NEEDED = ["Sales", "Purchases"];
  var tidy = (value) => String(value ?? "").trim().replace(/\s+/g, " ");
  var same = (value) => tidy(value).toLowerCase();
  function readDay(value) {
    if (typeof value === "number") return value > 1 ? Math.floor(value) : null;
    const iso = tidy(value).match(/^(\d{4})-(\d\d)-(\d\d)/);
    return iso ? makeDay(+iso[1], +iso[2], +iso[3]) : null;
  }
  function readHour(value) {
    if (typeof value === "number") return Math.floor((value % 1 * 1440 + 0.5) / 60 % 24);
    const found = tidy(value).match(/^(\d{1,2})[:.]\d\d/);
    return found && +found[1] < 24 ? +found[1] : null;
  }
  var readers = {
    day: readDay,
    time: readHour,
    text: tidy,
    number: (value) => tidy(value) !== "" && Number.isFinite(Number(value)) ? Number(value) : null
  };
  function readSheet(name, rows, problems, skipped) {
    const columns = COLUMNS[name];
    const headAt = rows.findIndex((row) => row.some((cell) => tidy(cell) !== ""));
    const head = (rows[headAt] ?? []).map(same);
    const places = Object.keys(columns).map((column2) => [column2, columns[column2], head.indexOf(column2)]);
    const missing = places.filter(([, kind, place]) => kind.endsWith("!") && place < 0).map(([column2]) => column2);
    if (missing.length) {
      problems.push(
        `The sheet “${name}” needs a column named ${missing.map((m) => `“${m[0].toUpperCase()}${m.slice(1)}”`).join(" and ")}.`
      );
      return [];
    }
    const result = [];
    rows.slice(headAt + 1).forEach((cells, index) => {
      if (!cells.some((cell) => tidy(cell) !== "")) return;
      const row = { row: headAt + index + 2 };
      let complete = true;
      for (const [column2, kind, place] of places) {
        const value = place < 0 ? null : readers[kind.replace("!", "")](cells[place]);
        if (kind.endsWith("!") && (value === null || value === "")) complete = false;
        row[column2] = value;
      }
      if (complete) result.push(row);
      else skipped.push({ sheet: name, row: row.row, why: "something is empty or not a date or number" });
    });
    return result;
  }
  function readSettings(rows) {
    const found = new Map(rows.map((row) => [same(row[0]), row[1]]));
    const number = (name, usual) => {
      const value = found.get(name);
      return typeof value === "number" && value >= 0 ? value : usual;
    };
    return {
      name: tidy(found.get("shop")) || "Your shop",
      currency: tidy(found.get("currency")) || "$",
      today: readDay(found.get("today") ?? "") ?? realToday(),
      warnDays: number("warn before best-before date (days)", 5),
      slowDays: number("slow stock after (days)", 60),
      priceRise: number("price rise to mention (%)", 8) / 100
    };
  }
  function readShop({ sheets, dayShift = 0 }) {
    const byName = new Map([...sheets].map(([name, rows]) => [same(name), rows]));
    const problems = NEEDED.filter((name) => !byName.has(same(name))).map(
      (name) => `The file needs a sheet named “${name}”.`
    );
    const skipped = [];
    const read = (name) => {
      const rows = byName.has(same(name)) ? readSheet(name, byName.get(same(name)), problems, skipped) : [];
      if (dayShift) {
        for (const row of rows) for (const key2 of ["date", "best before"]) if (row[key2]) row[key2] += dayShift;
      }
      return rows;
    };
    const shop = {
      settings: readSettings(byName.get("settings") ?? []),
      sales: read("Sales"),
      purchases: read("Purchases"),
      products: read("Products"),
      items: read("Items"),
      recipes: read("Recipes"),
      waste: read("Waste"),
      counts: read("Stock counts"),
      events: read("Events"),
      skipped
    };
    if (!problems.length && !shop.sales.length)
      problems.push("The sheet “Sales” has no rows that can be read.");
    if (problems.length) throw Object.assign(new Error(problems.join(" ")), { problems });
    return shop;
  }

  // src/xlsx.js
  var text = (bytes) => new TextDecoder().decode(bytes);
  async function inflate(bytes) {
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }
  function unzip(buffer) {
    const view = new DataView(buffer);
    const bytes = new Uint8Array(buffer);
    let end = bytes.length - 22;
    while (end >= 0 && view.getUint32(end, true) !== 101010256) end--;
    if (end < 0) throw new Error("This is not an Excel .xlsx file.");
    const files = /* @__PURE__ */ new Map();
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
  var SIGNS = { lt: "<", gt: ">", amp: "&", quot: '"', apos: "'" };
  var plain = (xml) => xml.replace(
    /&(?:#x([0-9a-f]+)|#(\d+)|(\w+));/gi,
    (all, hex, number, name) => hex || number ? String.fromCodePoint(parseInt(hex || number, hex ? 16 : 10)) : SIGNS[name] ?? all
  );
  var attribute = (tag, name) => {
    const found = tag.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`));
    return found && plain(found[1]);
  };
  var allText = (xml) => [...xml.replace(/<rPh[\s\S]*?<\/rPh>/g, "").matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map((m) => plain(m[1])).join("");
  function columnOf(place) {
    let column2 = 0;
    for (const letter of place) {
      if (letter < "A") break;
      column2 = column2 * 26 + letter.charCodeAt(0) - 64;
    }
    return column2 - 1;
  }
  function readRows(xml, shared) {
    const rows = [];
    for (const [, inside] of xml.matchAll(/<row[\s>]([\s\S]*?)<\/row>/g)) {
      const row = [];
      for (const [, tag, body] of inside.matchAll(/<c\s([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
        if (!body) continue;
        const kind = attribute(tag, "t");
        const value = body.match(/<v[^>]*>([\s\S]*?)<\/v>/)?.[1];
        const place = columnOf(attribute(tag, "r") ?? "");
        const column2 = place < 0 ? row.length : place;
        if (kind === "inlineStr") row[column2] = allText(body);
        else if (value === void 0) continue;
        else if (kind === "s") row[column2] = shared[Number(value)];
        else if (kind === "str" || kind === "d") row[column2] = plain(value);
        else if (kind !== "e") row[column2] = Number(value);
      }
      rows.push(row);
    }
    return rows;
  }
  async function readWorkbook(buffer) {
    const files = unzip(buffer);
    const open2 = async (name) => files.has(name) ? files.get(name)() : "";
    const [book, links, strings] = await Promise.all(
      ["xl/workbook.xml", "xl/_rels/workbook.xml.rels", "xl/sharedStrings.xml"].map(open2)
    );
    if (!book) throw new Error("This is not an Excel .xlsx file.");
    const shared = [...strings.matchAll(/<si>([\s\S]*?)<\/si>|<si\/>/g)].map((m) => allText(m[1] ?? ""));
    const targets = new Map(
      [...links.matchAll(/<Relationship\s([^>]*)>/g)].map((m) => [
        attribute(m[1], "Id"),
        attribute(m[1], "Target")
      ])
    );
    const old1904 = /date1904="(1|true)"/.test(book);
    const sheets = /* @__PURE__ */ new Map();
    await Promise.all(
      [...book.matchAll(/<sheet\s([^>]*)>/g)].map(async ([, tag]) => {
        const target = targets.get(attribute(tag, "r:id")) ?? "";
        const path = target.startsWith("/") ? target.slice(1) : `xl/${target}`;
        sheets.set(attribute(tag, "name"), readRows(await open2(path), shared));
      })
    );
    return { sheets, dayShift: old1904 ? 1462 : 0 };
  }

  // src/main.js
  var SAMPLES = [
    { key: "cafe", name: "Café" },
    { key: "flowers", name: "Flower shop" },
    { key: "clothes", name: "Clothes shop" }
  ];
  var latest = 0;
  function say(message, problems = []) {
    const box2 = byId("message");
    box2.hidden = !message;
    box2.replaceChildren(
      make("p", null, message ?? ""),
      problems.length ? make(
        "ul",
        null,
        problems.map((p) => make("li", null, p))
      ) : ""
    );
  }
  var rowsOf = (sheets, name) => (sheets.get(name) ?? []).slice(1).filter((row) => row.length).map((row) => Array.from({ length: 5 }, (_, i) => row[i] ?? ""));
  async function show(buffer) {
    const book = await readWorkbook(buffer);
    const shop = analyse(readShop(book));
    return () => showShop(shop, {
      changes: rowsOf(book.sheets, "Changes"),
      questions: rowsOf(book.sheets, "Questions").map(([sheet, , question, used]) => [sheet, question, used])
    });
  }
  async function open(getBuffer, failed) {
    const turn = ++latest;
    document.body.classList.add("loading");
    try {
      const draw2 = await show(await getBuffer());
      if (turn !== latest) return false;
      draw2();
      say(null);
      return true;
    } catch (error) {
      if (turn === latest) say(failed, error.problems ?? [error.message]);
      return false;
    } finally {
      if (turn === latest) document.body.classList.remove("loading");
    }
  }
  function loadSample(key2) {
    window.shopSamples ??= {};
    if (window.shopSamples[key2]) return window.shopSamples[key2];
    return new Promise((resolve, reject) => {
      const script = make("script", { src: `samples/${key2}.js` });
      script.onload = () => resolve(window.shopSamples[key2]);
      script.onerror = () => {
        script.remove();
        reject(new Error("The sample did not load. Please try again."));
      };
      document.head.append(script);
    });
  }
  async function openSample(key2) {
    byId("files").hidden = false;
    byId("before").href = `samples/${key2}-before.xlsx`;
    byId("after").href = `samples/${key2}-after.xlsx`;
    await open(async () => {
      const letters = atob(await loadSample(key2));
      return Uint8Array.from(letters, (letter) => letter.charCodeAt(0)).buffer;
    }, "This sample could not be opened.");
  }
  async function openFile(file) {
    if (!file) return;
    if (/\.(xls|csv|ods|numbers)$/i.test(file.name)) {
      say(
        `“${file.name}” is not an .xlsx file. In Excel or Google Sheets, save it as .xlsx and open it again.`
      );
      return;
    }
    const opened = await open(() => file.arrayBuffer(), `“${file.name}” could not be shown.`);
    if (!opened) return;
    for (const input of document.querySelectorAll("[name=sample]")) input.checked = false;
    byId("files").hidden = true;
    scrollTo({ top: 0 });
  }
  var first = SAMPLES.find(({ key: key2 }) => key2 === location.hash.slice(1))?.key ?? SAMPLES[0].key;
  byId("samples").append(
    ...SAMPLES.map(({ key: key2, name }) => {
      const input = make("input", { type: "radio", name: "sample", value: key2, checked: key2 === first });
      input.addEventListener("change", () => openSample(key2));
      return make("label", null, input, make("span", null, name));
    })
  );
  byId("file").addEventListener("change", (event) => {
    openFile(event.target.files[0]);
    event.target.value = "";
  });
  addEventListener("dragover", (event) => event.preventDefault());
  addEventListener("drop", (event) => {
    event.preventDefault();
    openFile(event.dataTransfer.files[0]);
  });
  if (typeof DecompressionStream === "undefined")
    say("This browser is too old to read Excel files. Please use a newer one.");
  else openSample(first);
})();
