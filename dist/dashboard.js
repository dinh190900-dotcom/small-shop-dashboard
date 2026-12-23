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
    if (kind === "week") return { from: day - weekday(day), to: day - weekday(day) + 6 };
    const { year, month } = parts(day);
    const first = kind === "quarter" ? month - (month - 1) % 3 : month;
    const length = kind === "quarter" ? 3 : 1;
    return { from: makeDay(year, first, 1), to: makeDay(year, first + length, 1) - 1 };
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
  function periodName({ from, ends }, kind) {
    if (kind === "week") return `${dayMonth(from)} to ${plainDate(ends)}`;
    if (kind === "month") return monthName(from);
    const { year, month } = parts(from);
    return `Q${(month + 2) / 3} ${year}`;
  }
  var MONTHS = Array.from({ length: 12 }, (_, i) => makeDay(2026, i + 1, 1));
  var nameOfMonth = (month) => format({ month: "long" })(MONTHS[month - 1]);
  var WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  // src/dom.js
  var SVG = "http://www.w3.org/2000/svg";
  var byId = (id2) => document.getElementById(id2);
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
  function addTip(element, title, lines2) {
    const show2 = () => {
      box.replaceChildren(
        make("p", { class: "tip-title" }, title),
        ...lines2.filter(Boolean).map(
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
    const digits = exact || size > 4e-3 && size < 1 ? 2 : 0;
    const text3 = size.toLocaleString("en-GB", { minimumFractionDigits: digits, maximumFractionDigits: digits });
    const sign = Number(size.toFixed(digits)) && value < 0 ? "−" : "";
    return `${sign}${currency}${currency.length > 1 ? " " : ""}${text3}`;
  }
  function shortMoney(value, currency) {
    const [size, letter] = Math.abs(value) >= 1e6 ? [1e6, "M"] : Math.abs(value) >= 1e4 ? [1e3, "K"] : [1, ""];
    if (!letter) return money(value, currency);
    const text3 = (Math.abs(value) / size).toLocaleString("en-GB", { maximumFractionDigits: 1 });
    return `${value < 0 ? "−" : ""}${currency}${currency.length > 1 ? " " : ""}${text3}${letter}`;
  }
  var signed = (value, currency) => `${Math.round(value) > 0 ? "+" : ""}${money(value, currency)}`;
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
  var weighed = (unit) => /^(kg|g|mg|lb|oz|l|dl|cl|ml|m|cm)$/i.test(unit ?? "");
  var roundUp = (value, unit) => weighed(unit) ? Math.ceil(value * 10 - 0.01) / 10 : Math.ceil(value - 0.05);
  function amount(value, unit) {
    const rounded = weighed(unit) ? Number(value.toFixed(Math.abs(value) < 10 ? 1 : 0)) : Math.round(value);
    const number2 = rounded === 0 && value > 4e-3 ? "less than 1" : rounded.toLocaleString("en-GB");
    return `${number2} ${rounded === 1 || number2 === "less than 1" ? unit : ENDS[unit] ?? unit}`.trim();
  }
  var percent = (share2) => `${Math.round(share2 * 100)}%`;
  var count = (value) => value.toLocaleString("en-GB");
  var many = (number2, one, several = `${one}s`) => `${count(number2)} ${number2 === 1 ? one : several}`;
  function ticks(top, parts2 = 4) {
    const rough = Math.max(top, 1) / parts2;
    const size = 10 ** Math.floor(Math.log10(rough));
    const step = [1, 2, 2.5, 5, 10].map((n) => n * size).find((n) => n >= rough);
    const list = [0];
    while (list.at(-1) < top) list.push(list.at(-1) + step);
    return list;
  }
  var number = (value) => value.toLocaleString("en-GB", { maximumFractionDigits: 1 });

  // src/charts.js
  var COLOURS = {
    green: "#2f7d4f",
    pale: "#b7d1c1",
    grey: "#c4beb5",
    dark: "#7d756c",
    ink: "#29241f",
    red: "#b3372a",
    amber: "#d9952b"
  };
  var svg = (width, height, label, ...children) => draw(
    "svg",
    { viewBox: `0 0 ${width} ${height}`, width, height, role: "group", "aria-label": label },
    children
  );
  var text = (x, y, words, props = {}) => draw("text", { x, y, ...props }, words);
  var line = (x1, y1, x2, y2, props) => draw("line", { x1, y1, x2, y2, ...props });
  function bar(x, y, width, height, colour, side = "top") {
    if (width <= 0 || height <= 0) return null;
    const r = Math.min(3, width / 2, height / 2);
    const d = {
      top: `M${x} ${y + height}V${y + r}q0 ${-r} ${r} ${-r}h${width - 2 * r}q${r} 0 ${r} ${r}V${y + height}z`,
      right: `M${x} ${y}h${width - r}q${r} 0 ${r} ${r}v${height - 2 * r}q0 ${r} ${-r} ${r}h${r - width}z`,
      left: `M${x + width} ${y}h${r - width}q${-r} 0 ${-r} ${r}v${height - 2 * r}q0 ${r} ${r} ${r}h${width - r}z`,
      none: `M${x} ${y}h${width}v${height}h${-width}z`
    }[side];
    return draw("path", { d, fill: colour });
  }
  function moneyAxis(steps, y, left, right, currency) {
    return steps.map((step) => [
      line(left, y(step), right, y(step), { class: step ? "grid" : "base" }),
      text(left - 8, y(step) + 4, shortMoney(step, currency), { "text-anchor": "end" })
    ]);
  }
  function salesColumns(list, chosen, kind, currency, width, choose) {
    const [left, height, base] = [48, 236, 196];
    const tops = list.flatMap(({ period, before }) => [period.revenue, before?.revenue ?? 0]);
    const top = Math.max(...tops, 1);
    const steps = ticks(top).filter((step) => step <= top);
    const y = (value) => base - (base - 22) * (Math.max(0, value) / top);
    const slot = (width - left) / list.length;
    const wide = Math.min(34, slot * 0.62);
    const columns = list.map(({ period, before }, i) => {
      const centre = left + slot * (i + 0.5);
      const { year, month, date } = parts(period.from);
      const name = `${periodName(period, kind)}${period.partial ? ", so far" : ""}`;
      const small = {
        week: `${date}`,
        month: monthOnly(period.from).slice(0, slot < 36 ? 1 : 3),
        quarter: `Q${(month + 2) / 3}`
      }[kind];
      const starts = (from) => kind === "week" ? parts(from).date <= 7 : parts(from).month === 1;
      const close = list.slice(1, Math.ceil(44 / slot) + 1).some((next) => starts(next.period.from));
      const newLine = i === 0 ? !close : starts(period.from);
      const group = draw(
        "g",
        {
          class: "period",
          tabindex: 0,
          role: "button",
          "aria-pressed": String(i === chosen),
          "aria-label": `${name}: ${money(period.revenue, currency)}${before ? `, last year ${money(before.revenue, currency)}` : ""}`
        },
        draw("rect", { x: left + slot * i, y: 2, width: slot, height: height - 4, class: "slot" }),
        bar(
          centre - wide / 2,
          y(period.revenue),
          wide,
          base - y(period.revenue),
          i === chosen ? COLOURS.green : COLOURS.pale
        ),
        before && line(centre - wide / 2 - 4, y(before.revenue), centre + wide / 2 + 4, y(before.revenue), {
          class: "tick"
        }),
        i === chosen && text(
          centre,
          Math.min(y(period.revenue), before ? y(before.revenue) : base) - 7,
          shortMoney(period.revenue, currency),
          {
            "text-anchor": "middle",
            class: "strong"
          }
        ),
        text(centre, base + 17, small, { "text-anchor": "middle", class: i === chosen ? "strong" : null }),
        newLine && text(centre, base + 33, kind === "week" ? monthOnly(period.from) : String(year), {
          "text-anchor": "middle"
        })
      );
      group.addEventListener("click", () => choose(i));
      group.addEventListener("keydown", (event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        choose(i, true);
      });
      addTip(group, name, [
        [money(period.revenue, currency), "net sales", i === chosen ? COLOURS.green : COLOURS.pale],
        before && [money(before.revenue, currency), "same days last year", COLOURS.ink]
      ]);
      return group;
    });
    return svg(width, height, "Net sales", moneyAxis(steps, y, left, width, currency), columns);
  }
  function differences(steps, total, floor, currency, width) {
    const [row, bars, top] = [44, 16, 8];
    const left = Math.min(118, width * 0.34);
    const room = 62;
    const middle2 = left + (width - left) / 2;
    const most = Math.max(floor, Math.abs(total.value), ...steps.map((step) => Math.abs(step.value)), 1);
    const long = (value) => Math.abs(value) / most * (width - middle2 - room);
    const height = top + (steps.length + 1) * row;
    return svg(
      width,
      height,
      "What changed the gross profit",
      line(middle2, 0, middle2, height, { class: "base" }),
      [...steps, total].map((step, i) => {
        const y = top + i * row + (i === steps.length ? 6 : 0);
        const up = step.value >= 0;
        const size = Math.max(1.5, long(step.value));
        const shades = i === steps.length ? [COLOURS.green, COLOURS.ink] : [COLOURS.pale, COLOURS.dark];
        return [
          i === steps.length && line(0, y - 7, width, y - 7, { class: "grid" }),
          text(0, y + 13, step.name, { class: "strong" }),
          text(0, y + 28, step.note),
          bar(
            up ? middle2 : middle2 - size,
            y + 3,
            size,
            bars,
            up ? shades[0] : shades[1],
            size < 6 ? "none" : up ? "right" : "left"
          ),
          text(up ? middle2 + size + 7 : middle2 - size - 7, y + 15, signed(step.value, currency), {
            class: "strong",
            "text-anchor": up ? "start" : "end"
          })
        ];
      })
    );
  }
  function runningTotal(period, now, before, currency, width) {
    const [left, height, base] = [48, 262, 232];
    const right = width - 12;
    const length = Math.max(period.ends - period.from, 1);
    const top = Math.max(now.at(-1) ?? 0, before?.at(-1) ?? 0, 1);
    const steps = ticks(top).filter((step) => step <= top);
    const y = (value) => base - (base - 16) * (value / top);
    const x = (i) => left + (right - left) * i / length;
    const path = (list) => list.map((value, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(value).toFixed(1)}`).join("");
    const dates = [0, 0.25, 0.5, 0.75, 1].map((part) => Math.round(length * part));
    const last = now.length - 1;
    const cursor = line(0, 16, 0, base, { class: "cursor", visibility: "hidden" });
    const picture = svg(
      width,
      height,
      "Net sales added up day by day",
      moneyAxis(steps, y, left, right, currency),
      dates.map(
        (i, n) => text(x(i), base + 18, dayMonth(period.from + i), {
          "text-anchor": n === 0 ? "start" : n === 4 ? "end" : "middle"
        })
      ),
      before && draw("path", { d: path(before), class: "line", stroke: COLOURS.dark, "stroke-dasharray": "5 4" }),
      draw("path", { d: path(now), class: "line", stroke: COLOURS.green }),
      draw("circle", { cx: x(last), cy: y(now[last]), r: 4.5, fill: COLOURS.green, class: "dot" }),
      cursor
    );
    const spots = Array.from({ length: length + 1 }, (_, i) => {
      const spot = draw("rect", {
        x: x(i) - (right - left) / length / 2,
        y: 0,
        width: (right - left) / length,
        height: base,
        fill: "transparent"
      });
      addTip(spot, dayMonth(period.from + i), [
        i <= last && [money(now[i], currency), "this year", COLOURS.green],
        before?.[i] !== void 0 && [money(before[i], currency), "last year", COLOURS.dark]
      ]);
      spot.addEventListener("pointerenter", () => {
        cursor.setAttribute("x1", x(i));
        cursor.setAttribute("x2", x(i));
        cursor.setAttribute("visibility", "visible");
      });
      return spot;
    });
    picture.addEventListener("pointerleave", () => cursor.setAttribute("visibility", "hidden"));
    picture.append(...spots);
    return picture;
  }
  function fewColumns(entries, label, width, height = 150) {
    const base = height - 22;
    const top = Math.max(...entries.map((e) => e.value), 1);
    const slot = width / entries.length;
    const wide = Math.min(46, slot * 0.68);
    const every = Math.ceil(26 / slot);
    return svg(
      width,
      height,
      label,
      line(0, base, width, base, { class: "base" }),
      entries.map((e, i) => {
        const [centre, tall] = [slot * (i + 0.5), (base - 20) * e.value / top];
        const group = draw(
          "g",
          { tabindex: e.value ? 0 : null, role: "img", "aria-label": `${e.long}: ${e.words}` },
          draw("rect", { x: slot * i, y: 0, width: slot, height: base, fill: "transparent" }),
          bar(centre - wide / 2, base - tall, wide, tall, e.strong ? COLOURS.green : COLOURS.pale),
          e.label && text(centre, base - tall - 6, e.label, {
            "text-anchor": "middle",
            class: e.strong ? "strong" : null
          }),
          i % every === 0 && text(centre, base + 16, e.name, { "text-anchor": "middle", class: e.strong ? "strong" : null })
        );
        if (e.value) addTip(group, e.long, [[e.words, e.soft ?? "", e.strong ? COLOURS.green : COLOURS.pale]]);
        return group;
      })
    );
  }
  var weekdayColumns = (weekdays, currency) => {
    const top = Math.max(...weekdays.map((d) => d.value));
    return weekdays.map((day, i) => ({
      name: WEEKDAYS[i].slice(0, 3),
      long: WEEKDAYS[i],
      value: day.value,
      label: day.days ? shortMoney(day.value, currency) : "Closed",
      words: money(day.value, currency),
      soft: "on an average day",
      strong: day.value === top
    }));
  };
  function hourColumns(hours, many2 = 1) {
    const top = [...hours].sort((a, b) => b.value - a.value).slice(0, many2);
    return hours.map((h) => ({
      name: String(h.hour),
      long: `${h.hour}:00 to ${h.hour + 1}:00`,
      value: h.value,
      words: h.value.toFixed(1),
      soft: "receipts on average",
      strong: top.includes(h)
    }));
  }
  function monthLine(list, currency, width) {
    const [height, base] = [152, 124];
    const top = Math.max(...list.map((m) => m.profit), 1);
    const [left, right] = [6, width - 8];
    const x = (i) => left + (right - left) * i / Math.max(1, list.length - 1);
    const y = (value) => base - (base - 24) * Math.max(0, value) / top;
    const last = list.length - 1;
    const high = list.findIndex((m) => m.profit === top);
    const end = list[last].partial && last > 0 ? last - 1 : last;
    const path = (points) => points.map(([i, m], n) => `${n ? "L" : "M"}${x(i).toFixed(1)} ${y(m.profit).toFixed(1)}`).join("");
    const all = list.map((m, i) => [i, m]);
    const anchor = (i) => i < 2 ? "start" : i > last - 2 ? "end" : "middle";
    return svg(
      width,
      height,
      "Gross profit by month",
      line(0, base, width, base, { class: "base" }),
      draw("path", { d: path(all.slice(0, end + 1)), class: "line", stroke: COLOURS.green }),
      end < last && draw("path", {
        d: path(all.slice(end)),
        class: "line",
        stroke: COLOURS.green,
        "stroke-dasharray": "3 4"
      }),
      draw("circle", { cx: x(last), cy: y(list[last].profit), r: 4, fill: COLOURS.green, class: "dot" }),
      text(x(high), y(top) - 9, shortMoney(top, currency), { "text-anchor": anchor(high), class: "strong" }),
      high !== last && text(
        x(last),
        y(list[last].profit) + (list[last - 1]?.profit > list[last].profit ? 18 : -9),
        shortMoney(list[last].profit, currency),
        {
          "text-anchor": "end",
          class: "strong"
        }
      ),
      [0, Math.round(last / 2), last].map(
        (i) => text(x(i), base + 18, `${monthOnly(list[i].from)} ${String(parts(list[i].from).year).slice(2)}`, {
          "text-anchor": anchor(i)
        })
      ),
      all.map(([i, m]) => {
        const wide = (right - left) / Math.max(1, last);
        const spot = draw("rect", { x: x(i) - wide / 2, y: 0, width: wide, height: base, fill: "transparent" });
        addTip(spot, `${periodName(m, "month")}${m.partial ? ", so far" : ""}`, [
          [money(m.profit, currency), "gross profit", COLOURS.green]
        ]);
        return spot;
      })
    );
  }
  function runway(item, days, width) {
    const [height, top, tall] = [26, 7, 12];
    const x = (value) => Math.min(value, days) / days * width;
    const late = item.daysLeft < item.lead;
    const usable = x(item.daysLeft);
    const all = x(item.daysLeft + item.spoils);
    return svg(
      width,
      height,
      "",
      draw("rect", { x: 0, y: top, width, height: tall, rx: 3, class: "track" }),
      [7, 14, 21].filter((d) => d < days).map((d) => line(x(d), 0, x(d), height, { class: "grid" })),
      bar(0, top, usable, tall, late ? COLOURS.red : COLOURS.dark, item.spoils > 0 ? "none" : "right"),
      item.spoils > 0 && bar(usable + 1, top, Math.max(2, all - usable - 1), tall, COLOURS.amber, "right"),
      line(x(item.lead), 2, x(item.lead), height - 2, { class: "tick" })
    );
  }
  function earned(product, top, width) {
    const [height, tall] = [20, 12];
    const x = (value) => Math.max(0, value) / top * width;
    return svg(
      width,
      height,
      "",
      bar(0, 4, x(product.revenue), tall, COLOURS.grey, "right"),
      product.profit > 0 && bar(0, 4, x(product.profit), tall, COLOURS.green, "none")
    );
  }
  function changeBar(value, top, width) {
    const [height, tall, middle2] = [20, 12, width / 2];
    const long = Math.abs(value) / top * (middle2 - 1);
    return svg(
      width,
      height,
      "",
      line(middle2, 0, middle2, height, { class: "base" }),
      value > 0 ? bar(middle2, 4, long, tall, COLOURS.green, "right") : bar(middle2 - long, 4, long, tall, COLOURS.dark, "left")
    );
  }

  // src/answers.js
  var FOREVER = 1e6;
  var DAYS = { asked: 28, enough: 35, never: FOREVER, nobody: 365, paid: 28 };
  var place = (shop2) => `small-shop-dashboard/${shop2.settings.name}`;
  var id = (topic, name) => `${topic}: ${name}`;
  function read(shop2) {
    try {
      return JSON.parse(localStorage.getItem(place(shop2))) ?? {};
    } catch {
      return {};
    }
  }
  function write(shop2, answers) {
    try {
      localStorage.setItem(place(shop2), JSON.stringify(answers));
      return true;
    } catch {
      return false;
    }
  }
  var allAnswers = (shop2) => Object.values(read(shop2)).sort((a, b) => b.day - a.day);
  function answered(shop2, topic, name) {
    const found = read(shop2)[id(topic, name)];
    return found && found.until >= shop2.known ? found : null;
  }
  function answer(shop2, card2, given, words) {
    const dated = given === "ordered" || given === "enough" && card2.kind === "big day";
    const until = dated ? card2.check - 1 : shop2.known + DAYS[given];
    const entry = (name) => ({ topic: card2.topic, name, given, words, until, day: shop2.known });
    const added = card2.about.map((name) => [id(card2.topic, name), entry(name)]);
    return write(shop2, { ...read(shop2), ...Object.fromEntries(added) });
  }
  function forget(shop2, { topic, name }) {
    const answers = read(shop2);
    delete answers[id(topic, name)];
    write(shop2, answers);
  }

  // src/stock.js
  var RECENT = 28;
  var LOOK_BACK = 90;
  var ORDER_FOR = 14;
  var SAFETY = 1.28;
  var EVENT_DAYS = 5;
  var PACE_DAYS = 42;
  var NOTHING = 1e-6;
  var sum = (list, value) => list.reduce((total, entry) => total + value(entry), 0);
  var key = (text3) => text3.toLowerCase();
  var clamp = (value, low, high) => Math.min(high, Math.max(low, value));
  function middle(values) {
    const sorted = [...values].sort((a, b) => a - b);
    return sorted.length ? sorted[Math.floor(sorted.length / 2)] : null;
  }
  var family = (name) => name.split(",")[0];
  function collectItems(shop2) {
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
          largest: /* @__PURE__ */ new Map(),
          // the largest single sale of each day
          wasted: [],
          counts: []
        });
      }
      return items.get(key(name));
    };
    for (const row of shop2.items) {
      Object.assign(add(row.item), {
        unit: row.unit,
        supplier: row.supplier,
        lead: row["days to deliver"] ?? 1
      });
    }
    for (const row of shop2.purchases) add(row.item).bought.push(row);
    for (const item of items.values()) item.bought.sort((a, b) => a.date - b.date);
    for (const row of shop2.waste) add(row.item).wasted.push(row);
    for (const row of shop2.counts) add(row.item).counts.push(row);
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
  function followStock(item, first, today) {
    const change = /* @__PURE__ */ new Map();
    const add = (day, amount2) => change.set(day, (change.get(day) ?? 0) + amount2);
    for (const row of item.bought) add(row.date, row.amount);
    for (const row of item.wasted) add(row.date, -row.amount);
    for (const [day, amount2] of item.used) add(day, -amount2);
    const counted = new Map(item.counts.map((row) => [row.date, row.counted]));
    const levels = /* @__PURE__ */ new Map();
    let level = 0;
    for (let day = first; day <= today; day++) {
      level = counted.get(day) ?? level + (change.get(day) ?? 0);
      levels.set(day, level);
    }
    return levels;
  }
  function remainingLots(item, onHand, today) {
    const lots = [];
    let left = onHand;
    for (const row of [...item.bought].reverse()) {
      if (left <= NOTHING) break;
      if (row.date > today) continue;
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
  var nearEvent = (events, day) => events.some((e) => day <= e.date && day >= e.date - EVENT_DAYS);
  function usualUse(item, levels, first, today, events) {
    const days = [];
    const from = Math.max(first, today - LOOK_BACK);
    for (let day = today; day >= from && days.length < RECENT; day--) {
      const amount2 = item.used.get(day) ?? 0;
      if (nearEvent(events, day) || amount2 <= 0 && (levels.get(day - 1) ?? 0) <= NOTHING) continue;
      days.push(Math.max(0, amount2));
    }
    const selling = days.filter((amount2) => amount2 > 0);
    if (selling.length < 2) return { use: 0, spread: 0, sellingDays: selling.length };
    const top = 3 * middle(selling);
    const cut = days.map((amount2) => Math.min(amount2, top));
    const use = sum(cut, (amount2) => amount2) / cut.length;
    const spread = Math.sqrt(sum(cut, (amount2) => (amount2 - use) ** 2) / cut.length);
    return { use, spread, sellingDays: selling.length };
  }
  function seasonAhead(relatives, first, today, lead, events) {
    const then = yearBefore(today);
    if (then - RECENT < first) return 1;
    const daily = (from, to) => {
      let [used, days] = [0, 0];
      for (let day = from; day <= to; day++) {
        if (nearEvent(events, day)) continue;
        days++;
        used += sum(relatives, (item) => item.used.get(day) ?? 0);
      }
      return { used, daily: days ? used / days : 0 };
    };
    const before = daily(then - RECENT + 1, then);
    if (before.used < 10) return 1;
    return clamp(daily(then + lead, then + lead + ORDER_FOR - 1).daily / before.daily, 0.3, 1);
  }
  function nextEvent(events, first, start, longest = 0) {
    const coming = events.filter((e) => e.date >= start && e.date - start < Math.max(30, longest + 7)).sort((a, b) => a.date - b.date)[0];
    if (!coming) return null;
    const last = events.find(
      (e) => key(e.event) === key(coming.event) && coming.date - e.date > 300 && coming.date - e.date < 430
    );
    if (!last || last.date - 7 < first) return null;
    const days = Math.min(coming.date - start + 1, 7);
    return { name: coming.event, date: coming.date, days, lastDate: last.date };
  }
  function eventNeed(item, lots, event, start) {
    const from = event.lastDate - event.days + 1;
    const all = usedBetween(item, from, event.lastDate);
    const single = oneSale(item, from, event.lastDate, all);
    let without = single;
    const left = lots.map((lot) => ({ ...lot }));
    let [short, runsOut] = [0, null];
    for (let i = Math.max(0, event.date - event.days + 1 - start); start + i <= event.date; i++) {
      const day = start + i;
      const then = event.lastDate - (event.date - day);
      let need = Math.max(0, item.used.get(then) ?? 0);
      if (without && item.largest.get(then) === without) [need, without] = [need - without, 0];
      for (const lot of left) {
        if (lot.bestBefore && lot.bestBefore < day) continue;
        const taken = Math.min(lot.amount, need);
        lot.amount -= taken;
        need -= taken;
      }
      if (need > NOTHING) runsOut ??= day;
      short += need;
    }
    return { lastYear: all - single, single, short, runsOut };
  }
  function packOf(item) {
    const steps = item.bought.map((row) => Math.round(row.amount * 10)).filter((steps2) => steps2 > 0);
    const divide = (a, b) => b ? divide(b, a % b) : a;
    if (steps.length < 5) return null;
    const pack = steps.reduce(divide);
    return pack >= middle(steps) / 10 ? pack / 10 : null;
  }
  function wasOpen(open2, from, to, first) {
    if (from - 364 < first) return false;
    let days = 0;
    for (let day = from - 364; day <= to - 364; day++) if (open2.days.has(day)) days++;
    return days >= open2.usual * (to - from + 1) * 0.8;
  }
  function bothYears(items, from, to, { open: open2, first }) {
    const found = { now: 0, then: 0, days: 0, from: Math.max(from, first + 364), to };
    for (let day = found.from; day <= to; day++) {
      if (!open2.days.has(day) || !open2.days.has(day - 364)) continue;
      found.days++;
      found.now += sum(items, (item) => item.used.get(day) ?? 0);
      found.then += sum(items, (item) => item.used.get(day - 364) ?? 0);
    }
    return found;
  }
  function oneSale(item, from, to, total) {
    let most = 0;
    for (let day = from; day <= to; day++) most = Math.max(most, item.largest?.get(day) ?? 0);
    const usual = middle([...item.largest?.values() ?? []].filter((amount2) => amount2 > 0)) ?? 0;
    return most > 5 && most > total / 4 && most > 5 * usual ? most : 0;
  }
  function usualGap(item, today) {
    const days = [...new Set(item.bought.map((row) => row.date))].filter((day) => day <= today).slice(-7);
    return days.length > 3 ? middle(days.slice(1).map((day, i) => day - days[i])) : null;
  }
  function familyDeliveries(relatives, today) {
    const came = /* @__PURE__ */ new Map();
    for (const item of relatives)
      for (const day of new Set(item.bought.map((row) => row.date)))
        if (day <= today) came.set(day, (came.get(day) ?? 0) + 1);
    return [...came].filter(([, number2]) => number2 >= relatives.length / 2).map(([day]) => day).sort((a, b) => a - b);
  }
  function leftOff(item, facts3, view) {
    const { today, start, first, open: open2 } = view;
    const relatives = item.relatives ?? [item];
    const others = relatives.filter((r) => r !== item);
    const days = familyDeliveries(relatives, today);
    const own = item.bought.filter((row) => row.date <= today).at(-1)?.date ?? 0;
    const missed = days.filter((day) => day > own);
    if (relatives.length < 3 || !missed.length || today - missed.at(-1) > 60) return null;
    if (facts3.use * RECENT < 4 || facts3.daysLeft >= item.lead + 3) return null;
    const sold = (from2, to2) => sum(others, (r) => usedBetween(r, from2, to2));
    const lately = sold(today - RECENT + 1, today);
    if (lately < 8 || lately < sold(today - 2 * RECENT + 1, today - RECENT) / 2) return null;
    const gaps = days.slice(1).map((day, i) => day - days[i]);
    const gap = clamp(middle(gaps.slice(-6)) ?? ORDER_FOR, ORDER_FOR, 42);
    const [from, to] = [start + item.lead, start + item.lead + gap - 1];
    const plan = { missed, gap, from, to, pack: packOf(item) ?? 1, lastYear: null, single: 0 };
    if (!wasOpen(open2, from, to, first)) {
      const days2 = Math.min(gap, ORDER_FOR);
      return { ...plan, gap: days2, to: from + days2 - 1, expected: Math.round(facts3.use * days2) };
    }
    const all = usedBetween(item, from - 364, to - 364);
    const single = oneSale(item, from - 364, to - 364, all);
    const lastYear = all - single;
    let end = own;
    while (end < today && (facts3.levels.get(end) ?? 0) > NOTHING) end++;
    const sisters = bothYears(others, today - PACE_DAYS + 1, today, view);
    const itself = bothYears([item], end - PACE_DAYS + 1, end, view);
    const paceOf = ({ now, then, days: open3 }, enough) => open3 < RECENT / 2 || then < enough ? 1 : Math.min(1, now / then);
    const slower = paceOf(itself, 10) < paceOf(sisters, 30);
    const pace2 = Math.min(paceOf(itself, 10), paceOf(sisters, 30));
    return {
      ...plan,
      lastYear,
      single,
      pace: pace2,
      slower,
      beside: slower ? itself : sisters,
      expected: Math.round(lastYear * pace2)
    };
  }
  function orderFor(item, facts3, { today, start, event }) {
    const { use, spread, sellable, daysLeft, keeps, season, lots, forgotten } = facts3;
    const wait = item.lead + 1;
    const safe = (daily) => daily * wait + SAFETY * spread * Math.sqrt(wait);
    let usual = 0;
    if (use > 0 && sellable < safe(use)) {
      const enough = use * season * Math.min(ORDER_FOR + item.lead, keeps ?? Infinity);
      usual = Math.max(0, Math.max(safe(use * season), enough) - sellable);
    }
    const near = event && start + item.lead <= event.date && event.date - start <= item.lead + 7;
    const big = near && !forgotten ? eventNeed(item, lots, event, start) : null;
    const pack = packOf(item) ?? (forgotten ? 1 : 0);
    let amount2 = roundUp(Math.max(usual, big?.short ?? 0), item.unit);
    if (forgotten && forgotten.expected < pack / 2) return null;
    if (forgotten) amount2 = Math.max(1, Math.floor(forgotten.expected / pack)) * pack;
    else if (pack && amount2) {
      const packs = big?.short >= usual ? Math.ceil(amount2 / pack - 1e-6) : Math.round(amount2 / pack);
      amount2 = Math.max(1, packs) * pack;
    }
    if (amount2 < (Number.isInteger(item.bought[0]?.amount) ? 0.5 : 0.05)) return null;
    const forEvent = Boolean(big) && big.short >= usual;
    const usualBy = today + Math.floor(daysLeft - item.lead);
    const by = Math.max(today, Math.min(usualBy, (big?.runsOut ?? Infinity) - item.lead));
    const days = Math.round(Math.min(ORDER_FOR + item.lead, keeps ?? Infinity));
    const reason = forgotten ? { kind: "left off", expected: forgotten.expected } : forEvent ? { kind: "big day", short: big.short } : { kind: "usual", daily: use * season, days, here: sellable };
    return {
      reason: { ...reason, pack },
      amount: amount2,
      cost: amount2 * facts3.cost,
      late: daysLeft < item.lead,
      by,
      arrives: Math.max(start, by) + item.lead,
      // decides: the big day needs more than a usual order
      event: big?.short > 0.5 ? { ...big, name: event.name, days: event.days, decides: forEvent } : null,
      parts: Boolean(forEvent && keeps && keeps < event.date - start)
    };
  }
  function resting(item, onHand, use, quiet, { first, today, slowDays }) {
    const firstBought = item.bought[0]?.date ?? today;
    const still = quiet > slowDays || onHand / Math.max(use, 1e-9) > 180;
    if (onHand <= 0 || today - firstBought <= slowDays || !still) return null;
    const then = yearBefore(today);
    if (then < first || usedBetween(item, then + 1, then + 180) < onHand) return { kind: "slow" };
    const wanted = usedBetween(item, then + 1, then + 180) / 10;
    let [day, sold] = [then, 0];
    while (sold < wanted) sold += item.used.get(++day) ?? 0;
    return { kind: "season", month: parts(day).month };
  }
  function priceRise(item, today, limit, use) {
    const priced = item.bought.filter((row) => row.date <= today && row.amount);
    const latest2 = priced.at(-1);
    if (!latest2 || today - latest2.date > 60) return null;
    const price = (row) => row.cost / row.amount;
    const was = middle(priced.filter((r) => r.date <= today - 60 && r.date >= today - 180).map(price));
    const now = price(latest2);
    if (!was || now / was - 1 < limit) return null;
    let since = latest2.date;
    for (const row of [...priced].reverse()) {
      if (price(row) < (was + now) / 2) break;
      since = row.date;
    }
    const bills = new Set(priced.filter((r) => r.date >= since).map((r) => r.date)).size;
    return { now, was, since, bills, share: now / was - 1, inFourWeeks: (now - was) * use * RECENT };
  }
  function describeItem(item, view) {
    const { today, start, first, events, warnDays } = view;
    const levels = followStock(item, first, today);
    const exact = levels.get(today) ?? 0;
    const onHand = Math.abs(exact) < NOTHING ? 0 : exact;
    const lots = remainingLots(item, onHand, today);
    const cost = costOn(item, today);
    const usual = usualUse(item, levels, first, today, events);
    let { use } = usual;
    if (onHand <= 0) {
      const then = yearBefore(today);
      if (first <= then) use = Math.max(0, Math.min(use, usedBetween(item, then, then + RECENT - 1) / RECENT));
    }
    let spoken = 0;
    for (const lot of [...lots].sort((a, b) => (a.bestBefore ?? Infinity) - (b.bestBefore ?? Infinity))) {
      lot.past = Boolean(lot.bestBefore && lot.bestBefore < start);
      if (!lot.bestBefore) continue;
      const canSell = lot.past ? 0 : Math.max(0, use * (lot.bestBefore - start + 1) - spoken);
      spoken += Math.min(lot.amount, canSell);
      lot.tooMuch = Math.max(0, lot.amount - canSell);
    }
    const good = lots.filter((lot) => !lot.past);
    const sellable = sum(good, (lot) => lot.amount - (lot.tooMuch ?? 0));
    const daysLeft = onHand <= 0 ? 0 : use > 0 ? sellable / use : good.length ? Infinity : 0;
    const keeps = middle(
      item.bought.filter((row) => row["best before"]).map((row) => row["best before"] - row.date)
    );
    const season = seasonAhead(item.relatives ?? [item], first, today, item.lead, events);
    const sold = [...item.used].filter(([day, amount2]) => amount2 > 0 && day <= today).map(([day]) => day);
    const quiet = today - Math.max(sold.length ? Math.max(...sold) : -Infinity, item.bought[0]?.date ?? today);
    const minus = onHand < 0;
    let emptyDays = 0;
    while (today - emptyDays >= first && (levels.get(today - emptyDays) ?? 0) <= NOTHING) emptyDays++;
    const forgotten = leftOff(item, { use, daysLeft, levels }, view);
    const facts3 = { forgotten, use, spread: usual.spread, sellable, daysLeft, keeps, season, lots: good, cost };
    return {
      name: item.name,
      unit: item.unit,
      supplier: item.supplier,
      lead: item.lead,
      onHand,
      use,
      sellingDays: usual.sellingDays,
      daysLeft,
      spoils: use > 0 ? sum(good, (lot) => lot.tooMuch ?? 0) / use : 0,
      cost,
      value: Math.max(0, onHand) * cost,
      lots,
      soon: lots.filter((lot) => lot.bestBefore && lot.bestBefore - today <= warnDays),
      forgotten,
      pack: packOf(item),
      keeps,
      order: minus ? null : orderFor(item, facts3, view),
      resting: resting(item, onHand, use, quiet, view),
      quiet,
      rise: priceRise(item, today, view.priceRise, use),
      minus,
      emptyDays: onHand <= 0 && use > 0 ? emptyDays : 0,
      levels
    };
  }

  // src/findings.js
  var sum2 = (list, value) => list.reduce((total, entry) => total + value(entry), 0);
  var LEVEL = 0.02;
  var share = (now, before) => before > 0 ? now / before - 1 : null;
  function judge(now, before) {
    if (!before || before.basis !== "last year" || !(before.revenue > 0)) return "unknown";
    const size = Math.abs(now.revenue - before.revenue) / Math.sqrt(now.noise + before.noise || 1);
    return size < 1.3 ? "same" : size < 2 ? "probably" : "clearly";
  }
  var span = ({ from, to }) => `${dayMonth(from).split(" ")[1] === dayMonth(to).split(" ")[1] ? dayMonth(from).split(" ")[0] : dayMonth(from)} to ${plainDate(to)}`;
  function reasons(now, before) {
    if (!before || before.basis !== "last year" || !(before.revenue > 0)) return null;
    const margin = now.profit - now.revenue * (before.profit / before.revenue);
    if (now.receipts === null || !before.receipts || !now.receipts) {
      const sales = (now.revenue - before.revenue) * (before.profit / before.revenue);
      return [
        { name: "Sales", value: sales, note: "more or fewer sales" },
        { name: "Margin", value: margin, note: "kept of each sale" }
      ];
    }
    const receipts = (now.receipts - before.receipts) * (before.profit / before.receipts);
    const each = (now.revenue / now.receipts - before.revenue / before.receipts) * now.receipts * (before.profit / before.revenue);
    const more = now.receipts - before.receipts;
    return [
      { name: "Customers", value: receipts, note: `${Math.abs(more)} ${more < 0 ? "fewer" : "more"} receipts` },
      { name: "Spend", value: each, note: "size of each receipt" },
      { name: "Margin", value: margin, note: "kept of each sale" }
    ];
  }
  function salesTitle(period, before, kind) {
    const name = period.partial ? `${periodName(period, kind)} so far` : periodName(period, kind);
    const moved = before && share(period.revenue, before.revenue);
    if (!before || before.basis !== "last year" || moved === null) return `Net sales in ${name}`;
    if (Math.abs(moved) < LEVEL) return `${name}: about the same as last year`;
    return `${name}: ${percent(Math.abs(moved))} ${moved > 0 ? "above" : "below"} last year`;
  }
  function reasonsTitle(list, total) {
    const same2 = list.filter((part) => part.value > 0 === total > 0);
    const first = same2.sort((a, b) => Math.abs(b.value) - Math.abs(a.value))[0];
    if (!first || Math.abs(first.value) < 1) return "Little has changed";
    const up = first.value > 0;
    return {
      Customers: up ? "More customers made the difference" : "Fewer customers made the difference",
      Spend: up ? "Customers spent more each time" : "Customers spent less each time",
      Margin: up ? "More was kept of each sale" : "Less was kept of each sale",
      Sales: up ? "More sales made the difference" : "Fewer sales made the difference"
    }[first.name];
  }
  function weekTitle(week, before) {
    const name = week.partial ? "This week" : "Last week";
    const moved = before?.basis === "last year" ? share(week.revenue, before.revenue) : null;
    if (moved === null) return "Net sales by week";
    if (Math.abs(moved) < LEVEL) return `${name}: about the same as last year`;
    return `${name}: ${percent(Math.abs(moved))} ${moved > 0 ? "above" : "below"} last year`;
  }
  var lasts = (item) => {
    if (item.minus) return "Count it";
    if (item.onHand === 0) return item.use > 0 ? "Sold out" : "None here";
    if (item.resting?.kind === "slow") return "Hardly sells";
    if (item.resting?.kind === "season") return "Out of season";
    if (!Number.isFinite(item.daysLeft)) return "Not used lately";
    return item.daysLeft < 1 ? "Under a day" : many(Math.floor(item.daysLeft + 0.1), "day");
  };
  var toOrder = (shop2) => shop2.stock.filter((item) => item.order && !answered(shop2, "order", item.name)).sort((a, b) => b.order.late - a.order.late || a.daysLeft - a.lead - (b.daysLeft - b.lead));
  var leftOver = (shop2) => shop2.stock.flatMap((item) => item.lots.map((lot) => ({ item, lot, worth: (lot.tooMuch ?? 0) * lot.cost }))).filter(({ item, lot, worth }) => lot.past ? lot.amount > 0.05 : worth > 0.5 && item.soon.includes(lot)).sort((a, b) => b.lot.past - a.lot.past || b.worth - a.worth);
  function dearer(shop2) {
    const month = shop2.between(shop2.known - 27, shop2.known).revenue;
    const found = /* @__PURE__ */ new Map();
    for (const item of shop2.stock.filter((i) => i.rise)) {
      const name = family(item.name);
      if (!found.has(name)) found.set(name, { name, supplier: item.supplier, ...item.rise, inFourWeeks: 0 });
      found.get(name).inFourWeeks += item.rise.inFourWeeks;
    }
    return [...found.values()].filter((rise) => rise.inFourWeeks > month * 5e-3).sort((a, b) => b.inFourWeeks - a.inFourWeeks);
  }
  function resting2(shop2, kind) {
    const found = /* @__PURE__ */ new Map();
    for (const item of shop2.stock.filter((i) => i.resting?.kind === kind)) {
      const name = family(item.name);
      if (!found.has(name)) found.set(name, { name, unit: item.unit, onHand: 0, value: 0, month: 12 });
      const entry = found.get(name);
      entry.onHand += item.onHand;
      entry.value += item.value;
      entry.month = Math.min(entry.month, item.resting.month ?? 12);
    }
    return [...found.values()].sort((a, b) => b.value - a.value);
  }
  var orderCost = (orders) => sum2(orders, (item) => Math.round(item.order.cost));
  var andMore = (list) => list.length > 1 ? ` and ${list.length - 1} more` : "";
  function todoList(shop2, card2 = null) {
    const { settings, stock } = shop2;
    const { currency, today } = settings;
    const list = [];
    const add = (level, page, title, note, part) => list.push({ level, page, title, note, part });
    const left = leftOver(shop2);
    const past = left.filter(({ lot }) => lot.past);
    if (past.length) {
      const [{ item, lot }] = past;
      const note = `${amount(lot.amount, item.unit)} was good until ${dayMonth(lot.bestBefore)}. Is it still on sale?`;
      add("now", "stock", `Check ${item.name}${andMore(past)}`, note, "clear");
    }
    const minus = stock.filter((item) => item.minus);
    if (minus.length)
      add("now", "stock", `Count ${minus[0].name}${andMore(minus)}`, "More was used than bought");
    const orders = toOrder(shop2).filter((item) => !card2?.about.includes(item.name));
    if (orders.length) {
      const [item] = orders;
      const why = item.onHand <= 0 ? "Sold out" : `${lasts(item)} left, ${many(item.lead, "day")} to deliver`;
      add(
        orders.some((o) => o.order.late) ? "now" : "soon",
        "stock",
        `Order ${item.name}${andMore(orders)}`,
        `${why}. About ${money(orderCost(orders), currency)} in all`
      );
    }
    const month = shop2.periods("month").at(-1);
    const before = shop2.compare(month);
    const lost = before && share(month.profit, before.profit);
    if (before?.basis === "last year" && lost < -0.1 && judge(month, before) !== "same") {
      const note = `${money(before.profit - month.profit, currency)} less gross profit so far this month`;
      add("look", "sales", `Sales are ${percent(-share(month.revenue, before.revenue))} below last year`, note);
    }
    const soon = left.filter(({ lot }) => !lot.past);
    if (soon.length) {
      const [{ item, lot, worth }] = soon;
      const when = lot.bestBefore === today ? "today" : `by ${shortDate(lot.bestBefore)}`;
      const note = `About ${amount(lot.tooMuch, item.unit)} would go off, worth ${money(worth, currency)}`;
      add("soon", "stock", `Use up ${item.name} ${when}${andMore(soon)}`, note, "clear");
    }
    const rises = dearer(shop2).filter((rise) => !card2?.about.includes(rise.name));
    if (rises.length) {
      const [rise] = rises;
      const note = rise.bills > 1 ? `${percent(rise.share)} more since ${dayMonth(rise.since)}, about ${money(rise.inFourWeeks, currency)} every four weeks` : `${percent(rise.share)} more on one bill, ${dayMonth(rise.since)}. Is that the new price?`;
      add("look", "stock", `${rise.name} cost more${andMore(rises)}`, note, "dearer");
    }
    const slow = resting2(shop2, "slow");
    if (slow.length) {
      const note = `${money(
        sum2(slow, (s) => s.value),
        currency
      )} of goods that hardly sell`;
      add("look", "stock", `Decide on ${slow[0].name}${andMore(slow)}`, note, "clear");
    }
    return list.slice(0, 5);
  }

  // src/parts.js
  var card = (size, title, line2, ...children) => make(
    "section",
    { class: `card ${size}` },
    title && make("h2", null, title),
    line2 && make("p", { class: "soft" }, line2),
    children
  );
  function live(drawChart, className = "chart") {
    const holder = make("div", { class: className });
    let width = 0;
    holder.redraw = () => holder.replaceChildren(drawChart(width || 320));
    new ResizeObserver(([{ contentRect }]) => {
      const now = Math.floor(contentRect.width);
      if (!now || now === width) return;
      width = now;
      holder.redraw();
    }).observe(holder);
    return holder;
  }
  var tile = (name, value, note, tone) => make(
    "div",
    { class: "tile" },
    make("dt", null, name),
    make("dd", null, make("b", null, value), note && make("span", { class: tone || null }, note))
  );
  var tiles = (...list) => make("dl", { class: "tiles" }, list.filter(Boolean));
  function against(field, period, before, currency) {
    if (!before) return ["No earlier time to compare with"];
    if (before.basis === "before") {
      const each = (p) => p[field] / Math.max(1, p.openDays);
      const moved2 = share(each(period), each(before));
      return [
        moved2 === null ? null : `${percent(Math.abs(moved2))} ${moved2 < 0 ? "less" : "more"} a day than in ${periodName(before, period.kind)}`
      ];
    }
    const moved = share(period[field], before[field]);
    if (moved === null) return [null];
    const verdict = judge(period, before);
    const was = `last year ${money(before[field], currency)}`;
    if (Math.abs(moved) < LEVEL) return [`About the same, ${was}`];
    const words = `${moved > 0 ? "▲" : "▼"} ${percent(Math.abs(moved))}, ${was}`;
    return [words, verdict === "same" ? null : moved > 0 ? "good" : "bad"];
  }
  function basis(period, before) {
    if (!before) return null;
    const days = span(period);
    if (before.basis === "before") return `${days}. No numbers from a year earlier in this file.`;
    const open2 = before.openDays === period.openDays ? "" : ` Open ${period.openDays} days, last year ${before.openDays}.`;
    const [plain2, even] = [share(period.revenue, before.revenue), share(period.revenue, before.weekdays)];
    const weekdays = period.kind !== "week" && before.weekdays > 0 && Math.abs(plain2 - even) >= 0.02 ? ` On the same weekdays: ${even > 0 ? "+" : "−"}${percent(Math.abs(even))}.` : "";
    const chance = judge(period, before) === "same" && Math.abs(plain2) >= LEVEL;
    return `${days}, beside ${span(before)}.${open2}${weekdays}${chance ? " A difference like this can be chance." : ""}`;
  }
  function periodPicker(shop2, chosen, onChange) {
    const kinds = [
      ["week", "Week"],
      ["month", "Month"],
      ["quarter", "Quarter"]
    ].map(([kind, words]) => {
      const input = make("input", { type: "radio", name: "kind", value: kind, checked: kind === chosen.kind });
      input.addEventListener("change", () => onChange(kind, 0, "[name=kind]:checked"));
      return make("label", null, input, make("span", null, words));
    });
    const list = shop2.periods(chosen.kind).reverse();
    const select = make(
      "select",
      { "aria-label": "Which one" },
      list.map(
        (p, i) => make(
          "option",
          { value: i, selected: i === chosen.back },
          `${periodName(p, chosen.kind)}${p.partial ? " so far" : ""}`
        )
      )
    );
    select.addEventListener("change", () => onChange(chosen.kind, Number(select.value), ".picker select"));
    return make(
      "div",
      { class: "picker" },
      make("fieldset", { class: "switch" }, make("legend", { class: "unseen" }, "Show by"), kinds),
      select
    );
  }
  var link = (page, words) => make("a", { class: "go", href: `#${page}`, "data-page": page }, words);
  var legend = (...entries) => make(
    "p",
    { class: "legend" },
    entries.map(
      ([kind, colour, words]) => make("span", null, make("i", { class: kind, style: `--colour:${colour}` }), words)
    )
  );

  // src/pages/products.js
  var SHOWN = 10;
  function finding(goods2, before) {
    const known = goods2.filter((g) => g.profit !== null);
    if (!known.length) return { title: "What sells", product: goods2[0] };
    const changes = goods2.filter((g) => g.change !== null);
    const total = changes.reduce((all2, g) => all2 + g.change, 0);
    const all = known.reduce((sum6, g) => sum6 + g.profit, 0);
    if (before?.basis === "last year" && Math.abs(total) > all * 0.05) {
      const first = [...changes].sort((a, b) => total < 0 ? a.change - b.change : b.change - a.change)[0];
      if (first.change / total >= 0.3)
        return {
          title: `${first.name} ${total < 0 ? "lost" : "gained"} the most gross profit`,
          product: first
        };
    }
    return { title: `${known[0].name} earns the most`, product: known[0] };
  }
  function facts(shop2, product, period, before) {
    const { currency } = shop2.settings;
    const year = shop2.between(shop2.known - 89, shop2.known);
    const lately = shop2.products(year).find((p) => p.name === product.name);
    const gone = shop2.stock.filter((item) => item.emptyDays > 0 && family(item.name) === product.name);
    const rise = dearer(shop2).find((r) => r.name === product.name);
    const list = [];
    if (product.sold)
      list.push([money(product.revenue / Math.max(1, product.kept), currency, true), "average price"]);
    if (product.profit !== null && product.sold)
      list.push([money(product.profit / Math.max(1, product.kept), currency, true), "gross profit on each"]);
    if (before?.basis === "last year")
      list.push([count(product.kept), `sold, less returns. Last year ${count(product.keptBefore)}`]);
    else list.push([count(product.kept), "sold, less returns"]);
    if (lately?.returned && lately.sold >= 20)
      list.push([percent(lately.returned / lately.sold), "came back in the last 90 days"]);
    for (const item of gone.slice(0, 2))
      list.push([
        item.name.slice(product.name.length + 2) || "Sold out",
        `sold out for ${many(item.emptyDays, "day")}`,
        "bad"
      ]);
    if (rise) list.push([`+${percent(rise.share)}`, `cost since ${dayMonth(rise.since)}`, "bad"]);
    return make(
      "dl",
      { class: "facts" },
      list.map(
        ([value, words, tone]) => make("div", null, make("dt", null, words), make("dd", { class: tone || null }, value))
      )
    );
  }
  function productsPage(shop2, state2, refresh2) {
    const { currency } = shop2.settings;
    const period = shop2.periods(state2.kind).at(-1 - state2.back);
    const before = shop2.compare(period);
    const goods2 = shop2.products(period, before);
    const first = goods2.length ? finding(goods2, before) : null;
    const head = make(
      "div",
      { class: "head" },
      make(
        "div",
        null,
        make("h2", null, first?.title ?? "Nothing was sold in this time"),
        make("p", { class: "soft" }, basis(period, before))
      ),
      periodPicker(shop2, state2, (kind, back, focus) => refresh2({ kind, back }, focus))
    );
    if (!goods2.length) return [head];
    const top = Math.max(...goods2.map((g) => g.revenue), 1);
    const topChange = Math.max(...goods2.map((g) => Math.abs(g.change ?? 0)), 1);
    const compared = goods2.some((g) => g.change !== null);
    const than = before?.basis === "last year" ? "Change on last year" : "Change on the time before";
    const chosen = goods2.find((g) => g.name === state2.product) ?? first.product;
    const shown = state2.all ? goods2 : goods2.slice(0, SHOWN);
    if (!shown.includes(chosen)) shown.push(chosen);
    const everything = goods2.reduce((all, g) => all + (g.profit ?? 0), 0);
    const rows = shown.map(
      (g) => make(
        "li",
        { class: g === chosen ? "chosen" : null },
        make(
          "button",
          {
            type: "button",
            "aria-pressed": String(g === chosen),
            onclick: () => refresh2({ product: g.name }, "li.chosen button")
          },
          g.name
        ),
        live((width) => earned(g, top, width), "bar"),
        make("b", null, g.profit === null ? "Cost unknown" : money(g.profit, currency)),
        make("span", { class: "margin" }, g.margin === null ? "–" : percent(g.margin)),
        compared && live((width) => changeBar(g.change ?? 0, topChange, width), "change"),
        compared && make(
          "span",
          { class: "moved" },
          g.isNew ? "New" : g.change === null ? "–" : signed(g.change, currency),
          !g.isNew && make("i", null, before.basis === "last year" ? " on last year" : " on the time before")
        )
      )
    );
    return [
      head,
      card(
        "eight tall",
        "Products by gross profit",
        `${money(everything, currency)} in all. Choose a product to see more of it.`,
        legend(["block", COLOURS.green, "Gross profit"], ["block", COLOURS.grey, "Cost of the goods"]),
        make(
          "div",
          { class: `goods${compared ? "" : " plain"}` },
          make(
            "div",
            { class: "goods-head", "aria-hidden": "true" },
            make("span", null, "Product"),
            make("span", null, "Net sales"),
            make("span", null, "Gross profit"),
            make("span", null, "Margin"),
            compared && make("span", null, than)
          ),
          make("ol", null, rows)
        ),
        goods2.length > SHOWN && make(
          "button",
          { type: "button", class: "more", onclick: () => refresh2({ all: !state2.all }, ".more") },
          state2.all ? "Show fewer" : `Show all ${goods2.length}`
        )
      ),
      make(
        "div",
        { class: "four stack" },
        card(
          "side",
          chosen.name,
          before && chosen.change !== null && Math.abs(chosen.change) >= 1 ? `Gross profit ${chosen.change < 0 ? "down" : "up"} ${money(Math.abs(chosen.change), currency)}${share(chosen.kept, chosen.keptBefore) === null ? "" : `, ${many(Math.abs(chosen.kept - chosen.keptBefore), "piece")} ${chosen.kept < chosen.keptBefore ? "fewer" : "more"} sold`}` : null,
          chosen.profit !== null && make("h3", null, "Gross profit by month"),
          chosen.profit !== null && live((width) => monthLine(shop2.trend(chosen.name), currency, width)),
          facts(shop2, chosen, period, before)
        )
      )
    ];
  }

  // src/pages/sales.js
  var SHOWN2 = { week: 13, month: 13, quarter: 6 };
  function addUp(period, to) {
    const list = [];
    for (let day = period.from; day <= to; day++) list.push((list.at(-1) ?? 0) + (period.days.get(day) ?? 0));
    return list;
  }
  function whyCard(shop2, period, before) {
    const { currency } = shop2.settings;
    const list = reasons(period, before);
    if (!list) return null;
    const total = period.profit - before.profit;
    if (Math.abs(total) < before.profit * 0.02) return null;
    const gone = shop2.stock.filter((item) => item.emptyDays > 6).sort((a, b) => b.emptyDays - a.emptyDays)[0];
    const missing = total < 0 && gone && period.to === shop2.known ? `Part of it can be missing goods: ${gone.name} has been sold out for ${many(gone.emptyDays, "day")}.` : null;
    return card(
      "four",
      reasonsTitle(list, total),
      `Gross profit was ${money(before.profit, currency)} last year, now ${money(period.profit, currency)}`,
      live(
        (width) => differences(
          list,
          { name: "In all", note: "gross profit", value: total },
          before.profit * 0.1,
          currency,
          width
        )
      ),
      missing && make("p", { class: "note" }, missing),
      link("products", "See which products")
    );
  }
  var roughly = (value, currency) => money(Number(value.toPrecision(value < 1e3 ? 1 : 2)), currency);
  function runningCard(shop2, period, before) {
    const { currency } = shop2.settings;
    const now = addUp(period, period.to);
    const usable = before?.basis === "last year";
    const back = period.from - before?.from;
    const then = usable ? addUp(shop2.between(before.from, period.ends - back), period.ends - back) : null;
    const gap = then && now.at(-1) - then[now.length - 1];
    const rest = then && then.at(-1) - then[now.length - 1];
    const title = !then ? "Net sales, added up" : Math.abs(gap) < then[now.length - 1] * 0.02 ? "Level with last year" : `${money(Math.abs(gap), currency)} ${gap > 0 ? "ahead of" : "behind"} last year`;
    const note = then && period.partial ? `The days after ${dayMonth(period.to)} brought ${money(rest, currency)} last year. The same again makes about ${roughly(now.at(-1) + rest, currency)} by ${dayMonth(period.ends)}.` : "Added up day by day";
    return card(
      "six",
      title,
      note,
      then && legend(["line", COLOURS.green, "This year"], ["line dashed", COLOURS.dark, "Last year"]),
      live((width) => runningTotal(period, now, then, currency, width))
    );
  }
  function costsCard(shop2, period) {
    const found = shop2.afterCosts(period);
    if (!found) return null;
    const { currency } = shop2.settings;
    const cash = (value) => money(value, currency);
    const { costs, left, paidOn } = found;
    const name = periodName(period, period.kind);
    const title = !period.partial ? left >= 0 ? `${cash(left)} left after all costs` : `${cash(-left)} short after all costs` : left >= 0 ? `The bills of ${name} are paid since ${dayMonth(paidOn)}` : `${cash(-left)} more pays the bills of ${name}`;
    const steps = [
      ["Gross profit", cash(period.profit)],
      period.wasted > 0 && ["Thrown away", `−${cash(period.wasted)}`],
      ...costs.map((cost) => [cost.name, `−${cash(cost.amount)}`]),
      [
        period.partial ? "So far" : "Left",
        left < 0 ? `−${cash(-left)}` : cash(left),
        left >= 0 ? "good" : period.partial ? "open" : "bad"
      ]
    ].filter(Boolean);
    return card(
      "twelve",
      title,
      `The sheet Costs, for the whole ${period.kind}. Tax on the profit is not taken off.`,
      make(
        "dl",
        { class: "steps" },
        steps.map(
          ([what, value, tone]) => make(
            "div",
            { class: tone && "end" },
            make("dt", null, what),
            make("dd", { class: tone || null }, value)
          )
        )
      )
    );
  }
  function rhythmCard(shop2) {
    const rhythm = shop2.rhythm();
    if (!rhythm) return null;
    const { currency } = shop2.settings;
    const best = rhythm.weekdays.reduce((top, day, i, all) => day.value > all[top].value ? i : top, 0);
    return card(
      "six",
      `${WEEKDAYS[best]} is the best day`,
      "Average of the last 12 weeks, also when another time is chosen",
      make("h3", null, "Net sales by weekday"),
      live(
        (width) => fewColumns(weekdayColumns(rhythm.weekdays, currency), "Net sales by weekday", width, 118)
      ),
      rhythm.hours && make("h3", null, "Receipts by hour"),
      rhythm.hours && live((width) => fewColumns(hourColumns(rhythm.hours, 3), "Receipts by hour", width, 92))
    );
  }
  function numbersTable(shop2, kind) {
    const { currency } = shop2.settings;
    const list = shop2.periods(kind).reverse().slice(0, 60);
    const whole = (value) => money(value, currency);
    const wasted = list.some((p) => p.wasted);
    return make(
      "details",
      { class: "card twelve" },
      make("summary", null, "All numbers, for the bookkeeper"),
      table(
        "All numbers",
        [
          [{ week: "Week", month: "Month", quarter: "Quarter" }[kind], ""],
          ["Days open", "number"],
          ["Net sales", "number"],
          ["Refunds in it", "number"],
          ["Cost of goods sold", "number"],
          ["Gross profit", "number"],
          ["Margin", "number"],
          ...wasted ? [["Thrown away", "number"]] : [],
          ["Goods bought", "number"]
        ],
        list.map((p) => [
          periodName(p, kind) + (p.partial ? `, to ${plainDate(p.to)}` : ""),
          String(p.openDays),
          whole(p.revenue),
          whole(p.refunded),
          whole(p.cost),
          whole(p.profit),
          percent(p.margin),
          ...wasted ? [whole(p.wasted)] : [],
          whole(p.spent)
        ])
      ),
      make(
        "p",
        { class: "soft" },
        "Net sales are after refunds. Gross profit is net sales less the cost of the goods that were sold, before waste, wages and rent. Goods bought are what the suppliers were paid in that time, so they do not belong to the sales beside them."
      )
    );
  }
  function salesPage(shop2, state2, refresh2) {
    const { currency } = shop2.settings;
    const all = shop2.periods(state2.kind);
    const end = state2.back < SHOWN2[state2.kind] ? all.length : all.length - state2.back + 3;
    const start = Math.max(0, end - SHOWN2[state2.kind]);
    const list = all.slice(start, end).map((period2) => ({ period: period2, before: shop2.compare(period2) })).map(({ period: period2, before: before2 }) => ({ period: period2, before: before2?.basis === "last year" ? before2 : null }));
    const chosen = all.length - 1 - state2.back - start;
    const period = all[all.length - 1 - state2.back];
    const before = shop2.compare(period);
    const usable = before?.basis === "last year";
    const each = (p) => p.revenue / Math.max(1, p.receipts);
    const choose = (i, focus) => refresh2({ back: all.length - 1 - start - i }, focus && ".period[aria-pressed=true]");
    const marginMoved = usable && Math.round((period.margin - before.margin) * 100);
    const why = whyCard(shop2, period, before);
    return [
      make(
        "div",
        { class: "head" },
        make(
          "div",
          null,
          make("h2", null, salesTitle(period, before, state2.kind)),
          make("p", { class: "soft" }, basis(period, before))
        ),
        periodPicker(shop2, state2, (kind, back, focus) => refresh2({ kind, back }, focus))
      ),
      tiles(
        tile("Net sales", money(period.revenue, currency), ...against("revenue", period, before, currency)),
        tile("Gross profit", money(period.profit, currency), ...against("profit", period, before, currency)),
        tile(
          "Gross margin",
          percent(period.margin),
          period.costKnown < 0.995 ? `Cost known for ${percent(period.costKnown)} of sales` : usable && (marginMoved ? `Last year ${percent(before.margin)}` : "The same as last year")
        ),
        period.receipts !== null && tile("Receipts", count(period.receipts), usable && `Last year ${count(before.receipts)}`),
        period.receipts !== null && tile(
          "Average receipt",
          money(each(period), currency, true),
          usable && `Last year ${money(each(before), currency, true)}`
        )
      ),
      card(
        why ? "eight" : "twelve",
        `Net sales by ${state2.kind}`,
        "Choose a column to see that time.",
        list.some((entry) => entry.before) && legend(["block", COLOURS.green, "Chosen"], ["line", COLOURS.ink, "Same days last year"]),
        live((width) => {
          const fit = Math.max(6, Math.floor((width - 48) / 19));
          const from = Math.max(0, Math.min(chosen, list.length - fit));
          return salesColumns(
            list.slice(from, from + Math.max(fit, 1)),
            chosen - from,
            state2.kind,
            currency,
            width,
            (i, focus) => choose(i + from, focus)
          );
        })
      ),
      why,
      costsCard(shop2, period),
      runningCard(shop2, period, before),
      rhythmCard(shop2),
      numbersTable(shop2, state2.kind)
    ];
  }

  // src/advice-words.js
  var and = (list) => list.length < 2 ? list.join("") : `${list.slice(0, -1).join(", ")} and ${list.at(-1)}`;
  var clock = (hour) => `${hour % 12 || 12} ${hour < 12 ? "am" : "pm"}`;
  var goods = (value, item) => weighed(item.unit) ? `${number(value)} ${item.unit} of ${item.name}` : `${number(value)} × ${item.name}`;
  function writers({ settings: { currency } }) {
    const cash = (value) => money(value, currency);
    const exact = (value) => money(value, currency, true);
    const sign = exact(0).replace("0.00", "");
    const tiny = (value) => value < 0.095 ? `${sign}${Number(value.toPrecision(2))}` : exact(value);
    return {
      cash,
      exact: tiny,
      price: (value) => Number.isInteger(value) ? cash(value) : tiny(value),
      /** One piece out of a sum, with a third decimal when the sum would not work out without it. */
      each(cost, pieces) {
        const value = cost / pieces;
        const works = Math.round(Math.round(value * 100) / 100 * pieces) === Math.round(cost);
        return works ? tiny(value) : `${sign}${value.toFixed(3)}`;
      }
    };
  }
  function orderDay(shop2) {
    let day = shop2.start;
    while (day < shop2.start + 7 && ![1, 2, 3, 4].some((weeks) => shop2.open.days.has(day - 7 * weeks))) day++;
    return day;
  }
  var LIMIT = "We only have last year to compare.";
  function pace({ lastYear, single, beside: { now, then, from, to }, slower, expected }) {
    const start = `${number(lastYear)} sold in the same weeks last year${single ? `, without one sale of ${number(single)}` : ""}.`;
    const who = `From ${dayMonth(from)} to ${dayMonth(to)} ${slower ? "it" : "the other sizes and colours"} sold`;
    return expected >= lastYear ? `${start} ${who} about as many as last year or more (${count(now)}, was ${count(then)}).` : `${start} ${who} ${count(now)}, last year ${count(then)}: ${number(lastYear)} × ${count(now)} ÷ ${count(then)} makes ${expected}.`;
  }
  function leftOff2(card2, shop2, arrives) {
    const { cash, price, each } = writers(shop2);
    const { goods: list, cost, till, half, kept } = card2;
    const it = list.length === 1 ? "it" : "them";
    const weeks = Math.round(list[0].gap / 7);
    const single = list.find((g) => g.single);
    const here = list.every((g) => g.item.onHand <= 0) ? "none are left" : `you have ${and(list.map((g) => `${amount(Math.max(0, g.item.onHand), g.item.unit)}${it === "it" ? "" : ` of ${g.item.name}`}`))}`;
    const missed = list.map(
      (g) => `${it === "it" ? "" : `${g.item.name} `}on ${and(g.missed.slice(-2).map(dayMonth))}`
    );
    const why = (g) => {
      const pack = g.amount !== g.expected && g.pack > 1 ? ` You buy in ${number(g.pack)}s.` : "";
      return `${g.lastYear === null ? `At the pace it sold before it ran out, ${g.expected} in ${weeks} weeks.` : pace(g)}${pack}`;
    };
    return {
      title: `Order ${and(list.map((g) => goods(g.amount, g.item)))}`,
      step: `First look on your shelf. By your records ${here}. The latest deliveries came without ${it}: ${missed.join("; ")}.`,
      figures: [
        ["Costs", cash(cost)],
        ["If all sell, you keep", cash(kept), "before rent and wages"],
        half >= cost ? ["If half sell", "The order is paid", `${cash(half)} in the till`] : ["If half sell", cash(cost - half), "still to come back"]
      ],
      question: `Did you stop ${it}, or is an order on its way?${single ? ` And will the customer who took ${number(single.single)} last year come again?` : ""}`,
      limit: list.some((g) => g.lastYear === null) ? "We can’t compare these weeks with last year." : LIMIT,
      answers: [
        ["ordered", "I’ll order"],
        ["enough", "Already here or coming"],
        ["never", `I stopped ${it}`]
      ],
      sums: [
        [
          "Arrives",
          dayMonth(arrives),
          `Meant to last ${weeks} weeks${list[0].lastYear === null ? "" : ", until the next delivery"}`
        ],
        ...list.map((g) => [g.item.name, number(g.amount), why(g)]),
        ["Cost", cash(cost), and(list.map((g) => `${number(g.amount)} × ${each(g.cost, g.amount)}`))],
        [
          "If all sell",
          cash(till),
          `${and(list.map((g) => `${number(g.amount)} × ${price(g.price)}`))}. Minus the cost: ${cash(kept)}`
        ],
        [
          "If half sell",
          cash(half),
          and(list.map((g) => `${number(Math.floor(g.amount / 2))} × ${price(g.price)}`))
        ],
        ["At 30% off", cash(till * 0.7 - cost), "You keep this if all of it sells at sale prices"]
      ],
      check: `Look again on ${dayMonth(card2.check)}.`
    };
  }
  function bigDay(card2, shop2) {
    const { cash, exact, price, each } = writers(shop2);
    const { item, event, product, need, cost, kept, missed, single } = card2;
    const unit = (value) => amount(value, item.unit);
    const days = `${dayMonth(event.lastDate - event.days + 1)} to ${dayMonth(event.lastDate)}`;
    const pack = item.pack > 1 ? item.pack : 0;
    const without = single ? ` That leaves out one sale of ${number(single)}: will that customer come again?` : "";
    const goes = item.keeps === null || item.keeps < 30;
    return {
      title: `Order ${goods(card2.amount, item)} for ${event.name}`,
      step: `First count what you have. By your records it is ${unit(item.onHand)}. Last year, ${days}, ${card2.only && !single ? `you sold ${number(product.pieces)} × ${product.name}. That takes ${unit(need)}.` : `you used ${unit(need)}.`}${without}`,
      figures: [
        ["Costs", cash(cost)],
        card2.only && [`If ${number(missed)} more sell, you keep`, cash(kept), "before rent and wages"],
        goes ? ["If none sell, you lose", cash(cost)] : ["If none sell", "They keep", `${cash(cost)} on your shelf`]
      ].filter(Boolean),
      question: card2.gap && card2.gap <= event.days + 3 ? `A delivery comes about every ${many(card2.gap, "day")}. Is the next one ordered, and is it this big?` : "Is a delivery already coming?",
      limit: LIMIT,
      answers: [
        ["ordered", "I’ll order"],
        ["enough", "Already here or coming"]
      ],
      sums: [
        [
          "Needed",
          unit(need),
          card2.only && !single ? `${number(product.pieces)} × ${product.name}, ${unit(product.each)} each` : `Used ${days}`
        ],
        ["Missing", unit(card2.short), `${unit(need)} minus ${unit(item.onHand)}`],
        [
          "Order",
          unit(card2.amount),
          `${pack ? `You buy in ${number(pack)}s. ` : ""}Counted another number? Take your count from ${number(need)} and round up${pack ? ` to whole ${number(pack)}s` : ""}.`
        ],
        ["Cost", cash(cost), `${number(card2.amount)} × ${each(cost, card2.amount)}`],
        card2.only && [
          "You keep",
          cash(kept),
          `${number(missed)} × ${price(product.price)} = ${cash(card2.till)}, minus the order${card2.others > 5e-3 ? ` and ${number(missed)} × ${exact(card2.others)} of other goods` : ""}${missed < product.pieces ? `. What you have makes the other ${number(product.pieces - missed)}` : ""}`
        ],
        card2.lately && [
          "This month so far",
          number(card2.lately.now),
          `${product.name}. Last year ${number(card2.lately.then)} on the same days`
        ]
      ].filter(Boolean),
      check: `Count what is left when you close on ${dayMonth(event.date)}. None left: you may have run out early, so order more next year. Much left: order less next year.`
    };
  }
  function dearer2(card2, shop2) {
    const { cash, exact, price } = writers(shop2);
    const { product } = card2;
    const left = product && product.price - product.goods;
    return {
      title: `Ask ${card2.supplier}: is ${exact(card2.now)} the price from now on?`,
      step: `${card2.name} cost ${exact(card2.was)} a ${card2.unit || "piece"}. Since ${dayMonth(card2.since)}, ${many(card2.bills, "delivery", "deliveries")} came at ${exact(card2.now)}.${left > 0 ? ` One ${product.name} at ${price(product.price)} still leaves ${cash(left)} after paying for the goods.` : ""}${left <= 0 ? ` At ${price(product.price)}, one ${product.name} no longer pays for its goods.` : ""}`,
      figures: [
        ["Each", `+${exact(card2.now - card2.was)}`, `${percent(card2.share)} more`],
        ["At today’s sales", cash(card2.inFourWeeks), "more every four weeks"]
      ],
      question: "Did they say why, and until when?",
      answers: [
        ["asked", "I’ve asked"],
        ["never", "I know, it’s fine"]
      ],
      sums: []
    };
  }
  var WORDS = { "left off": leftOff2, "big day": bigDay, dearer: dearer2 };
  function cardWords(card2, shop2) {
    const day = orderDay(shop2);
    const words = WORDS[card2.kind](card2, shop2, day + card2.lead);
    return {
      ...words,
      when: card2.lead ? `Order on ${shortDate(day)}, here ${shortDate(day + card2.lead)}` : null
    };
  }
  function nothingWords(shop2, { stale, unchecked }, { usual, ordered }) {
    const { cash } = writers(shop2);
    if (stale)
      return {
        title: `Your sales stop on ${dayMonth(shop2.known)}`,
        step: "Add the newest sales and deliveries first. Until then there is no advice here."
      };
    const month = shop2.periods("month").at(-1);
    const before = shop2.compare(month);
    const yearAgo = before?.basis === "last year" && before.revenue > 0 ? before : null;
    const change = yearAgo ? month.revenue / yearAgo.revenue - 1 : 0;
    const shut = yearAgo && Math.abs(month.openDays - yearAgo.openDays) > 2;
    const title = ordered ? "Nothing else is as big as that" : unchecked.length ? "Nothing found in what I could check" : usual ? "No big decision today, just the usual list" : "Nothing needs doing this week";
    const level = Math.abs(change) < 0.05 ? "About level" : `${percent(Math.abs(change))} ${change > 0 ? "more" : "less"}`;
    const beside = yearAgo ? `, ${cash(yearAgo.revenue)} on the same days last year. ${shut ? `Open on ${month.openDays} days, last year on ${yearAgo.openDays}` : level}.` : ". We can’t compare with last year yet.";
    return {
      title,
      step: `${cash(month.revenue)} net sales this month${beside}`,
      unchecked: unchecked.length ? `I couldn’t check ${and(unchecked)}.` : null
    };
  }
  function questionWords(quiet, shop2) {
    const { cash, exact } = writers(shop2);
    const { days, empty, each, from, to } = quiet;
    const part = from < 12 ? "morning" : from >= 17 ? "evening" : "afternoon";
    const when = `${WEEKDAYS[quiet.first]} to ${WEEKDAYS[quiet.last]}`;
    const hours = days * (to - from);
    return {
      title: `Is anyone paid only to keep the shop open from ${clock(from)} to ${clock(to)}, ${when}?`,
      step: `On ${empty} of the last ${days} such ${part}s nobody bought anything. After paying for the goods, you keep about ${exact(each)} an hour then. Would the customers of those hours come at another time? Your file can’t tell, so ask them first.`,
      answers: [
        ["nobody", "Nobody extra"],
        ["paid", "Someone is paid"]
      ],
      sums: [
        [
          `${days} ${part}s`,
          `${count(hours)} hours`,
          `${when}, ${plainDate(quiet.since)} to ${plainDate(shop2.known)}`
        ],
        ["Kept", exact(each), `an hour: ${cash(quiet.kept)} after paying for the goods ÷ ${count(hours)}`],
        ["Whole shop", exact(quiet.usual), `an hour: ${cash(quiet.total)} ÷ ${count(quiet.open)} open hours`]
      ],
      check: `Compare ${exact(each)} with one hour’s pay. That time may also be used for other work.`
    };
  }
  function answerWords(card2, given, shop2) {
    const { exact } = writers(shop2);
    return {
      ordered: `This page orders nothing, so please send this to the supplier. From ${dayMonth(card2.check ?? 0)} it says what came of it.`,
      enough: `If it is already here, add the delivery or a count to your file. This is quiet ${card2.kind === "big day" ? `until ${dayMonth(card2.event.date)}` : "for five weeks"}.`,
      never: "This will not be suggested again.",
      asked: "This is quiet for four weeks.",
      nobody: "Then there is nothing to change. The question comes back in a year.",
      paid: `Those hours leave ${exact(card2.each ?? 0)} each to pay someone.`
    }[given];
  }
  function orderMessage(list) {
    const suppliers = [...new Set(list.map((g) => g.item.supplier))];
    return suppliers.map((name) => {
      const lines2 = list.filter((g) => g.item.supplier === name).map((g) => goods(g.amount, g.item));
      return [name ? `${name}: please send` : "Please send", ...lines2].join("\n");
    }).join("\n\n");
  }
  function payWords(quiet, pay, shop2) {
    const { cash } = writers(shop2);
    const hours = (quiet.last - quiet.first + 1) * (quiet.to - quiet.from);
    const week = (pay - quiet.each) * hours;
    if (week <= 0) return "Then those hours pay for themselves. Nothing to change.";
    return `Then those ${hours} hours cost you about ${cash(week)} a week. Try it before you decide: for two weeks, ask everyone who comes then whether an earlier time would do. If most say yes, close earlier for a month and look at the sales again.`;
  }
  function outcomeWords({ given, item, bought, cost, sold, till }, shop2) {
    const { cash } = writers(shop2);
    const said = `On ${dayMonth(given.day)} you wanted to order ${item.name}.`;
    if (!bought) return `${said} Your file shows no delivery since then. Did it come?`;
    const start = `${said} You bought ${number(bought)} for ${cash(cost)}`;
    if (sold === null) return `${start}. Now you have ${amount(Math.max(0, item.onHand), item.unit)}.`;
    const result = till >= cost ? `${cash(till - cost)} more than they cost` : `${cash(cost - till)} still to come back`;
    return `${start} and sold ${number(sold)} since they came: ${cash(till)} in the till, ${result}.`;
  }

  // src/advice.js
  var MONTH = 28;
  var HOURS = 2;
  var WORTH = 0.1;
  var sum3 = (list, value) => list.reduce((total, entry) => total + value(entry), 0);
  var key2 = (text3) => text3.toLowerCase();
  var soldAs = (shop2, name) => shop2.lines.filter((r) => key2(shop2.fullName(r.product, r.option)) === key2(name));
  function usersOf(shop2, item, from, to) {
    const found = /* @__PURE__ */ new Map();
    for (const row of shop2.lines.filter((r) => r.date >= from && r.date <= to)) {
      const name = shop2.fullName(row.product, row.option);
      const recipe = shop2.recipeOf(row.product, row.option);
      const part = recipe.find((p) => p.item === key2(item.name));
      if (!part) continue;
      if (!found.has(name)) {
        const costOf = (p) => (shop2.stock.find((s) => key2(s.name) === p.item)?.cost ?? 0) * p.amount;
        const price = soldAs(shop2, name).at(-1).price;
        found.set(name, { name, pieces: 0, each: part.amount, price, goods: sum3(recipe, costOf) });
      }
      found.get(name).pieces += row.quantity;
    }
    return [...found.values()].sort((a, b) => b.pieces * b.each - a.pieces * a.each);
  }
  function leftOff3(shop2) {
    const groups = /* @__PURE__ */ new Map();
    for (const item of shop2.stock.filter((i) => i.forgotten && i.order && !answered(shop2, "order", i.name))) {
      const { price } = soldAs(shop2, item.name).at(-1) ?? {};
      const { amount: amount2, cost } = item.order;
      if (!price || amount2 * price - cost < cost * WORTH) continue;
      const rhythm = `${item.lead}/${Math.round(item.forgotten.gap / 7)}`;
      if (!groups.has(rhythm)) groups.set(rhythm, []);
      groups.get(rhythm).push({ ...item.forgotten, item, price, amount: amount2, cost });
    }
    const cards = [...groups.values()].map((group) => {
      const goods2 = group.sort((a, b) => b.amount * b.price - a.amount * a.price).slice(0, 3);
      const cost = sum3(goods2, (g) => g.cost);
      const till = sum3(goods2, (g) => g.amount * g.price);
      return {
        kind: "left off",
        topic: "order",
        about: goods2.map((g) => g.item.name),
        goods: goods2,
        cost,
        till,
        half: sum3(goods2, (g) => Math.floor(g.amount / 2) * g.price),
        kept: till - cost,
        lead: goods2[0].item.lead,
        check: Math.max(...goods2.map((g) => g.to))
      };
    });
    return cards.sort((a, b) => b.kept - a.kept)[0] ?? null;
  }
  function soFar(shop2, name) {
    const { from, to } = shop2.periods("month").at(-1);
    const sold = (first, last) => sum3(
      soldAs(shop2, name).filter((r) => r.date >= first && r.date <= last),
      (r) => r.quantity
    );
    const { date, month, year } = parts(from);
    const start = makeDay(year - 1, month, date);
    const then = sold(start, start + to - from);
    return start >= shop2.firstSale && then > 0 ? { now: sold(from, to), then } : null;
  }
  function bigDay2(shop2) {
    const { event } = shop2;
    const cards = shop2.stock.filter((item) => item.order?.event && item.order.event.decides && !answered(shop2, "order", item.name)).map((item) => {
      const users = usersOf(shop2, item, event.lastDate - event.days + 1, event.lastDate);
      const { amount: amount2, cost, event: big } = item.order;
      const [product] = users;
      const short = big.lastYear - item.onHand;
      if (!product || short <= 0 || item.onHand >= big.lastYear * 0.6) return null;
      const missed = Math.min(product.pieces, Math.ceil(short / product.each - 0.01));
      const others = product.goods - product.each * item.cost;
      return {
        kind: "big day",
        topic: "order",
        about: [item.name],
        item,
        event,
        product,
        lately: soFar(shop2, product.name),
        only: users.length < 3,
        // flour goes into everything, so it is not tied to one product
        need: big.lastYear,
        single: big.single,
        short,
        missed,
        amount: amount2,
        cost,
        others,
        till: missed * product.price,
        kept: missed * (product.price - others) - cost,
        // the pieces to spare are paid for too
        lead: item.lead,
        gap: usualGap(shop2.items.get(key2(item.name)), shop2.known),
        check: event.date + 1
      };
    }).filter((card2) => card2 && card2.kept >= card2.cost * WORTH);
    return cards.sort((a, b) => b.kept - a.kept)[0] ?? null;
  }
  function priceRise2(shop2) {
    const rise = dearer(shop2).find((r) => r.bills > 1 && r.supplier && !answered(shop2, "price", r.name));
    if (!rise) return null;
    const item = shop2.stock.find((i) => i.rise && family(i.name) === rise.name);
    const [product] = usersOf(shop2, item, shop2.known - MONTH + 1, shop2.known);
    return {
      ...rise,
      kind: "dearer",
      topic: "price",
      about: [rise.name],
      unit: item.unit,
      product,
      kept: rise.inFourWeeks
    };
  }
  function quietHours(shop2) {
    const hours = shop2.rhythm()?.hours;
    if (!hours || hours.length < 6) return null;
    const since = shop2.known - 83;
    const rows = shop2.lines.filter((r) => r.date >= since && r.time !== null);
    const times = /* @__PURE__ */ new Map();
    for (const r of rows) times.set(r.date, (times.get(r.date) ?? /* @__PURE__ */ new Set()).add(r.time));
    const allDays = [...times.keys()];
    if ([...times.values()].filter((set) => set.size >= 3).length < allDays.length / 2) return null;
    const left = (list) => sum3(list, (r) => r.total - r.cost);
    const open2 = allDays.length * hours.length;
    const usual = left(rows) / open2;
    const found = [];
    for (const [first, last] of [
      [0, 3],
      [4, 6]
    ])
      for (const from of [hours[0].hour, hours.at(-1).hour + 1 - HOURS]) {
        const inside = (day) => weekday(day) >= first && weekday(day) <= last;
        const days = allDays.filter(inside).length;
        const sold = rows.filter((r) => inside(r.date) && r.time >= from && r.time < from + HOURS);
        const empty = days - new Set(sold.map((r) => r.date)).size;
        const each = left(sold) / (days * HOURS);
        const closed = !sold.some((r) => r.date > shop2.known - MONTH);
        if (closed || days < 30 || each > usual * 0.4 || empty / days < 0.15) continue;
        const about = [`${first}-${from}`];
        found.push({
          ...{ kind: "quiet hours", topic: "hours", about, first, last, from, to: from + HOURS, since },
          ...{ days, empty, each, kept: left(sold), usual, total: left(rows), open: open2 }
        });
      }
    const card2 = found.sort((a, b) => a.each - b.each)[0];
    return card2 && !answered(shop2, "hours", card2.about[0]) ? card2 : null;
  }
  function advice(shop2) {
    const stale = shop2.settings.today - shop2.known > 6;
    if (stale) return { stale, unchecked: [], cards: [], question: null };
    const month = shop2.between(shop2.known - MONTH + 1, shop2.known);
    const floor = month.openDays ? month.profit / month.openDays / 2 : 0;
    const dated = [bigDay2(shop2), leftOff3(shop2)].filter(Boolean).sort((a, b) => b.kept - a.kept);
    const busy = shop2.event && shop2.event.date - shop2.start < 7;
    const cards = [...dated, busy ? null : priceRise2(shop2)].filter((card2) => card2 && card2.kept > floor);
    const unchecked = [
      !shop2.lines.some((r) => r.known) && "orders: the sheet Purchases does not name the goods sold",
      shop2.known - 364 - 60 < shop2.firstSale && "big days and seasons: the sales go back less than 14 months",
      !shop2.lines.some((r) => r.time !== null) && "quiet hours: the sales have no times"
    ].filter(Boolean);
    return { stale, unchecked, cards, question: quietHours(shop2) };
  }
  function outcomes(shop2) {
    return allAnswers(shop2).filter((a) => a.given === "ordered" && a.until < shop2.known).flatMap((given) => {
      const item = shop2.stock.find((s) => s.name === given.name);
      if (!item) return [];
      const { bought } = shop2.items.get(key2(item.name));
      const bills = bought.filter((r) => r.date > given.day && r.date <= shop2.known);
      const from = Math.min(...bills.map((r) => r.date));
      const rows = soldAs(shop2, item.name).filter((r) => r.date >= from);
      return {
        given,
        item,
        bought: sum3(bills, (r) => r.amount),
        cost: sum3(bills, (r) => r.cost),
        sold: soldAs(shop2, item.name).length ? sum3(rows, (r) => r.quantity) : null,
        till: sum3(rows, (r) => r.total)
      };
    });
  }

  // src/pages/next.js
  var facts2 = (rows) => rows.map(
    ([name, value, note]) => make(
      "div",
      null,
      make("dt", null, name),
      make("dd", null, make("b", null, value), note && make("span", null, note))
    )
  );
  var sums = (rows, check) => rows.length > 0 && make(
    "details",
    { class: "sums" },
    make("summary", null, "Show the sums"),
    make("dl", null, facts2(rows)),
    make("p", { class: "soft" }, check)
  );
  var buttons = (list, onAnswer) => make(
    "div",
    { class: "answers" },
    list.map(
      ([given, words]) => make("button", { type: "button", class: "more", onclick: () => onAnswer(given, words) }, words)
    )
  );
  var textButton = (words, onclick) => make("button", { type: "button", class: "undo", onclick }, words);
  var BLOCKED = "This browser does not let the page remember that, so the card stays.";
  var results = (shop2, refresh2) => outcomes(shop2).map((outcome) => {
    const done = () => {
      forget(shop2, outcome.given);
      refresh2({ said: null });
    };
    return make("p", { class: "answered" }, outcomeWords(outcome, shop2), " ", textButton("OK", done));
  });
  function yourAnswers(shop2, refresh2) {
    const list = allAnswers(shop2).filter((a) => a.until >= shop2.known);
    if (!list.length) return null;
    const line2 = (given) => {
      const undo = () => {
        forget(shop2, given);
        refresh2({ said: null }, ".answers button");
      };
      const what = given.topic === "hours" ? "Quiet hours" : given.name;
      return make("li", null, `${what}: ${given.words}, ${dayMonth(given.day)} `, textButton("Undo", undo));
    };
    return make(
      "details",
      { class: "sums given" },
      make("summary", null, `Your answers (${list.length})`),
      make("ul", null, list.map(line2)),
      make("p", { class: "soft" }, "Only this browser remembers them.")
    );
  }
  function message(list) {
    const text3 = orderMessage(list);
    const copy = async ({ currentTarget: button }) => {
      try {
        await navigator.clipboard.writeText(text3);
        button.textContent = "Copied";
      } catch {
        button.textContent = "Please select and copy the text";
      }
    };
    return [make("pre", null, text3), textButton("Copy", copy)];
  }
  function payBox(quiet, shop2) {
    const result = make("p", { role: "status" });
    const work = ({ target }) => {
      const pay = Number(target.value.replace(",", "."));
      result.textContent = pay > 0 ? payWords(quiet, pay, shop2) : "";
    };
    const box2 = make("input", { type: "text", inputmode: "decimal", size: 6, oninput: work });
    return [make("label", null, `One hour’s pay, all costs in (${shop2.settings.currency}) `, box2), result];
  }
  function response({ card: card2, given }, shop2, refresh2) {
    const undo = () => {
      for (const name of card2.about) forget(shop2, { topic: card2.topic, name });
      refresh2({ said: null }, ".answers button");
    };
    return make(
      "div",
      { class: "answered said", tabindex: -1 },
      make("p", { role: "status" }, answerWords(card2, given, shop2), " ", textButton("Undo", undo)),
      given === "ordered" && message(card2.goods ?? [card2]),
      given === "paid" && payBox(card2, shop2)
    );
  }
  function nextCard(shop2, state2, refresh2) {
    const found = advice(shop2);
    const [card2] = found.cards;
    const respond = (about) => (given, words) => {
      if (answer(shop2, about, given, words)) refresh2({ said: { card: about, given } }, ".said");
      else refresh2({ said: "blocked" }, ".said");
    };
    const parts2 = [
      state2.said === "blocked" ? make("p", { class: "answered said", role: "status", tabindex: -1 }, BLOCKED) : state2.said && response(state2.said, shop2, refresh2)
    ];
    const head = (words) => [
      make("p", { class: "eyebrow" }, "What to do next", words.when && make("span", null, words.when)),
      make("h2", null, words.title),
      make("p", null, words.step)
    ];
    if (card2) {
      const words = cardWords(card2, shop2);
      parts2.push(
        head(words),
        make("dl", { class: "bet" }, facts2(words.figures)),
        make("p", { class: "ask" }, words.question, words.limit && make("span", null, ` ${words.limit}`)),
        buttons(words.answers, respond(card2)),
        sums(words.sums, words.check)
      );
    } else {
      const ordered = state2.said?.given === "ordered";
      const words = nothingWords(shop2, found, { usual: todoList(shop2).length > 0, ordered });
      parts2.push(head(words), words.unchecked && make("p", { class: "soft" }, words.unchecked));
      if (found.question) {
        const asked = questionWords(found.question, shop2);
        parts2.push(
          make("h3", { class: "later" }, "One question, no hurry"),
          make("p", null, make("b", null, asked.title)),
          make("p", null, asked.step),
          buttons(asked.answers, respond(found.question)),
          sums(asked.sums, asked.check)
        );
      }
    }
    const element = make(
      "section",
      { class: "card seven next" },
      results(shop2, refresh2),
      parts2,
      yourAnswers(shop2, refresh2)
    );
    return { card: card2, element };
  }

  // src/season.js
  var AHEAD = 210;
  var SOON = 150;
  var QUIET = 60;
  var sum4 = (list, value) => list.reduce((total, entry) => total + value(entry), 0);
  var key3 = (text3) => text3.toLowerCase();
  function seasonEnd(items, start) {
    const sold = (day) => sum4(items, (item) => Math.max(0, item.used.get(day - 364) ?? 0));
    const days = Array.from({ length: AHEAD }, (_, i) => sold(start + i));
    const total = sum4(days, (amount2) => amount2);
    if (total < 10 || sum4(days.slice(-QUIET), (amount2) => amount2) > total * 0.03) return null;
    let [end, so] = [-1, 0];
    while (so < total * 0.95) so += days[++end];
    return end <= SOON ? start + end : null;
  }
  function seasonEnds(shop2) {
    const { start, firstSale: first, known, open: open2 } = shop2;
    if (start - 364 < first) return [];
    const groups = /* @__PURE__ */ new Map();
    for (const item of shop2.stock) {
      const name = family(item.name);
      groups.set(name, [...groups.get(name) ?? [], item]);
    }
    const found = [];
    for (const [name, stock] of groups) {
      const items = stock.map((item) => shop2.items.get(key3(item.name)));
      const here = sum4(stock, (item) => Math.max(0, item.onHand));
      const end = here > 0 ? seasonEnd(items, start) : null;
      if (end === null) continue;
      const selling = items.filter((_, i) => !stock[i].emptyDays);
      const { now, then } = bothYears(selling, known - 41, known, { open: open2, first });
      const pace2 = then < 30 ? 1 : Math.min(1, now / then);
      const parts2 = stock.map((item, i) => {
        let sales = 0;
        for (let day = start; day <= end; day++) sales += items[i].used.get(day - 364) ?? 0;
        const left = Math.floor(Math.max(0, item.onHand - sales * pace2));
        return { name: item.name.slice(name.length + 2), sales: sales * pace2, left, worth: left * item.cost };
      });
      found.push({
        name,
        end,
        here,
        unit: stock[0].unit,
        sales: sum4(parts2, (part) => part.sales),
        left: sum4(parts2, (part) => part.left),
        worth: sum4(parts2, (part) => part.worth),
        parts: parts2.filter((part) => part.left > 0)
      });
    }
    return found.sort((a, b) => b.worth - a.worth);
  }

  // src/pages/stock.js
  var DAYS2 = 28;
  var SHOWN3 = 10;
  var byNeed = (shop2) => {
    const orders = toOrder(shop2);
    const rest = shop2.stock.filter((item) => !orders.includes(item) && (item.onHand !== 0 || item.use > 0)).sort((a, b) => b.minus - a.minus || a.daysLeft - a.lead - (b.daysLeft - b.lead) || b.value - a.value);
    return [...orders, ...rest];
  };
  function advice2(item, shop2) {
    const { currency, today } = shop2.settings;
    if (item.minus) return ["Count it", "more was used than bought"];
    const said = item.order && answered(shop2, "order", item.name);
    if (said) return [`You said: ${said.words}`, dayMonth(said.day)];
    if (!item.order) {
      const worth = item.lots.reduce((all, lot) => all + (lot.past ? lot.amount : lot.tooMuch ?? 0), 0) * item.cost;
      if (worth > 0.5 && item.soon.length) return ["Use it up", `${money(worth, currency)} may be left over`];
      return ["", ""];
    }
    const { order } = item;
    const when = order.by <= today ? "now" : `by ${shortDate(order.by)}`;
    const why = order.event ? `${order.event.name}, last year ${amount(order.event.lastYear, "")}` : `here about ${dayMonth(order.arrives)} · ${money(order.cost, currency)}`;
    const old = item.lots.findLast((lot) => lot.tooMuch > 0.05);
    const after = old && item.spoils > 0.5 ? `, for after ${dayMonth(old.bestBefore)}` : "";
    return [
      `Order ${amount(order.amount, item.unit)}${after}`,
      `${when}${order.parts ? ", in two deliveries" : ""} · ${why}`
    ];
  }
  var orderLegend = (shop2) => legend(
    ["block", COLOURS.dark, "Lasts"],
    ["block", COLOURS.red, "Too short"],
    ...shop2.stock.some((item) => item.spoils > 0) ? [["block", COLOURS.amber, "Not sold before its date"]] : [],
    ["upright", COLOURS.ink, "A delivery takes this long"]
  );
  function whyThis({ order, unit }, event) {
    const { kind, expected, short, daily, days, here, pack } = order.reason;
    const packs = pack > 1 ? `, bought in ${number(pack)}s` : "";
    if (kind === "left off") return `${number(expected)} should sell before the next delivery${packs}`;
    if (kind === "big day") return `${amount(short, unit)} missing for ${event.name}${packs}`;
    return `${amount(daily * 7, unit)} a week, for ${many(days, "day")}, less ${amount(here, unit)} here${packs}`;
  }
  var listCard = (orders) => make(
    "details",
    { class: "sums list" },
    make("summary", null, "The order as a message to each supplier"),
    message(orders.map((item) => ({ item, amount: item.order.amount })))
  );
  function orderList(shop2, limit, reasons2 = false) {
    const list = byNeed(shop2).slice(0, limit);
    const orders = toOrder(shop2);
    return make(
      "ul",
      { class: "runway" },
      list.map((item) => {
        const [what, why] = advice2(item, shop2);
        const picture = live((width) => runway(item, DAYS2, width), "bar");
        addTip(picture, item.name, [
          [amount(Math.max(0, item.onHand), item.unit), "here"],
          item.use > 0 && [
            item.sellingDays < 15 ? `${amount(item.use * 7, item.unit)} a week` : `${amount(item.use, item.unit)} a day`,
            "usual use"
          ],
          [many(item.lead, "day"), "to deliver"]
        ]);
        return make(
          "li",
          null,
          make(
            "div",
            { class: "name" },
            make("b", null, item.name),
            make(
              "span",
              null,
              `${amount(Math.max(0, item.onHand), item.unit)} here${item.supplier ? ` · ${item.supplier}` : ""}`
            )
          ),
          picture,
          make(
            "span",
            { class: `lasts${item.daysLeft < item.lead && item.use > 0 ? " bad" : ""}` },
            lasts(item),
            item.daysLeft > 0 && item.spoils > 0.5 && make("small", null, "then too old")
          ),
          make(
            "div",
            { class: "advice" },
            make("b", null, what),
            make("span", null, why),
            reasons2 && orders.includes(item) && make("span", null, whyThis(item, shop2.event))
          )
        );
      })
    );
  }
  function sizesCard(shop2) {
    const groups = /* @__PURE__ */ new Map();
    for (const item of shop2.stock) {
      const at = item.name.lastIndexOf(", ");
      if (at < 0) continue;
      const name = item.name.slice(0, at);
      if (!groups.has(name)) groups.set(name, []);
      groups.get(name).push([item.name.slice(at + 2), item]);
    }
    const several = [...groups].filter(([, list]) => list.length > 2 && list.some(([, item]) => item.use > 0));
    if (several.length < 2) return null;
    const gone = several.flatMap(([, list]) => list.filter(([, item]) => item.emptyDays > 0)).length;
    return card(
      "side",
      gone ? `${many(gone, "size")} sold out` : "No size is sold out",
      "Pieces here, by size",
      make(
        "ul",
        { class: "sizes" },
        several.map(
          ([name, list]) => make(
            "li",
            null,
            make("span", null, name),
            list.map(
              ([size, item]) => make(
                "span",
                { class: `size${item.emptyDays ? " none" : item.order ? " few" : ""}` },
                make("i", null, size),
                make("b", null, String(Math.max(0, item.onHand)))
              )
            )
          )
        )
      )
    );
  }
  var lines = (list) => make(
    "ul",
    { class: "lines" },
    list.map(
      ([name, value, note, tone]) => make(
        "li",
        null,
        make("b", null, name),
        make("b", { class: tone || null }, value),
        make("span", null, note)
      )
    )
  );
  function clearCard(shop2) {
    const { currency } = shop2.settings;
    const over = leftOver(shop2).map(({ item, lot, worth }) => [
      item.name,
      money(lot.past ? lot.amount * lot.cost : worth, currency),
      lot.past ? `${amount(lot.amount, item.unit)} to be used by ${dayMonth(lot.bestBefore)}` : `${amount(lot.tooMuch, item.unit)} will not sell by ${shortDate(lot.bestBefore)}`,
      "bad"
    ]);
    const named = new Set(over.map(([name]) => name));
    const slow = resting2(shop2, "slow").filter((g) => !named.has(g.name)).map((g) => [g.name, money(g.value, currency), `${amount(g.onHand, g.unit)} that hardly sell`]);
    const season = resting2(shop2, "season").map((g) => [
      g.name,
      money(g.value, currency),
      `${amount(g.onHand, g.unit)}. Keep: sales start in ${nameOfMonth(g.month)}`
    ]);
    const list = [...over, ...slow, ...season];
    if (!list.length) return null;
    return card(
      "side at-clear",
      over.length || slow.length ? "Use up or clear" : "Waiting for the season",
      "Cost of the goods",
      lines(list.slice(0, 5))
    );
  }
  function seasonCard(shop2) {
    const { currency } = shop2.settings;
    const list = seasonEnds(shop2);
    if (!list.length) return null;
    const [first] = list;
    const part = ({ name, left }) => name ? `${name} ${left}` : null;
    return card(
      "side",
      first.left ? `About ${amount(first.left, first.unit)} of ${first.name} may be left over` : "No sale needed before the season ends",
      "Goods that stop selling soon, at the pace of this year",
      lines(
        list.slice(0, 4).map((g) => [
          g.name,
          g.left ? money(g.worth, currency) : `${amount(g.here, g.unit)} here`,
          g.left ? [
            `${amount(g.left, g.unit)} of ${number(Math.round(g.here))} left after ${dayMonth(g.end)}, at cost`,
            g.parts.slice(0, 4).map(part).filter(Boolean).join(" · ")
          ].filter(Boolean).join(". ") : `Customers for about ${number(Math.round(g.sales))} until ${dayMonth(g.end)}`,
          g.left ? "bad" : null
        ])
      )
    );
  }
  function wasteCard(shop2) {
    const { currency } = shop2.settings;
    const list = shop2.losses(shop2.known - 90, shop2.known);
    if (!list.length) return null;
    const total = list.reduce((all, l) => all + l.cost, 0);
    const rest = list.slice(4).reduce((all, l) => all + l.cost, 0);
    const shown = [...list.slice(0, 4), ...rest ? [{ name: "Others", cost: rest }] : []];
    return card(
      "side",
      list.length > 1 && list[0].cost > total * 0.3 ? `${list[0].name}: ${percent(list[0].cost / total)} of the waste` : "Thrown away",
      `${money(total, currency)} thrown away in 13 weeks`,
      make(
        "ul",
        { class: "bars" },
        shown.map(
          (l) => make(
            "li",
            null,
            make("span", null, l.name, l.reason && make("em", null, ` ${l.reason.toLowerCase()}`)),
            make("b", null, money(l.cost, currency)),
            make("i", { style: `width:${(l.cost / list[0].cost * 100).toFixed(1)}%` })
          )
        )
      )
    );
  }
  function dearerCard(shop2) {
    const { currency } = shop2.settings;
    const list = dearer(shop2);
    if (!list.length) return null;
    return card(
      "side at-dearer",
      `${list[0].name} cost ${percent(list[0].share)} more`,
      "Supplier prices against two to six months ago",
      lines(
        list.slice(0, 3).map((r) => [
          r.name,
          `${money(r.was, currency, true)} → ${money(r.now, currency, true)}`,
          `since ${dayMonth(r.since)}, about ${money(r.inFourWeeks, currency)} more every four weeks`
        ])
      )
    );
  }
  function stockPage(shop2, state2, refresh2) {
    const { currency } = shop2.settings;
    const { stock, known } = shop2;
    const total = stock.reduce((all, item) => all + item.value, 0);
    const daily = stock.reduce((all, item) => all + item.use * item.cost, 0);
    const orders = toOrder(shop2);
    const slow = resting2(shop2, "slow").reduce((all, g) => all + g.value, 0);
    const minus = stock.filter((item) => item.minus).length;
    const [now, before] = [shop2.between(known - 27, known), shop2.between(known - 55, known - 28)];
    const wasteShare = (p) => p.cost + p.wasted > 0 ? p.wasted / (p.cost + p.wasted) : 0;
    const list = byNeed(shop2);
    const late = orders.filter((o) => o.order.late).length;
    return [
      tiles(
        tile(
          "To order",
          orders.length ? money(orderCost(orders), currency) : "Nothing",
          many(orders.length, "item") + (orders.some((o) => o.order.event) ? `, with ${shop2.event.name}` : "")
        ),
        tile(
          "Goods in stock, at cost",
          money(total, currency),
          minus ? `${many(minus, "item")} must be counted first` : daily > 0 && `Enough for about ${many(Math.round(total / daily), "day")}`,
          minus ? "bad" : null
        ),
        slow > 0 && tile("Hardly sells", money(slow, currency), `${percent(slow / total)} of the stock`),
        shop2.between(0, known).wasted > 0 && tile(
          "Thrown away in 4 weeks",
          money(now.wasted, currency),
          `${(100 * wasteShare(now)).toFixed(1)}% of goods used, before ${(100 * wasteShare(before)).toFixed(1)}%`
        )
      ),
      card(
        "eight tall",
        late ? `${many(late, "item")} ${late === 1 ? "runs" : "run"} out before a delivery can come` : orders.length ? `${many(orders.length, "item")} to order` : "Nothing runs out before a delivery",
        `How long the goods last, from today to ${DAYS2} days. Orders already on the way are not in the file.`,
        orderLegend(shop2),
        orderList(shop2, state2.allStock ? list.length : Math.max(SHOWN3, orders.length), true),
        orders.length > 0 && listCard(orders),
        list.length > SHOWN3 && make(
          "button",
          { type: "button", class: "more", onclick: () => refresh2({ allStock: !state2.allStock }, ".more") },
          state2.allStock ? "Show fewer" : `Show all ${list.length}`
        )
      ),
      make(
        "div",
        { class: "four stack" },
        sizesCard(shop2),
        clearCard(shop2),
        seasonCard(shop2),
        dearerCard(shop2),
        wasteCard(shop2)
      )
    ];
  }

  // src/pages/today.js
  var LEVELS = { now: "Now", soon: "Soon", look: "Check" };
  function todayPage(shop2, state2, refresh2) {
    const { currency } = shop2.settings;
    const day = shop2.between(shop2.known, shop2.known);
    const yearAgo = shop2.between(shop2.known - 364, shop2.known - 364);
    const weeks = shop2.periods("week").slice(-8).map((period) => ({ period, before: shop2.compare(period) })).map(({ period, before: before2 }) => ({ period, before: before2?.basis === "last year" ? before2 : null }));
    const week = weeks.at(-1);
    const month = shop2.periods("month").at(-1);
    const before = shop2.compare(month);
    const orders = toOrder(shop2);
    const next = nextCard(shop2, state2, refresh2);
    const todo = todoList(shop2, next.card);
    const small = weeks.length > 2;
    return [
      next.element,
      card(
        "five",
        next.card ? "Also on the list" : "The usual list",
        null,
        todo.length ? make(
          "ol",
          { class: "todo" },
          todo.map(
            ({ level, page, title, note, part }) => make(
              "li",
              null,
              make("span", { class: `mark ${level}` }, LEVELS[level]),
              make(
                "div",
                null,
                make("a", { href: `#${page}`, "data-page": page, "data-part": part ?? null }, title),
                make("span", null, note)
              )
            )
          )
        ) : make("p", null, "Nothing else is urgent.")
      ),
      tiles(
        tile(
          shortDate(shop2.known),
          money(day.revenue, currency),
          yearAgo.revenue > 0 ? `Same ${WEEKDAYS[weekday(shop2.known)]} last year ${money(yearAgo.revenue, currency)}` : "The last day with sales"
        ),
        tile(
          "Net sales this month",
          money(month.revenue, currency),
          ...against("revenue", month, before, currency)
        ),
        tile(
          "Gross profit this month",
          money(month.profit, currency),
          ...against("profit", month, before, currency)
        ),
        tile(
          "To order",
          orders.length ? money(orderCost(orders), currency) : "Nothing",
          orders.length ? `${many(orders.length, "item")}${next.card?.cost ? `, with the ${next.card.about.length > 1 ? next.card.about.length : "one"} above` : ""}` : "No goods run out soon"
        )
      ),
      small && card(
        "five",
        weekTitle(week.period, week.before),
        "Net sales by week. Choose a column to see more.",
        week.before && legend(["line", COLOURS.ink, "Same week last year"]),
        live(
          (width) => salesColumns(weeks, weeks.length - 1, "week", currency, width, (i) => {
            refresh2({ kind: "week", back: weeks.length - 1 - i });
            location.hash = `${location.hash.split("/")[0] || "#"}/sales`;
          })
        )
      ),
      card(
        small ? "seven" : "twelve",
        orders.length ? "What to order" : "What runs out first",
        `How long the goods last. ${orders.length > 4 ? `The first 4 of ${orders.length}.` : ""}`,
        orderLegend(shop2),
        orderList(shop2, 4),
        link("stock", "All goods")
      )
    ];
  }

  // src/dashboard.js
  var PAGES = {
    today: { name: "Today", build: todayPage },
    sales: { name: "Sales", build: salesPage },
    products: { name: "Products", build: productsPage },
    stock: { name: "Stock", build: stockPage }
  };
  var isPage = (name) => Object.hasOwn(PAGES, name);
  var shop;
  var notes = {};
  var state = {};
  function refresh(change = {}, focus = null) {
    Object.assign(state, change);
    const box2 = byId("dashboard");
    box2.className = `page ${state.page}`;
    box2.replaceChildren(...PAGES[state.page].build(shop, state, refresh).filter(Boolean));
    if (!focus) return;
    const back = () => box2.querySelector(focus)?.focus({ preventScroll: true });
    requestAnimationFrame(() => requestAnimationFrame(back));
  }
  function showPage(page) {
    if (!shop) return;
    refresh({ page, said: null });
    document.title = `${PAGES[page].name}: ${shop.settings.name}`;
    for (const tab of document.querySelectorAll("#tabs a")) {
      if (tab.dataset.page === page) tab.setAttribute("aria-current", "page");
      else tab.removeAttribute("aria-current");
    }
  }
  function fileNotes() {
    const { changes = [], questions = [] } = notes;
    const { odd, rowsRead } = shop;
    const parts2 = [];
    if (odd.length) {
      parts2.push(
        make("h3", null, `${many(odd.length, "row")} to check`),
        shortTable(
          "Rows to check",
          [
            ["Sheet", ""],
            ["Row", "number"],
            ["What looks odd", ""]
          ],
          odd.map((o) => [o.sheet, o.row === null ? "–" : String(o.row), o.why]),
          10
        )
      );
    }
    if (questions.length) {
      parts2.push(
        make("h3", null, `${many(questions.length, "question")} for the owner`),
        table(
          "Questions for the owner",
          [
            ["Sheet", ""],
            ["Question", ""],
            ["Used until answered", ""]
          ],
          questions
        )
      );
    }
    if (changes.length) {
      parts2.push(
        make("h3", null, "Tidied before this file was made"),
        table(
          "Tidied before this file was made",
          [
            ["Sheet", ""],
            ["What", ""],
            ["Times", "number"],
            ["Before", ""],
            ["After", ""]
          ],
          changes.map((row) => [row[0], row[1], count(Number(row[2])), row[3], row[4]].map(String))
        )
      );
    }
    const open2 = odd.length ? `, ${many(odd.length, "row")} to check` : questions.length ? `, ${many(questions.length, "question")} for the owner` : "";
    return make(
      "details",
      null,
      make("summary", null, `About this file: ${count(rowsRead)} rows${open2}`),
      make(
        "p",
        { class: "soft" },
        shop.settings.tax ? `${percent(shop.settings.tax)} sales tax was taken out of the prices.` : "Prices are used as they are. If sales tax (VAT) is in them, write its rate on the sheet Settings."
      ),
      parts2.length ? parts2 : make("p", null, "Every row could be read.")
    );
  }
  function showShop(newShop, newNotes, page) {
    shop = newShop;
    notes = newNotes ?? {};
    state = { kind: "month", back: 0 };
    const { name, today } = shop.settings;
    byId("shop-name").textContent = name;
    byId("shop-date").textContent = shop.old > 45 ? `Numbers up to ${plainDate(today)}` : `${longDate(today)}${shop.known < today ? `. Sales up to ${plainDate(shop.known)}` : ""}`;
    byId("about").replaceChildren(fileNotes());
    showPage(page);
  }

  // src/numbers.js
  var HOURS_FROM = 84;
  var sum5 = (list, value) => list.reduce((total, entry) => total + value(entry), 0);
  var key4 = (text3) => text3.toLowerCase();
  var fullName = (product, option) => option ? `${product}, ${option}` : product;
  function makeRecipes(shop2) {
    const recipes = /* @__PURE__ */ new Map();
    for (const line2 of shop2.recipes) {
      const name = key4(fullName(line2.product, line2.option));
      if (!recipes.has(name)) recipes.set(name, []);
      recipes.get(name).push({ item: key4(line2.item), amount: line2["amount for one"] });
    }
    return (product, option) => {
      const name = key4(fullName(product, option));
      return recipes.get(name) ?? recipes.get(key4(product)) ?? [{ item: name, amount: 1 }];
    };
  }
  function oddRows(shop2, stock, items, today) {
    const odd = [];
    const listed = new Map(shop2.products.map((p) => [key4(fullName(p.product, p.option)), p]));
    const costs = new Map(
      [...items].map(([name, item]) => [
        name,
        middle(item.bought.filter((r) => r.amount).map((r) => r.cost / r.amount))
      ])
    );
    const seen = /* @__PURE__ */ new Set();
    for (const row of shop2.sales) {
      const name = fullName(row.product, row.option);
      const product = listed.get(key4(name));
      const add = (why) => odd.push({ sheet: "Sales", row: row.row, why: `${name}: ${why}` });
      if (row.date > today) add("the date is in the future");
      if (listed.size && !product) add("not in the sheet Products");
      else if (product?.price && Math.abs(row.price / product.price - 1) > 0.5)
        add("the price is far from the usual one");
      if (row.receipt) {
        const twice = [row.date, row.receipt, name, row.quantity].join("|");
        if (seen.has(twice)) add("may be entered twice");
        seen.add(twice);
      }
    }
    for (const row of shop2.purchases) {
      const times = row.cost / row.amount / costs.get(key4(row.item));
      if (row.date > today)
        odd.push({ sheet: "Purchases", row: row.row, why: `${row.item}: the date is in the future` });
      if (times > 3 || times < 1 / 3)
        odd.push({ sheet: "Purchases", row: row.row, why: `${row.item}: the cost is far from the usual one` });
    }
    for (const entry of stock.filter((s) => s.minus)) {
      const why = `${entry.name}: more was used than bought. Please count it`;
      odd.push({ sheet: "Purchases", row: null, why });
    }
    return [...shop2.skipped, ...odd];
  }
  function knownUntil(days, lastSale, today) {
    let day = lastSale;
    while (day < today && [1, 2, 3, 4].every((weeks) => !days.has(day + 1 - 7 * weeks))) day++;
    return day < today - 6 ? lastSale : day;
  }
  function analyse(shop2) {
    const { settings } = shop2;
    const { today } = settings;
    const past = (rows) => rows.filter((row) => row.date <= today);
    const sales = past(shop2.sales);
    const purchases = past(shop2.purchases);
    const recipeOf = makeRecipes(shop2);
    const items = collectItems(shop2);
    const first = Math.min(...sales.map((r) => r.date), ...purchases.map((r) => r.date), today);
    const firstSale = Math.min(...sales.map((r) => r.date), today);
    const lastSale = Math.max(...sales.map((r) => r.date), firstSale);
    const known = knownUntil(new Set(sales.map((r) => r.date)), lastSale, today);
    const start = known + 1;
    const hasReceipts = sales.some((row) => row.receipt);
    const costs = /* @__PURE__ */ new Map();
    const costAt = (name, day) => {
      const place2 = `${name}|${day}`;
      if (!costs.has(place2)) costs.set(place2, items.has(name) ? costOn(items.get(name), day) : 0);
      return costs.get(place2);
    };
    const lines2 = sales.map((row) => {
      let cost = 0;
      let known2 = true;
      for (const part of recipeOf(row.product, row.option)) {
        const item = items.get(part.item);
        const amount2 = part.amount * row.quantity;
        if (!item?.bought.length) known2 = false;
        if (!item) continue;
        item.used.set(row.date, (item.used.get(row.date) ?? 0) + amount2);
        item.largest.set(row.date, Math.max(item.largest.get(row.date) ?? 0, amount2));
        cost += amount2 * costAt(part.item, row.date);
      }
      const receipt = `${row.date}|${row.receipt || row.row}`;
      return { ...row, receipt, total: row.quantity * row.price, cost, known: known2 };
    });
    const wasteLines = past(shop2.waste).map((row) => ({
      ...row,
      cost: row.amount * costAt(key4(row.item), row.date)
    }));
    for (const item of items.values())
      item.relatives = [...items.values()].filter((other) => family(other.name) === family(item.name));
    const event = nextEvent(
      shop2.events,
      first,
      start,
      Math.max(0, ...[...items.values()].map((item) => item.lead))
    );
    const open2 = { days: new Set(sales.map((row) => row.date)) };
    open2.usual = open2.days.size / (known - firstSale + 1);
    const view = { ...settings, first, start, events: shop2.events, event, open: open2 };
    const stock = [...items.values()].map((item) => describeItem(item, view));
    const groups = new Map(shop2.products.map((p) => [key4(p.product), p.group]));
    function between(from, to) {
      const inside = (row) => row.date >= from && row.date <= to;
      const sold = lines2.filter(inside);
      const knownLines = sold.filter((row) => row.known);
      const [days, receipts] = [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()];
      let refunded = 0;
      for (const row of sold) {
        days.set(row.date, (days.get(row.date) ?? 0) + row.total);
        if (row.quantity > 0) receipts.set(row.receipt, (receipts.get(row.receipt) ?? 0) + row.total);
        else refunded -= row.total;
      }
      const revenue = sum5(sold, (row) => row.total);
      const knownRevenue = sum5(knownLines, (row) => row.total);
      const cost = sum5(knownLines, (row) => row.cost);
      const each = [...(hasReceipts ? receipts : days).values()];
      const average = hasReceipts || !each.length ? 0 : revenue / each.length;
      return {
        from,
        to,
        revenue,
        cost,
        profit: knownRevenue - cost,
        margin: knownRevenue > 0 ? 1 - cost / knownRevenue : 0,
        costKnown: revenue ? knownRevenue / revenue : 1,
        receipts: hasReceipts ? receipts.size : null,
        noise: sum5(each, (value) => (value - average) ** 2),
        // how much chance alone can move the total
        openDays: days.size,
        days,
        refunded,
        spent: sum5(purchases.filter(inside), (row) => row.cost),
        wasted: sum5(wasteLines.filter(inside), (row) => row.cost)
      };
    }
    function periods(kind) {
      const list = [];
      for (let day = first; day <= known; ) {
        const { from, to } = periodOf(day, kind);
        list.push({ kind, ...between(from, Math.min(to, known)), ends: to, partial: to > known });
        day = to + 1;
      }
      return list;
    }
    function compare(period) {
      const back = period.kind === "week" ? (day) => day - 364 : yearBefore;
      if (back(period.from) >= firstSale) {
        const shifted = between(period.from - 364, period.to - 364);
        return {
          basis: "last year",
          weekdays: shifted.revenue,
          ...between(back(period.from), back(period.to))
        };
      }
      const before = periodOf(period.from - 1, period.kind);
      if (before.from < firstSale) return null;
      const length = period.to - period.from;
      return {
        basis: "before",
        ends: before.to,
        ...between(before.from, Math.min(before.from + length, before.to))
      };
    }
    function products(period, before) {
      const found = /* @__PURE__ */ new Map();
      const add = (row, when) => {
        const name = key4(row.product);
        if (!found.has(name)) {
          const empty = () => ({ sold: 0, returned: 0, revenue: 0, cost: 0, known: true });
          found.set(name, {
            name: row.product,
            group: groups.get(name) ?? "",
            now: empty(),
            before: empty()
          });
        }
        const entry = found.get(name)[when];
        if (row.quantity > 0) entry.sold += row.quantity;
        else entry.returned -= row.quantity;
        entry.revenue += row.total;
        entry.cost += row.cost;
        entry.known &&= row.known;
      };
      for (const row of lines2) {
        if (row.date >= period.from && row.date <= period.to) add(row, "now");
        if (before && row.date >= before.from && row.date <= before.to) add(row, "before");
      }
      const profit = (entry) => entry.known ? entry.revenue - entry.cost : null;
      return [...found.values()].map(({ name, group, now, before: then }) => ({
        name,
        group,
        ...now,
        profit: profit(now),
        margin: now.known && now.revenue > 0 ? 1 - now.cost / now.revenue : null,
        change: before && now.known && then.known ? profit(now) - profit(then) : null,
        kept: now.sold - now.returned,
        keptBefore: before ? then.sold - then.returned : null,
        isNew: Boolean(before) && !then.sold
      })).sort((a, b) => (b.profit ?? -Infinity) - (a.profit ?? -Infinity) || b.revenue - a.revenue);
    }
    const trend = (name) => months.slice(-13).map((month) => ({
      ...month,
      profit: sum5(
        lines2.filter((r) => key4(r.product) === key4(name) && r.date >= month.from && r.date <= month.to),
        (row) => row.total - row.cost
      )
    }));
    function rhythm() {
      const from = lastSale - HOURS_FROM + 1;
      if (from < firstSale) return null;
      const recent = between(from, lastSale);
      const weekdays = Array.from({ length: 7 }, () => ({ days: 0, sales: 0, hours: Array(24).fill(0) }));
      for (const [day, total] of recent.days) {
        weekdays[weekday(day)].days++;
        weekdays[weekday(day)].sales += total;
      }
      const seen = /* @__PURE__ */ new Set();
      for (const row of lines2) {
        if (row.date < from || row.time === null || row.quantity <= 0 || seen.has(row.receipt)) continue;
        seen.add(row.receipt);
        weekdays[weekday(row.date)].hours[row.time]++;
      }
      const all = Array.from({ length: 24 }, (_, hour) => sum5(weekdays, (day) => day.hours[hour]));
      const open3 = all.flatMap((count2, hour) => count2 > seen.size / 200 ? [hour] : []);
      const range = open3.length ? [open3[0], open3.at(-1) + 1] : null;
      const hourly = (counts, days) => range && counts.slice(...range).map((count2, i) => ({ hour: range[0] + i, value: count2 / days }));
      return {
        weekdays: weekdays.map(({ days, sales: total }) => ({ days, value: days ? total / days : 0 })),
        hours: hourly(all, recent.openDays)
      };
    }
    function losses(from, to) {
      const found = /* @__PURE__ */ new Map();
      for (const row of wasteLines.filter((r) => r.date >= from && r.date <= to)) {
        if (!found.has(key4(row.item)))
          found.set(key4(row.item), { name: row.item, cost: 0, amount: 0, reasons: /* @__PURE__ */ new Map() });
        const entry = found.get(key4(row.item));
        entry.cost += row.cost;
        entry.amount += row.amount;
        if (row.reason) entry.reasons.set(row.reason, (entry.reasons.get(row.reason) ?? 0) + row.cost);
      }
      return [...found.values()].map((entry) => ({
        ...entry,
        unit: items.get(key4(entry.name)).unit,
        reason: [...entry.reasons].sort((a, b) => b[1] - a[1])[0]?.[0] ?? ""
      })).sort((a, b) => b.cost - a.cost);
    }
    function afterCosts(period) {
      if (!shop2.costs.length || period.kind === "week" || period.from < firstSale) return null;
      const costs2 = shop2.costs.map(({ name, month }) => ({
        name,
        amount: month * (period.kind === "quarter" ? 3 : 1)
      }));
      const all = sum5(costs2, (cost) => cost.amount);
      const earned2 = ({ profit, wasted }) => profit - wasted;
      let paidOn = null;
      for (let day = period.from; day <= period.to && paidOn === null; day++)
        if (earned2(between(period.from, day)) >= all) paidOn = day;
      return { costs: costs2, all, left: earned2(period) - all, paidOn };
    }
    const months = periods("month");
    return {
      settings,
      stock,
      event,
      start,
      known,
      hasReceipts,
      periods,
      compare,
      products,
      trend,
      rhythm,
      losses,
      afterCosts,
      between,
      odd: oddRows(shop2, stock, items, today),
      rowsRead: shop2.sales.length + shop2.purchases.length + shop2.waste.length,
      old: realToday() - today,
      items,
      lines: lines2,
      open: open2,
      firstSale,
      recipeOf,
      fullName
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
    Costs: { cost: "text!", "a month": "number!" },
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
    const places = Object.keys(columns).map((column) => [column, columns[column], head.indexOf(column)]);
    const missing = places.filter(([, kind, place2]) => kind.endsWith("!") && place2 < 0).map(([column]) => column);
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
      for (const [column, kind, place2] of places) {
        const value = place2 < 0 ? null : readers[kind.replace("!", "")](cells[place2]);
        if (kind.endsWith("!") && (value === null || value === "")) complete = false;
        row[column] = value;
      }
      if (complete) result.push(row);
      else skipped.push({ sheet: name, row: row.row, why: "something is empty or not a date or number" });
    });
    return result;
  }
  function readSettings(rows) {
    const found = new Map(rows.map((row) => [same(row[0]), row[1]]));
    const number2 = (name, usual) => {
      const value = found.get(name);
      return typeof value === "number" && value >= 0 ? value : usual;
    };
    return {
      name: tidy(found.get("shop")) || "Your shop",
      currency: tidy(found.get("currency")) || "$",
      today: readDay(found.get("today") ?? "") ?? realToday(),
      warnDays: number2("warn before best-before date (days)", 5),
      slowDays: number2("slow stock after (days)", 60),
      tax: number2("sales tax in prices (%)", 0) / 100,
      priceRise: number2("price rise to mention (%)", 8) / 100
    };
  }
  function readShop({ sheets, dayShift = 0 }) {
    const byName = new Map([...sheets].map(([name, rows]) => [same(name), rows]));
    const problems = NEEDED.filter((name) => !byName.has(same(name))).map(
      (name) => `The file needs a sheet named “${name}”.`
    );
    const skipped = [];
    const read2 = (name) => {
      const rows = byName.has(same(name)) ? readSheet(name, byName.get(same(name)), problems, skipped) : [];
      if (dayShift) {
        for (const row of rows) for (const key5 of ["date", "best before"]) if (row[key5]) row[key5] += dayShift;
      }
      return rows;
    };
    const shop2 = {
      settings: readSettings(byName.get("settings") ?? []),
      sales: read2("Sales"),
      purchases: read2("Purchases"),
      products: read2("Products"),
      items: read2("Items"),
      recipes: read2("Recipes"),
      waste: read2("Waste"),
      counts: read2("Stock counts"),
      events: read2("Events"),
      costs: read2("Costs").map((row) => ({ name: row.cost, month: row["a month"] })),
      skipped
    };
    const { tax } = shop2.settings;
    if (tax) {
      for (const row of [...shop2.sales, ...shop2.products]) if (row.price) row.price /= 1 + tax;
    }
    if (!problems.length && !shop2.sales.length)
      problems.push("The sheet “Sales” has no rows that can be read.");
    if (problems.length) throw Object.assign(new Error(problems.join(" ")), { problems });
    return shop2;
  }

  // src/xlsx.js
  var text2 = (bytes) => new TextDecoder().decode(bytes);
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
      const name = text2(bytes.subarray(at + 46, at + 46 + nameLength));
      files.set(name, async () => {
        const from = start + 30 + view.getUint16(start + 26, true) + view.getUint16(start + 28, true);
        const packed = bytes.subarray(from, from + size);
        return text2(method === 0 ? packed : await inflate(packed));
      });
      at += 46 + nameLength + view.getUint16(at + 30, true) + view.getUint16(at + 32, true);
    }
    return files;
  }
  var SIGNS = { lt: "<", gt: ">", amp: "&", quot: '"', apos: "'" };
  var plain = (xml) => xml.replace(
    /&(?:#x([0-9a-f]+)|#(\d+)|(\w+));/gi,
    (all, hex, number2, name) => hex || number2 ? String.fromCodePoint(parseInt(hex || number2, hex ? 16 : 10)) : SIGNS[name] ?? all
  );
  var attribute = (tag, name) => {
    const found = tag.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`));
    return found && plain(found[1]);
  };
  var allText = (xml) => [...xml.replace(/<rPh[\s\S]*?<\/rPh>/g, "").matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map((m) => plain(m[1])).join("");
  function columnOf(place2) {
    let column = 0;
    for (const letter of place2) {
      if (letter < "A") break;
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
        const kind = attribute(tag, "t");
        const value = body.match(/<v[^>]*>([\s\S]*?)<\/v>/)?.[1];
        const place2 = columnOf(attribute(tag, "r") ?? "");
        const column = place2 < 0 ? row.length : place2;
        if (kind === "inlineStr") row[column] = allText(body);
        else if (value === void 0) continue;
        else if (kind === "s") row[column] = shared[Number(value)];
        else if (kind === "str" || kind === "d") row[column] = plain(value);
        else if (kind !== "e") row[column] = Number(value);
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
  var openKey = null;
  function say(message2, problems = []) {
    const box2 = byId("message");
    box2.hidden = !message2;
    box2.replaceChildren(
      make("p", null, message2 ?? ""),
      problems.length ? make(
        "ul",
        null,
        problems.map((p) => make("li", null, p))
      ) : ""
    );
  }
  var rowsOf = (sheets, name) => (sheets.get(name) ?? []).slice(1).filter((row) => row.length).map((row) => Array.from({ length: 5 }, (_, i) => row[i] ?? ""));
  function address() {
    const [key5, page] = location.hash.slice(1).split("/");
    return { key: SAMPLES.some((s) => s.key === key5) ? key5 : null, page: isPage(page) ? page : "today" };
  }
  async function show(buffer) {
    const book = await readWorkbook(buffer);
    const shop2 = analyse(readShop(book));
    return () => showShop(
      shop2,
      {
        changes: rowsOf(book.sheets, "Changes"),
        questions: rowsOf(book.sheets, "Questions").map(([sheet, , question, used]) => [
          sheet,
          question,
          used
        ])
      },
      address().page
    );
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
  function loadSample(key5) {
    window.shopSamples ??= {};
    if (window.shopSamples[key5]) return window.shopSamples[key5];
    return new Promise((resolve, reject) => {
      const script = make("script", { src: `samples/${key5}.js` });
      script.onload = () => resolve(window.shopSamples[key5]);
      script.onerror = () => {
        script.remove();
        reject(new Error("The sample did not load. Please try again."));
      };
      document.head.append(script);
    });
  }
  async function openSample(key5) {
    byId("files").hidden = false;
    byId("sample").value = key5;
    openKey = key5;
    byId("before").href = `samples/${key5}-before.xlsx`;
    byId("after").href = `samples/${key5}-after.xlsx`;
    byId("compare").href = `cleaning.html#${key5}`;
    await open(async () => {
      const letters = atob(await loadSample(key5));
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
    openKey = "mine";
    byId("sample").value = "";
    byId("files").hidden = true;
    history.replaceState(null, "", `#mine/${address().page}`);
    scrollTo({ top: 0 });
  }
  byId("sample").append(...SAMPLES.map(({ key: key5, name }) => make("option", { value: key5 }, name)));
  byId("sample").addEventListener("change", (event) => {
    if (event.target.value) location.hash = `${event.target.value}/${address().page}`;
  });
  document.addEventListener("click", (event) => {
    const { page, part } = event.target.closest?.("a[data-page]")?.dataset ?? {};
    if (!page || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    location.hash = `${openKey}/${page}`;
    scrollTo({ top: 0 });
    if (part) setTimeout(() => document.querySelector(`.at-${part}`)?.scrollIntoView({ block: "nearest" }), 60);
  });
  addEventListener("hashchange", () => {
    const { key: key5, page } = address();
    if (key5 && key5 !== openKey) openSample(key5);
    else showPage(page);
  });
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
  else openSample(address().key ?? SAMPLES[0].key);
})();
