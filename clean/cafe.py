"""Catnap Coffee: one tab a month, typed by hand, with a total under every day."""
import re

from tools import Names, check_costs, drop_repeats, read_amount, read_costs, read_date, read_number, tidy

SPELLINGS = {
    "Latte": ["late", "cafe latte"],
    "Iced black coffee": ["iced black", "ice black coffe"],
    "Vietnamese iced coffee": ["viet iced coffee", "vietnamese ice coffee", "vn iced coffee"],
    "Iced matcha latte": ["matcha latte", "iced macha latte", "matcha"],
    "Hot chocolate": ["hot choc"],
    "Cinnamon latte": ["cinamon latte", "cinnamon late"],
    "Croissant": ["crossiant", "croisant"],
    "Baked cheesecake": ["cheesecake", "cheese cake"],
    "Cat biscuits": ["biscuits (cat)", "cat biscuit"],
}
SUPPLIERS = {
    "Hill Road Roasters": ["hill rd roasters", "hill road"], "Maple Dairy": ["maple dairy ltd"], "City Wholesale": [],
    "Green Leaf Tea": ["greenleaf"], "Oven Lane Bakery": ["oven lane", "oven ln bakery"],
}
REASONS = {"past its date": "Past its date", "out of date": "Past its date", "expired": "Past its date",
           "spilled": "Spilled", "dropped": "Dropped", "fell": "Dropped", "damaged box": "Damaged box"}
COLUMNS = {"date": "date", "time": "time", "receipt no": "receipt", "rcpt": "receipt", "item": "product",
           "product": "product", "qty": "quantity", "how many": "quantity", "price": "price", "price each": "price"}
SETTINGS = {"Shop": "Catnap Coffee", "Currency": "$", "Today": "2026-12-20", "Warn before best-before date (days)": 5,
            "Slow stock after (days)": 60, "Price rise to mention (%)": 8}
EVENTS = [("2025-12-24", "Christmas"), ("2026-12-24", "Christmas")]


def read_menu(book):
    products, recipes, units, group = [], [], {}, None
    for name, price, parts in book["menu"].iter_rows(min_row=3, max_col=3, values_only=True):
        if not price:
            group = tidy(name).capitalize()
            continue
        products.append({"name": name, "option": "", "group": group, "price": float(price.strip("$"))})
        for part in parts.split(" + "):
            amount, unit, item = re.fullmatch(r"([\d.]+) (\w+) (.+)", part).groups()
            amount, unit = (float(amount) / 1000, {"g": "kg", "ml": "l"}[unit]) if unit in ("g", "ml") else (float(amount), unit)
            units[item] = unit
            recipes.append({"product": name, "option": "", "item": item, "amount": amount})
    return products, recipes, units


def read_sales(book, products, log):
    names = Names([p["name"] for p in products], SPELLINGS, log, "Sales")
    rows, columns = [], None
    for tab in book:
        if not re.fullmatch(r"\w{3} \d{2,4}", tab.title):
            continue
        previous = None
        for number, cells in enumerate(tab.iter_rows(values_only=True), 1):
            if tidy(cells[0]).lower() == "date":
                columns = [COLUMNS.get(tidy(cell).lower()) for cell in cells]
                continue
            if not any(cells):
                continue
            row = dict(zip(columns or [], cells))
            if not row.get("receipt"):
                previous = None  # a total ends the day, so the next date must come from below
                if number > 1:
                    log.leave_out((tab.title, number), "Sales", "Totals written between the sales taken out", tidy(row["product"]))
                continue
            when = read_date(row["date"], log, "Sales") if row["date"] else None
            if not when:
                when = previous
                log.fixed("Sales", "Missing dates taken from the next receipt of the same day", f"(empty), {row['receipt']}", "date filled in")
            previous = when
            rows.append({"at": (tab.title, number), "date": when, "time": row["time"], "receipt": row["receipt"], "product": names.find(row["product"]),
                         "option": "", "quantity": int(read_number(row["quantity"], log, "Sales")),
                         "price": read_number(row["price"], log, "Sales")})
    fill_first_dates(rows)
    return drop_repeats(rows, lambda r: (r["date"], r["receipt"], r["product"]), log, "Sales", "Sales typed twice")


def fill_first_dates(rows):
    """The first sale of a day has no sale of that day before it: take the date below."""
    for row, after in zip(reversed(rows[:-1]), reversed(rows)):
        row["date"] = row["date"] or after["date"]


def read_purchases(book, units, log):
    names = Names(units, {}, log, "Purchases")
    suppliers = Names(SUPPLIERS, SUPPLIERS, log, "Purchases")
    rows = []
    for number, (when, what, amount, paid, who, best) in enumerate(book["Buying"].iter_rows(min_row=3, values_only=True), 3):
        item = names.find(what)
        rows.append({"at": ("Buying", number), "row": number, "date": read_date(when, log, "Purchases"), "item": item,
                     "amount": read_amount(amount, units[item], log, "Purchases"),
                     "cost": read_number(paid, log, "Purchases") if paid else None, "supplier": suppliers.find(who),
                     "best_before": read_date(best, log, "Purchases") if best else None})
    check_costs(rows, log)
    return rows


def read_waste(book, units, log):
    names, rows = Names(units, {}, log, "Waste"), []
    for number, (note,) in enumerate(book["bin"].iter_rows(min_row=2, max_col=1, values_only=True), 2):
        when, amount, item, reason = re.fullmatch(r"([\d/]+): ([\d.]+ ?\w+) (.+), (.+)", note).groups()
        item = names.find(item)
        log.fixed("Waste", "Notes split into date, item, amount and reason", note, REASONS[reason])
        rows.append({"at": ("bin", number), "date": read_date(when, log, "Waste"), "item": item, "amount": read_amount(amount, units[item], log, "Waste"),
                     "reason": REASONS[reason]})
    return rows


def clean(book, log):
    products, recipes, units = read_menu(book)
    items = [{"name": item, "unit": units[item], "supplier": who, "lead": 1 if days == "next day" else int(days.split()[0])}
             for who, item, days in book["suppliers"].iter_rows(min_row=2, values_only=True)]
    return {"settings": SETTINGS, "products": products, "items": items, "recipes": recipes,
            "purchases": read_purchases(book, units, log), "sales": read_sales(book, products, log),
            "waste": read_waste(book, units, log), "costs": read_costs(book["to pay"], log),
            "events": EVENTS}
