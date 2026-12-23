"""Puts real rows of the old and the clean file side by side, for the page “Before and after”: python clean/compare.py"""
import json
from collections import Counter
from datetime import date, datetime

from openpyxl import load_workbook

from run import SAMPLES, clean_shop
from tools import Log, read_number, tidy

NAMES = {"date": "Date", "time": "Time", "receipt": "Receipt", "product": "Product", "option": "Option", "quantity": "Quantity",
         "price": "Price", "item": "Item", "amount": "Amount", "cost": "Cost", "supplier": "Supplier", "best_before": "Best before",
         "reason": "Reason"}
MONEY = {"price", "cost"}
WHY = {  # what the log says, for one row and for all of them
    "Totals written between the sales taken out": ("A total, not a sale", "Totals written between the sales"),
    "Sales typed twice": ("The same sale again", "Sales typed twice"),
    "Page headings repeated in the list taken out": ("A heading, repeated", "Headings repeated down the page"),
    "Notes written between the sales taken out": ("A note, not a sale", "Notes written between the sales"),
    "Deliveries entered from the note and again from the bill": ("The same delivery as the row above", "Deliveries entered twice"),
    "Sales found in both the old and the new till": ("The new till has this sale too", "Sales found in both tills"),
    "Test sales taken out": ("A test, not a sale", "Test sales"),
    "Unknown codes, now a question": ("No product has this code", "A code that no product has, now a question"),
}

# What to show: the title, the sheet of the old file, its heading row, the rows, and for each old column what it became.
SHOWN = {
    "cafe": [
        ("Totals between the sales, a sale typed twice, and misspelled names", "sales", "Nov 2025", 3, (67, 80),
         ["date", "time", "receipt", "product", "quantity", "price", None]),
        ("Grams beside kilos, and one supplier under several names", "purchases", "Buying", 2, (3, 10),
         ["date", "item", "amount", "cost", "supplier", "best_before"]),
        ("Four facts in one cell", "waste", "bin", 1, (2, 5), [("date", "item", "amount", "reason")]),
    ],
    "flowers": [
        ("Days without a year, empty cells, and numbers written as words", "sales", "Sales book", 1, (2, 14),
         ["date", "time", "receipt", "product", "quantity", "price", None]),
        ("One delivery entered from the note, and again from the bill", "purchases", "deliveries", 3, (16, 21),
         ["date", "item", "amount", "cost", "best_before", "supplier"]),
    ],
    "clothes": [
        ("The old till: dates with the month first, and sales that the new till has too", "sales", "old till", 1, (2299, 2306),
         ["date", "time", "receipt", ("product", "option"), "quantity", "price"]),
        ("The new till: codes for names, and a test sale of €9,999", "sales", "till_export_new", 1, (52, 58),
         [("date", "time"), "receipt", ("product", "option"), "quantity", "price"]),
        ("Refunds were kept on a sheet of their own", "sales", "Refunds", 1, (2, 4),
         ["date", "receipt", ("product", "option"), "quantity", "price"]),
        ("One row for all sizes becomes one row for each", "purchases", "stock in", 2, (3, 5),
         ["date", "item", "item", "amount", "amount", "amount", "amount", None, None, None, None, None, "cost", "supplier"]),
    ],
}


def as_seen(value):
    """A cell the way Excel shows it."""
    if isinstance(value, datetime):
        return value.date().isoformat()
    return f"{value:g}" if isinstance(value, float) else "" if value is None else str(value)


def as_clean(field, value):
    if value is None:
        return ""
    if isinstance(value, date):
        return f"{value.day} {value:%b %Y}"
    return f"{value:.2f}" if field in MONEY else f"{value:g}" if isinstance(value, (int, float)) else value


def repaired(cell, field, row):
    """Did this old cell need work before it said what the clean one says?"""
    if isinstance(cell, datetime):
        return False
    if isinstance(cell, (int, float)):
        return cell != row[field]
    return as_seen(cell) != as_clean(field, row[field])


