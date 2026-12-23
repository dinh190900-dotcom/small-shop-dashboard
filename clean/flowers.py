"""Stem & Ribbon: a sales notebook copied into Excel. A day and a receipt number are written only once."""
import re
from datetime import date, datetime

from tools import Names, check_costs, drop_repeats, read_costs, read_date, read_number, tidy

SPELLINGS = {
    "Rose bouquet": ["roses bouquet", "rose bqt"], "Seasonal bouquet": ["seasonal", "seasonal bqt"],
    "Lily bouquet": ["lillies bouquet", "lily bqt"], "Single rose": ["1 rose"],
    "Tulips, bunch of ten": ["tulips x10", "tulips (10)", "tulips bunch"],
    "Sunflowers, bunch of five": ["sunflowers x5", "sunflowers (5)"], "White orchid in a pot": ["orchid", "white orchid", "orchid pot"],
    "Winter wreath": ["wreath", "xmas wreath"], "Glass vase": ["vase"], "Handwritten card": ["card"], "Ceramic planter": ["planter"],
}
REASONS = {"wilted": "Past its date", "old": "Past its date", "past date": "Past its date", "snapped": "Broken stem", "broken": "Broken"}
WORDS = {"two": 2}
SETTINGS = {"Shop": "Stem & Ribbon", "Currency": "£", "Today": "2026-12-20", "Warn before best-before date (days)": 3,
            "Slow stock after (days)": 45, "Price rise to mention (%)": 10}
FIRST_YEAR = 2025


def year_of(text, after):
    """'Sat 14 Feb' has no year. The book is in order, so it is the first such day from the last one on.
    The weekday must fit too."""
    weekday, day_month = text.split(" ", 1)
    for year in (after.year, after.year + 1):
        when = datetime.strptime(f"{day_month} {year}", "%d %b %Y").date()
        if when >= after and f"{when:%a}" == weekday:
            return when
    raise ValueError(f"No year fits {text!r} after {after}")


def read_quantity(value, each, paid, log):
    if value is None:
        quantity = round(paid / each)
        log.fixed("Sales", "Missing numbers worked out from the amount paid", f"{paid:g} paid at {each:g} each", quantity)
        return quantity
    if value in WORDS:
        log.fixed("Sales", "Numbers written as words", value, WORDS[value])
        return WORDS[value]
    return value


def read_sales(book, products, log):
    names, rows = Names(products, SPELLINGS, log, "Sales"), []
    day, time, receipt = date(FIRST_YEAR, 10, 1), None, None
    for number, (when, clock, slip, sold, how_many, each, paid) in enumerate(book["Sales book"].iter_rows(values_only=True), 1):
        if when == "Day":
            if number > 1:
                log.leave_out(("Sales book", number), "Sales", "Page headings repeated in the list taken out", "Day, Time, No., Sold")
            continue
        if each is None:
            log.leave_out(("Sales book", number), "Sales", "Notes written between the sales taken out", sold)
            continue
        if when:
            day = year_of(when, day)
            log.fixed("Sales", "Dates without a year completed", when, day)
        else:
            log.fixed("Sales", "Empty dates filled from the line above", "(empty)", day)
        if slip:
            time, receipt = clock.replace(".", ":"), slip
        each = read_number(each, log, "Sales")
        rows.append({"at": ("Sales book", number), "date": day, "time": time, "receipt": receipt, "product": names.find(sold), "option": "",
                     "quantity": read_quantity(how_many, each, paid, log), "price": each})
    return rows


def read_purchases(book, items, log):
    names, rows = Names(items, {}, log, "Purchases"), []
    for number, (when, what, packs, bill, keeps, grower) in enumerate(book["deliveries"].iter_rows(min_row=4, values_only=True), 4):
        count, size = map(int, packs.split(" x "))
        log.fixed("Purchases", "Packs multiplied into single pieces", packs, count * size)
        when = read_date(when, log, "Purchases")
        best = None
        if keeps != "-":
            best = date.fromordinal(when.toordinal() + int(keeps.split()[0]))
            log.fixed("Purchases", "“Keeps 7 days” turned into a best-before date", f"{when}, {keeps}", best)
        rows.append({"at": ("deliveries", number), "row": number, "date": when, "item": names.find(what), "amount": count * size,
                     "cost": read_number(bill, log, "Purchases"), "supplier": re.sub(r" \(bill\)$", "", grower), "best_before": best})
    rows = drop_repeats(rows, lambda r: (r["date"], r["item"], r["amount"], r["cost"]), log, "Purchases",
                        "Deliveries entered from the note and again from the bill")
    check_costs(rows, log)
    return rows


def clean(book, log):
    head, *lines = book["what goes in"].iter_rows(values_only=True)
    products = [{"name": tidy(n), "option": "", "group": g, "price": p} for n, g, p, *_ in lines]
    recipes = [{"product": name, "option": "", "item": item, "amount": amount}
               for name, _, _, *amounts in lines for item, amount in zip(head[3:], amounts) if amount]
    items = [dict(zip(("name", "unit", "supplier", "lead"), row)) for row in book["Growers"].iter_rows(min_row=2, values_only=True)]
    item_names = [i["name"] for i in items]
    waste = []
    for when, item, number, why in book["Compost"].iter_rows(min_row=2, values_only=True):
        log.fixed("Waste", "Negative numbers and mixed reasons made regular", f"{number:g}, {why}", REASONS[why])
        waste.append({"date": when.date(), "item": item, "amount": -number, "reason": REASONS[why]})
    events = []
    for (text,) in book["dates"].iter_rows(min_row=2, max_col=1, values_only=True):
        name, when = text.rsplit(" ", 1)
        events.append((read_date(when, log, "Events").isoformat(), name))
    return {"settings": SETTINGS, "products": products, "items": items, "recipes": recipes,
            "purchases": read_purchases(book, item_names, log),
            "sales": read_sales(book, [p["name"] for p in products], log), "waste": waste, "costs": read_costs(book["Bills"], log),
            "events": events}
