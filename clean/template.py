"""Writes the empty template, with one or two example rows on every sheet: python clean/template.py"""
from datetime import date
from pathlib import Path

from openpyxl import Workbook

from book import SHEETS, add_settings, add_table

EXAMPLE = {
    "Products": [{"name": "Apple pie", "group": "Cakes", "price": 4.5}, {"name": "Candle", "option": "Small", "group": "Gifts", "price": 9}],
    "Items": [{"name": "Apples", "unit": "kg", "supplier": "Green Farm", "lead": 2},
              {"name": "Candle, Small", "unit": "piece", "supplier": "Wax & Co", "lead": 7}],
    "Recipes": [{"product": "Apple pie", "item": "Apples", "amount": 0.2}],
    "Sales": [{"date": date(2026, 1, 5), "time": "09:15", "receipt": "R1", "product": "Apple pie", "quantity": 2, "price": 4.5},
              {"date": date(2026, 1, 5), "time": "10:40", "receipt": "R2", "product": "Candle", "option": "Small", "quantity": 1, "price": 9}],
    "Purchases": [{"date": date(2026, 1, 3), "item": "Apples", "amount": 5, "cost": 12.5, "supplier": "Green Farm", "best_before": date(2026, 1, 20)},
                  {"date": date(2026, 1, 3), "item": "Candle, Small", "amount": 10, "cost": 35, "supplier": "Wax & Co"}],
    "Waste": [{"date": date(2026, 1, 5), "item": "Apples", "amount": 0.3, "reason": "Bruised"}],
    "Stock counts": [{"date": date(2026, 1, 4), "item": "Apples", "counted": 4.8}],
    "Costs": [{"name": "Rent", "month": 900}],
    "Events": [{"date": date(2026, 12, 24), "name": "Christmas"}],
}
HELP = [
    "How to use this file", "",
    "1. Fill in the yellow cells on the sheet Settings.",
    "2. Replace the example rows on the other sheets with your own. Keep the names of the sheets and columns.",
    "3. Open the dashboard and choose this file. Do it again whenever the file has changed.", "",
    "Needed: Sales and Purchases. Every other sheet can be deleted, and its part of the dashboard disappears.",
    "Recipes: only for things you make. What you sell as you bought it needs no recipe,",
    "    but the item must have the same name: product Candle with option Small is the item “Candle, Small”.",
    "Costs: what you pay every month, whatever you sell, such as rent and wages. Then Sales shows what is left after them.",
    "Purchases: the cost without the tax that you get back.",
    "Refunds: a sale with a quantity below zero.",
    "Stock counts: count your stock once when you start. After that, count again whenever you like.",
]

if __name__ == "__main__":
    book = Workbook()
    guide = book.active
    guide.title = "Read me"
    guide.column_dimensions["A"].width = 110
    for line in HELP:
        guide.append([line])
    for title, columns in SHEETS.items():
        add_table(book, title, columns, EXAMPLE[title])
    add_settings(book, {"Shop": "Your shop", "Currency": "$", "Today": "", "Warn before best-before date (days)": 5,
                        "Slow stock after (days)": 60, "Price rise to mention (%)": 8,
                        "Sales tax in prices (%)": 0})
    book.save(Path(__file__).parent.parent / "samples" / "template.xlsx")