def side_by_side(book, data, log, title, kind, sheet, head, span, became):
    first, last = span
    lines = list(book[sheet].iter_rows(min_row=first, max_row=last, values_only=True))
    # An old column with nothing in these rows is not shown.
    used = [i for i in range(len(became)) if any(line[i] is not None for line in lines)]
    parts = [part if isinstance(part, tuple) else (part,) for part in became]
    fields = [f for f in data[kind][0] if f in NAMES and any(f in part for part in parts)]
    rows = []
    for number, line in enumerate(lines, first):
        after = [row for row in data[kind] if row["at"] == (sheet, number)]
        why = WHY[log.left_out[sheet, number]][0] if (sheet, number) in log.left_out else "" if after else "An empty line"
        old, new = [], [{"text": [as_clean(f, row[f]) for f in fields], "repaired": set()} for row in after]
        for i in used:
            touched = False
            for field in filter(None, parts[i]):
                for row, shown in zip(after, new):
                    if len(parts[i]) > 1 or len(after) > 1 and field in ("item", "amount") or repaired(line[i], field, row):
                        shown["repaired"].add(fields.index(field))
                        touched = True
            old.append([as_seen(line[i]), touched and line[i] is not None])
        rows.append({"row": number, "old": old, "why": why,
                     "new": [[[text, i in shown["repaired"]] for i, text in enumerate(shown["text"])] for shown in new]})
    heads = next(book[sheet].iter_rows(min_row=head, max_row=head, values_only=True))
    return {"title": title, "sheet": sheet, "first": first, "last": last, "old": [tidy(heads[i]) for i in used],
            "new": [NAMES[f] for f in fields], "rows": rows}


def money(value):
    return read_number(value, Log(), "") or 0


def count_money(key, book, data, log):
    """From what the old file adds up to, to what is true. Every step is added up on its own."""
    def worth(sheet, number):
        cells = [c.value for c in book[sheet][number]]
        if key == "cafe":
            return money(cells[6])
        if key == "flowers":
            return money(cells[3])
        return money(cells[-1]) * cells[-2]

    sheets = {"cafe": [s for s in book.sheetnames if s[-1].isdigit()], "flowers": ["deliveries"], "clothes": ["till_export_new", "old till"]}[key]
    start = 4 if key != "clothes" else 2
    all_of_it = sum(worth(s, n) for s in sheets for n in range(start, book[s].max_row + 1))
    steps = Counter()
    for (sheet, number), why in log.left_out.items():
        if sheet in sheets:
            steps[why] -= worth(sheet, number)
    if key == "clothes":
        steps["Money given back, from the sheet Refunds"] = -sum(money(row[4]) for row in book["Refunds"].iter_rows(min_row=2, values_only=True))
    result = sum(p["cost"] for p in data["purchases"]) if key == "flowers" else sum(s["quantity"] * s["price"] for s in data["sales"])
    return {"before": round(all_of_it, 2), "steps": [[WHY[why][1] if why in WHY else why, round(value, 2)] for why, value in steps.items()], "after": round(result, 2)}


def count_lines(key, book, data, log):
    """Every line with something in it is either in the clean file or left out for a reason."""
    kinds = {"cafe": ("sales", [(s, 4) for s in book.sheetnames if s[-1].isdigit()]), "flowers": ("sales", [("Sales book", 2)]),
             "clothes": ("sales", [("till_export_new", 2), ("old till", 2), ("Refunds", 2)])}
    kind, sheets = kinds[key]
    lines = {(s, n) for s, start in sheets for n, row in enumerate(book[s].iter_rows(min_row=start, values_only=True), start)
             if any(c is not None for c in row)}
    kept, out = {row["at"] for row in data[kind]}, {at: why for at, why in log.left_out.items() if at in lines}
    if kept | set(out) != lines or kept & set(out):
        raise ValueError(f"{key}: some lines are lost or counted twice")
    return {"all": len(lines), "kept": len(kept), "out": [[WHY[why][1], count] for why, count in Counter(out.values()).most_common()]}


def compare(key):
    data, log = clean_shop(key)
    book = load_workbook(SAMPLES / f"{key}-before.xlsx")
    return {"name": data["settings"]["Shop"], "currency": data["settings"]["Currency"],
            "money": count_money(key, book, data, log), "lines": count_lines(key, book, data, log),
            "tables": [side_by_side(book, data, log, *shown) for shown in SHOWN[key]],
            "repairs": [[where, what, entry["count"], str(entry["before"]), str(entry["after"])]
                        for (where, what), entry in sorted(log.changes.items(), key=lambda e: -e[1]["count"])],
            "questions": [[q["problem"], q["used"]] for q in log.questions]}


if __name__ == "__main__":
    result = {key: compare(key) for key in SHOWN}
    (SAMPLES / "compare.json").write_text(json.dumps(result, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    for key, shop in result.items():
        print(key, shop["money"], shop["lines"])
