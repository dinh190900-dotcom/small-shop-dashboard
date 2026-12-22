"""Works the main numbers out a second time, straight from the workbooks and in another way than the page does."""
import json
import sys
from collections import defaultdict
from datetime import date, timedelta
from pathlib import Path

from openpyxl import load_workbook

SAMPLES = Path(__file__).parent.parent / "samples"


def rows(book, name):
    if name not in book.sheetnames:
        return []
    head, *lines = book[name].iter_rows(values_only=True)
    return [dict(zip(head, line)) for line in lines]


def totals(key):
    book = load_workbook(SAMPLES / f"{key}-after.xlsx", data_only=True, read_only=True)
    today = {r["Setting"]: r["Value"] for r in rows(book, "Settings")}["Today"].date()
    sales, bought, waste = (rows(book, name) for name in ("Sales", "Purchases", "Waste"))
    recipes = defaultdict(list)
    for r in rows(book, "Recipes"):
        recipes[r["Product"]].append((r["Item"], r["Amount for one"]))

    months = defaultdict(lambda: {"revenue": 0, "spent": 0, "cost": 0, "wasted": 0})
    deliveries = defaultdict(list)
    for r in sorted(bought, key=lambda r: r["Date"]):
        months[f"{r['Date']:%Y-%m}"]["spent"] += r["Cost"]
        deliveries[r["Item"]].append((r["Date"].date(), r["Amount"], r["Cost"], r["Best before"] and r["Best before"].date()))

    def cost_on(item, day):
        return next((c / a for when, a, c, _ in reversed(deliveries[item]) if when <= day), 0)

    left = {item: sum(a for _, a, _, _ in lots) for item, lots in deliveries.items()}
    used = defaultdict(float)
    for r in sales:
        month, day = months[f"{r['Date']:%Y-%m}"], r["Date"].date()
        month["revenue"] += r["Total"]
        own = r["Product"] + (f", {r['Option']}" if r["Option"] else "")
        for item, amount in recipes.get(r["Product"]) or [(own, 1)]:
            left[item] -= amount * r["Quantity"]
            used[item, day] += amount * r["Quantity"]
            month["cost"] += amount * r["Quantity"] * cost_on(item, day)
    for r in waste:
        left[r["Item"]] -= r["Amount"]
        months[f"{r['Date']:%Y-%m}"]["wasted"] += r["Amount"] * cost_on(r["Item"], r["Date"].date())

    soon = {}
    for item, lots in deliveries.items():
        rest = left[item]
        for _, amount, _, best in reversed(lots):
            part = min(rest, amount)
            if part > 1e-6 and best:
                soon[f"{item} {best}"] = part
            rest -= part
            if rest <= 1e-6:
                break
    receipts = {(r["Date"], r["Receipt"]) for r in sales if r["Quantity"] > 0}
    christmas = {item: sum(used[item, date(2025, 12, 24) - timedelta(n)] for n in range(4)) for item in deliveries}
    # The month so far beside the same dates a year ago: net sales, cost of goods and receipts.
    month = {}
    for year in (today.year, today.year - 1):
        part = [r for r in sales if date(year, today.month, 1) <= r["Date"].date() <= today.replace(year=year)]
        cost = sum(amount * r["Quantity"] * cost_on(item, r["Date"].date()) for r in part
                   for item, amount in recipes.get(r["Product"]) or [(r["Product"] + (f", {r['Option']}" if r["Option"] else ""), 1)])
        revenue = sum(r["Total"] for r in part)
        month["now" if year == today.year else "before"] = {
            "revenue": revenue, "profit": revenue - cost, "receipts": len({(r["Date"], r["Receipt"]) for r in part if r["Quantity"] > 0})}
    return {"month": month, "months": months, "stock": left, "lots": soon, "receipts": len(receipts), "christmas": christmas, "today": today.isoformat(),
            "asked": len(rows(book, "Questions"))}


if __name__ == "__main__":
    json.dump({key: totals(key) for key in sys.argv[1:] or ["cafe", "flowers", "clothes"]}, sys.stdout)
