"""Writes the tidy workbook. Every shop gets the same sheets, so one dashboard can read them all."""
from datetime import date

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter

INK, SOFT, HEAD = "322B24", "6B6157", PatternFill("solid", fgColor="E7EFE4")
FONT = "Arial"
FORMATS = {"date": "d mmm yyyy", "money": "#,##0.00", "number": "#,##0.###", "text": "General"}

# sheet: (column, kind, width, where the value comes from)
SHEETS = {
    "Products": [("Product", "text", 28, "name"), ("Option", "text", 18, "option"), ("Group", "text", 20, "group"), ("Price", "money", 11, "price")],
    "Items": [("Item", "text", 30, "name"), ("Unit", "text", 10, "unit"), ("Supplier", "text", 24, "supplier"), ("Days to deliver", "number", 16, "lead")],
    "Recipes": [("Product", "text", 28, "product"), ("Option", "text", 18, "option"), ("Item", "text", 30, "item"), ("Amount for one", "number", 16, "amount")],
    "Sales": [("Date", "date", 14, "date"), ("Time", "text", 9, "time"), ("Receipt", "text", 11, "receipt"), ("Product", "text", 28, "product"),
              ("Option", "text", 18, "option"), ("Quantity", "number", 10, "quantity"), ("Price", "money", 11, "price"), ("Total", "money", 12, None)],
    "Purchases": [("Date", "date", 14, "date"), ("Item", "text", 30, "item"), ("Amount", "number", 11, "amount"), ("Cost", "money", 12, "cost"),
                  ("Supplier", "text", 24, "supplier"), ("Best before", "date", 14, "best_before")],
    "Waste": [("Date", "date", 14, "date"), ("Item", "text", 30, "item"), ("Amount", "number", 11, "amount"), ("Reason", "text", 20, "reason")],
    "Stock counts": [("Date", "date", 14, "date"), ("Item", "text", 30, "item"), ("Counted", "number", 11, "counted")],
    "Costs": [("Cost", "text", 28, "name"), ("A month", "money", 12, "month")],
    "Events": [("Date", "date", 14, "date"), ("Event", "text", 28, "name")],
}


def add_table(book, title, columns, rows):
    tab = book.create_sheet(title)
    for index, (name, _, width, _) in enumerate(columns, 1):
        cell = tab.cell(1, index, name)
        cell.font, cell.fill = Font(name=FONT, bold=True, color=INK), HEAD
        cell.alignment = Alignment(horizontal="left" if columns[index - 1][1] in ("text", "date") else "right")
        tab.column_dimensions[get_column_letter(index)].width = width
    font = Font(name=FONT, color=INK)
    for number, row in enumerate(rows, 2):
        for index, (_, kind, _, field) in enumerate(columns, 1):
            value = row.get(field) if field else f"=F{number}*G{number}"
            cell = tab.cell(number, index, value if value != "" else None)
            cell.font, cell.number_format = font, FORMATS[kind]
            if kind == "date":
                cell.alignment = Alignment(horizontal="left")
    tab.freeze_panes = "A2"
    tab.auto_filter.ref = tab.dimensions
    return tab


