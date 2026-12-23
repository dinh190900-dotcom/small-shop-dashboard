"""Plain Thread: two tills that overlap for a week, refunds kept apart, and sizes spread over columns."""
import re

from tools import check_costs, drop_repeats, read_costs, read_date, read_number, tidy

SIZES = {"small": "S", "medium": "M", "med": "M", "large": "L", "x-large": "XL"}
SETTINGS = {"Shop": "Plain Thread", "Currency": "€", "Today": "2026-12-20", "Slow stock after (days)": 60, "Price rise to mention (%)": 6}



def from_code(code, styles, colours):
    """TS-WHT-M is a white cotton T-shirt in M."""
    style, colour, *size = code.upper().split("-")
    if style not in styles or colour not in colours:
        return None
    return styles[style]["name"], ", ".join([colours[colour], *size])


def from_words(text, styles, colours, log):
    """'Cotton T-shirt White Medium' is the same thing in words."""
    for style in styles.values():
        for colour in colours.values():
            start = f"{style['name']} {colour}"
            if text.startswith(start):
                size = text[len(start):].strip()
                right = SIZES.get(size.lower(), size.upper())
                if right != size:
                    log.fixed("Sales", "Sizes written in different ways brought to one", size, right)
                return style["name"], ", ".join(filter(None, [colour, right]))
    return None


def read_sales(book, styles, colours, log):
    rows = []
    for number, (when, receipt, code, quantity, price) in enumerate(book["till_export_new"].iter_rows(min_row=2, values_only=True), 2):
        if code == "TEST":
            log.leave_out(("till_export_new", number), "Sales", "Test sales taken out", f"{code}, {price}")
            continue
        product = from_code(code, styles, colours)
        if not product:
            log.ask("Sales", number, f"Receipt {receipt} on {when[:10]} sold {code} for {price}. No product has this code", "left out of the totals")
            log.left_out["till_export_new", number] = "Unknown codes, now a question"
            continue
        day, time = when.split("T")
        log.fixed("Sales", "Product codes turned into names", code, ", ".join(product))
        rows.append((("till_export_new", number), day, time[:5], receipt, product, quantity, price))
    for number, (when, time, receipt, words, quantity, price) in enumerate(book["old till"].iter_rows(min_row=2, values_only=True), 2):
        rows.append((("old till", number), read_date(when, log, "Sales", "month first"), time, f"R{receipt}", from_words(words, styles, colours, log), quantity, price))
    sales = [{"at": at, "date": read_date(day, log, "Sales"), "time": time, "receipt": receipt, "product": product[0], "option": product[1],
              "quantity": quantity, "price": read_number(price, log, "Sales")} for at, day, time, receipt, product, quantity, price in rows]
    sales = drop_repeats(sales, lambda r: (r["date"], r["receipt"], r["product"], r["option"]), log, "Sales",
                         "Sales found in both the old and the new till")
    for number, (when, receipt, code, pieces, money) in enumerate(book["Refunds"].iter_rows(min_row=2, values_only=True), 2):
        name, option = from_code(code, styles, colours)
        log.fixed("Sales", "Refunds brought in as sales below zero", f"{pieces} piece, {money} back", f"{-pieces} piece")
        sales.append({"at": ("Refunds", number), "date": read_date(when, log, "Sales"), "time": "", "receipt": receipt, "product": name, "option": option,
                      "quantity": -pieces, "price": read_number(money, log, "Sales") / pieces})
    return sorted(sales, key=lambda r: int(r["receipt"][1:]))


def read_purchases(book, log):
    _, head, *lines = book["stock in"].iter_rows(values_only=True)
    sizes, rows = head[3:-2], []
    for number, (when, style, colour, *amounts, each, supplier) in enumerate(lines, 3):
        each = read_number(each, log, "Purchases")
        for size, amount in zip(sizes, amounts):
            if amount:
                option = colour if size == "one size" else f"{colour}, {size}"
                log.fixed("Purchases", "Sizes spread over columns turned into one row each", f"{style}, column {size}", f"{style}, {option}")
                rows.append({"at": ("stock in", number), "row": number, "date": read_date(when, log, "Purchases"), "item": f"{style}, {option}", "amount": amount,
                             "cost": round(each * amount, 2), "supplier": supplier, "best_before": None})
    check_costs(rows, log)
    return rows


def clean(book, log):
    styles, colours = {}, dict(book["Colours"].iter_rows(min_row=2, values_only=True))
    for code, name, group, price, supplier, delivery in book["Styles"].iter_rows(min_row=2, values_only=True):
        styles[code] = {"name": name, "group": group, "price": read_number(price, log, "Products"), "supplier": supplier,
                        "lead": int(re.match(r"\d+", delivery)[0])}
    by_name = {s["name"]: s for s in styles.values()}
    purchases, sales = read_purchases(book, log), read_sales(book, styles, colours, log)
    items = list(dict.fromkeys(p["item"] for p in purchases))
    products = []
    for item in items:
        name, option = item.split(", ", 1)
        products.append({"name": name, "option": option, "group": by_name[name]["group"], "price": by_name[name]["price"]})
    return {"settings": SETTINGS, "products": products, "recipes": [], "purchases": purchases, "sales": sales, "waste": [],
            "items": [{"name": item, "unit": "piece", "supplier": by_name[item.split(", ")[0]]["supplier"],
                       "lead": by_name[item.split(", ")[0]]["lead"]} for item in items],
            "costs": read_costs(book["Overheads"], log),
            "events": [(when.date().isoformat(), tidy(what)) for when, what in book["Sales days"].iter_rows(min_row=2, values_only=True)]}