def add_months(book, data):
    """The same totals as the dashboard, as formulas, for people who stay in Excel."""
    tab = book.create_sheet("Months", 1)
    first, last = min(s["date"] for s in data["sales"]), max(s["date"] for s in data["sales"])
    head = ["Month", "Revenue", "Spent on goods", "Left"]
    for index, name in enumerate(head, 1):
        cell = tab.cell(1, index, name)
        cell.font, cell.fill = Font(name=FONT, bold=True, color=INK), HEAD
        cell.alignment = Alignment(horizontal="left" if index == 1 else "right")
        tab.column_dimensions[get_column_letter(index)].width = 18
    month, row = first.replace(day=1), 2
    while month <= last:
        after = date(month.year + month.month // 12, month.month % 12 + 1, 1)
        tab.cell(row, 1, month).number_format = "mmm yyyy"
        for column, sheet, total in (("B", "Sales", "H"), ("C", "Purchases", "D")):
            tab[f"{column}{row}"] = (f"=SUMIFS({sheet}!{total}:{total},{sheet}!A:A,\">=\"&A{row},{sheet}!A:A,\"<\"&EDATE(A{row},1))")
        tab[f"D{row}"] = f"=B{row}-C{row}"
        month, row = after, row + 1
    tab.cell(row, 1, "All")
    for column in "BCD":
        tab[f"{column}{row}"] = f"=SUM({column}2:{column}{row - 1})"
    for cells in tab.iter_rows(min_row=2, max_row=row):
        for cell in cells:
            cell.font = Font(name=FONT, color=INK, bold=cell.row == row)
            if cell.column > 1:
                cell.number_format = "#,##0"
            else:
                cell.alignment = Alignment(horizontal="left")
    tab.freeze_panes = "A2"


def add_settings(book, settings):
    tab = book.create_sheet("Settings", 1 if "Read me" in book.sheetnames else 0)
    tab.column_dimensions["A"].width, tab.column_dimensions["B"].width, tab.column_dimensions["C"].width = 38, 20, 60
    notes = {"Shop": "Shown at the top of the dashboard", "Currency": "Any sign, such as $, £, € or ₫",
             "Today": "Leave empty to use the real date", "Warn before best-before date (days)": "Goods this close to their date appear as “use soon”",
             "Slow stock after (days)": "Goods not sold for this long appear as slow stock",
             "Sales tax in prices (%)": "The tax, such as VAT, that is still inside the prices on the sheet Sales. 0 if there is none",
             "Price rise to mention (%)": "A supplier’s price up by this much in 60 days appears as a price rise"}
    for index, name in enumerate(("Setting", "Value", "What it does"), 1):
        cell = tab.cell(1, index, name)
        cell.font, cell.fill = Font(name=FONT, bold=True, color=INK), HEAD
    for row, (name, value) in enumerate(settings.items(), 2):
        tab.cell(row, 1, name).font = Font(name=FONT, color=INK)
        cell = tab.cell(row, 2, date.fromisoformat(value) if name == "Today" and value else value or None)
        cell.font, cell.alignment = Font(name=FONT, color="0000FF"), Alignment(horizontal="left")
        cell.fill = PatternFill("solid", fgColor="FFF9DB")
        if name == "Today":
            cell.number_format = FORMATS["date"]
        tab.cell(row, 3, notes.get(name)).font = Font(name=FONT, color=SOFT)
    tab.cell(len(settings) + 3, 1, "Yellow cells are yours to change. Add new rows at the end of the other sheets.").font = Font(name=FONT, color=SOFT)


def add_notes(book, log):
    changes = [{"where": where, "what": what, **entry} for (where, what), entry in log.changes.items()]
    changes.sort(key=lambda c: (c["where"], -c["count"]))
    for row in changes:
        row["before"], row["after"] = str(row["before"]), str(row["after"])
    add_table(book, "Changes", [("Sheet", "text", 13, "where"), ("What was repaired", "text", 58, "what"), ("Rows", "number", 9, "count"),
                                ("For example, before", "text", 44, "before"), ("After", "text", 32, "after")], changes)
    if not log.questions:
        return
    add_table(book, "Questions", [("Sheet", "text", 13, "where"), ("Old row", "number", 10, "row"), ("Question for the owner", "text", 88, "problem"),
                                  ("Used until answered", "text", 30, "used")], log.questions)


def write_book(data, log, path):
    book = Workbook()
    book.remove(book.active)
    events = [{"date": date.fromisoformat(when), "name": name} for when, name in data["events"]]
    for title, columns in SHEETS.items():
        rows = {"Events": events}.get(title, data.get(title.lower().replace(" ", "_"), []))
        if rows or title in ("Sales", "Purchases"):
            add_table(book, title, columns, rows)
    add_settings(book, data["settings"])
    add_months(book, data)
    add_notes(book, log)
    book.save(path)
